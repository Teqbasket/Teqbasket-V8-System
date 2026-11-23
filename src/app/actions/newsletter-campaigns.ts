
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmailFromAccount } from '@/services/mail';
import { parseTemplate } from '@/lib/template-parser';
import { getAbsolutePortalUrl } from '@/lib/portal-urls';
import * as admin from 'firebase-admin';
import type { NewsletterCampaign, CampaignStatus, AudienceConfig } from '@/types/domain';

/**
 * APN Newsletter Campaign Orchestration Kernel - RESILIENCE HARDENED v1.0
 */

export async function stabilizeCampaignNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for campaign orchestration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletter_campaigns').doc().id;
    const campaignRef = adminDb.collection('newsletter_campaigns').doc(docId);

    const isNew = !data.id;
    
    const payload: any = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      metrics: data.metrics || { sent: 0, opened: 0, clicked: 0, bounced: 0, failed: 0 }
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CMP');
      payload.createdAt = timestamp;
      payload.createdBy = adminUid;
      await campaignRef.set(payload);
    } else {
      await campaignRef.update(payload);
    }

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function resolveRecipientList(audience: AudienceConfig): Promise<any[]> {
  const contactsRef = adminDb.collection('newsletter_contacts')
    .where('isDeleted', '==', false)
    .where('status', '==', 'active');

  let snap;
  if (audience.type === 'ALL') {
    snap = await contactsRef.get();
  } else if (audience.type === 'SEGMENT' && audience.segment) {
    snap = await contactsRef.where('segment', '==', audience.segment).get();
  } else if (audience.type === 'TAGS' && audience.tags && audience.tags.length > 0) {
    snap = await contactsRef.where('tags', 'array-contains-any', audience.tags).get();
  } else {
    return [];
  }

  // Filter out suppressions
  const suppressionsSnap = await adminDb.collection('newsletter_suppressions').get();
  const suppressedEmails = new Set(suppressionsSnap.docs.map(d => d.id.toLowerCase()));

  return snap.docs
    .map(doc => doc.data())
    .filter(c => !suppressedEmails.has(c.email.toLowerCase()));
}

export async function dispatchCampaignMission(adminUid: string, campaignId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_SEND);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for mission execution.');

    const campaignRef = adminDb.collection('newsletter_campaigns').doc(campaignId);
    const campaignDoc = await campaignRef.get();
    
    if (!campaignDoc.exists) throw new Error('Campaign node not resolved.');
    const campaign = campaignDoc.data() as NewsletterCampaign;

    const recipients = await resolveRecipientList(campaign.audience);
    if (recipients.length === 0) throw new Error('Mission Aborted: No valid audience nodes resolved.');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaign.templateId).get();
    if (!templateDoc.exists) throw new Error('Mission Aborted: Blueprint missing.');
    const template = templateDoc.data()!;

    await campaignRef.update({ status: 'SENDING' });

    let sentCount = 0;
    let failedCount = 0;

    for (const contact of recipients) {
      const unsubscribe_url = getAbsolutePortalUrl('ROOT', `/unsubscribe?email=${encodeURIComponent(contact.email)}`);
      
      const context = { 
        name: contact.name || 'valued partner',
        client_name: contact.company || 'your entity',
        unsubscribe_url
      };
      const html = parseTemplate(template.htmlContent, context);
      const text = parseTemplate(template.textContent || '', context);

      const result = await sendEmailFromAccount({
        accountId: campaign.mailboxId,
        to: contact.email,
        subject: campaign.subject || template.subject,
        body: text,
        html: html
      });

      if (result.success) sentCount++; else failedCount++;
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await campaignRef.update({
      status: 'COMPLETED',
      sentAt: timestamp,
      updatedAt: timestamp,
      'metrics.sent': admin.firestore.FieldValue.increment(sentCount),
      'metrics.failed': admin.firestore.FieldValue.increment(failedCount)
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'campaign-officer',
      action: 'NEWSLETTER_CAMPAIGN_DISPATCH',
      resource: 'newsletter_campaigns',
      resourceId: campaignId,
      status: 'success',
      metadata: { sent: sentCount, failed: failedCount }
    });

    return { success: true, metrics: { sent: sentCount, failed: failedCount } };

  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
