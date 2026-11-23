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
import { isBefore, startOfMinute } from 'date-fns';
import type { NewsletterCampaign, CampaignStatus, AudienceConfig } from '@/types/domain';

/**
 * APN Newsletter Campaign Orchestration Kernel - COMPLIANCE HARDENED v2.0
 * Orchestrates clinical newsletter dispatches with strictly enforced audience exclusions and verified sender selection.
 */

export async function stabilizeCampaignNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for campaign orchestration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletter_campaigns').doc().id;
    const campaignRef = adminDb.collection('newsletter_campaigns').doc(docId);

    const isNew = !data.id;
    
    // Resolve Author Email
    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const createdByEmail = userDoc.data()?.email || 'system-admin';

    const payload: any = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      createdBy: adminUid,
      createdByEmail,
      metrics: data.metrics || { 
        sent: 0, opened: 0, clicked: 0, bounced: 0, failed: 0,
        unsubscribed: 0, complaints: 0, permanentFailures: 0, transientFailures: 0
      }
    };

    if (data.scheduledAt) {
      payload.scheduledAt = admin.firestore.Timestamp.fromDate(new Date(data.scheduledAt));
    }

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CMP');
      payload.createdAt = timestamp;
      await campaignRef.set(payload);
    } else {
      await campaignRef.update(payload);
    }

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * AUTHORITATIVE AUDIENCE RESOLVER
 * Forensicially resolves valid emails while excluding suppressed, bounced, or unverified nodes.
 */
async function resolveRecipientList(audience: AudienceConfig): Promise<any[]> {
  if (!adminDb) return [];

  const contactsRef = adminDb.collection('newsletter_contacts')
    .where('isDeleted', '==', false)
    .where('status', '==', 'active'); // STRICT: Only active nodes

  let snap;
  try {
    if (audience.type === 'ALL') {
      snap = await contactsRef.get();
    } else if (audience.type === 'SEGMENT' && audience.segment) {
      snap = await contactsRef.where('segment', '==', audience.segment).get();
    } else if (audience.type === 'TAGS' && audience.tags && audience.tags.length > 0) {
      snap = await contactsRef.where('tags', 'array-contains-any', audience.tags).get();
    } else if (audience.type === 'INDIVIDUAL' && audience.contactEmails && audience.contactEmails.length > 0) {
      // Small scale fallback for manual testing
      snap = await contactsRef.where('email', 'in', audience.contactEmails).get();
    } else {
      return [];
    }

    // 1. Resolve Global Suppression Mesh
    const suppressionsSnap = await adminDb.collection('newsletter_suppressions').get();
    const suppressedEmails = new Set(suppressionsSnap.docs.map(d => d.id.toLowerCase()));

    return snap.docs
      .map(doc => doc.data())
      .filter(c => !suppressedEmails.has(c.email.toLowerCase()));
  } catch (e: any) {
    console.warn('[CAMPAIGN KERNEL] Audience resolution interrupted:', e.message);
    return [];
  }
}

export async function calculateRecipientCount(audience: AudienceConfig): Promise<number> {
  const list = await resolveRecipientList(audience);
  return list.length;
}

export async function validateCampaignReadiness(adminUid: string, campaignId: string) {
  try {
    const campaignDoc = await adminDb.collection('newsletter_campaigns').doc(campaignId).get();
    if (!campaignDoc.exists) throw new Error('Campaign node not resolved.');
    const campaign = campaignDoc.data() as NewsletterCampaign;

    if (!campaign.templateId) throw new Error('Blueprint node missing.');
    
    // --- SENDER VERIFICATION NODE ---
    if (!campaign.mailboxId) throw new Error('Dispatch mailbox node missing (Unauthorized Sender).');
    const mailboxDoc = await adminDb.collection('mail_accounts').doc(campaign.mailboxId).get();
    if (!mailboxDoc.exists || mailboxDoc.data()?.isDeleted) {
       throw new Error('Mission Aborted: The selected sender node is no longer valid or has been purged.');
    }

    if (!campaign.subject) throw new Error('Subject narrative missing.');

    const reach = await calculateRecipientCount(campaign.audience);
    if (reach === 0) throw new Error('Audience mesh is empty or entirely suppressed.');

    return { success: true, reach };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function dispatchCampaignMission(adminUid: string, campaignId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_SEND);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for mission execution.');

    const campaignRef = adminDb.collection('newsletter_campaigns').doc(campaignId);
    const campaignDoc = await campaignRef.get();
    
    if (!campaignDoc.exists) throw new Error('Campaign node not resolved.');
    const campaign = campaignDoc.data() as NewsletterCampaign;

    // 1. Resolve Final Audience
    const recipients = await resolveRecipientList(campaign.audience);
    if (recipients.length === 0) throw new Error('Mission Aborted: No valid audience nodes resolved.');

    // 2. Resolve Narrative Blueprint
    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaign.templateId).get();
    if (!templateDoc.exists) throw new Error('Mission Aborted: Blueprint missing.');
    const template = templateDoc.data()!;

    await campaignRef.update({ status: 'SENDING' });

    let sentCount = 0;
    let failedCount = 0;

    // 3. Execution Cycle
    for (const contact of recipients) {
      const context = { 
        name: contact.name || 'valued partner',
        client_name: contact.company || 'your entity',
        unsubscribe_url: getAbsolutePortalUrl('ROOT', `/unsubscribe?email=${encodeURIComponent(contact.email)}`)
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
      metadata: { sent: sentCount, failed: failedCount, mailboxId: campaign.mailboxId }
    });

    return { success: true, metrics: { sent: sentCount, failed: failedCount } };

  } catch (error: any) {
    console.error('[CAMPAIGN KERNEL] Dispatch Anomaly:', error.message);
    return { success: false, error: error.message };
  }
}

export async function testCampaignMission(adminUid: string, campaignData: any, targetEmail: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    if (!campaignData.mailboxId) throw new Error('Sender node missing.');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaignData.templateId).get();
    if (!templateDoc.exists) throw new Error('Blueprint missing.');
    const template = templateDoc.data()!;

    const context = { 
      name: 'Test Node',
      client_name: 'Staging Entity',
      unsubscribe_url: '#'
    };
    const html = parseTemplate(template.htmlContent, context);
    const text = parseTemplate(template.textContent || '', context);

    const result = await sendEmailFromAccount({
      accountId: campaignData.mailboxId,
      to: targetEmail,
      subject: `[TEST] ${campaignData.subject || template.subject}`,
      body: text,
      html: html
    });

    return result;
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function processScheduledCampaigns(adminUid: string) {
  try {
    const now = new Date();
    const snap = await adminDb.collection('newsletter_campaigns')
      .where('status', '==', 'SCHEDULED')
      .where('scheduledAt', '<=', admin.firestore.Timestamp.fromDate(now))
      .where('isDeleted', '==', false)
      .get();

    if (snap.empty) return { success: true, count: 0 };

    let processed = 0;
    for (const doc of snap.docs) {
      await dispatchCampaignMission(adminUid, doc.id);
      processed++;
    }

    return { success: true, count: processed };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeCampaignNode(adminUid: string, id: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('newsletter_campaigns').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
