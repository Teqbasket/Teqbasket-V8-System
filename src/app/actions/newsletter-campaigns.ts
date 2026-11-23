'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmailFromAccount } from '@/services/mail';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { getAbsolutePortalUrl } from '@/lib/portal-urls';
import * as admin from 'firebase-admin';
import { isBefore, startOfMinute } from 'date-fns';
import type { NewsletterCampaign, CampaignStatus, AudienceConfig } from '@/types/domain';
import { env } from '@/core/config/env';

/**
 * APN Newsletter Campaign Orchestration Kernel - RESILIENCE HARDENED v25.0
 * Orchestrates clinical dispatches with recipient-level idempotency and failure classification.
 */

export async function stabilizeCampaignNode(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for campaign orchestration.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletter_campaigns').doc().id;
    const campaignRef = adminDb.collection('newsletter_campaigns').doc(docId);

    const userDoc = await adminDb.collection('users').doc(adminUid).get();
    const createdByEmail = userDoc.data()?.email || 'unknown-officer';

    const isNew = !data.id;
    
    // --- TEMPORAL VALIDATION MESH ---
    let scheduledAt: admin.firestore.Timestamp | null = null;
    if (data.scheduledAt) {
      const scheduledDate = new Date(data.scheduledAt);
      const now = new Date();
      
      if (isBefore(scheduledDate, startOfMinute(now)) && data.status !== 'COMPLETED') {
        throw new Error('Temporal Paradox: Cannot schedule a dispatch node in the past.');
      }
      scheduledAt = admin.firestore.Timestamp.fromDate(scheduledDate);
    }

    const payload: any = {
      name: data.name,
      subject: data.subject,
      previewText: data.previewText || '',
      mailboxId: data.mailboxId,
      audience: data.audience || { type: 'ALL' },
      templateId: data.templateId,
      scheduledAt,
      timezone: data.timezone || 'UTC',
      status: (scheduledAt && data.status !== 'COMPLETED') ? 'SCHEDULED' : (data.status || 'DRAFTS'),
      id: docId,
      updatedAt: timestamp,
      isDeleted: false,
      metrics: data.metrics || { 
        sent: 0, 
        opened: 0, 
        clicked: 0, 
        bounced: 0, 
        failed: 0,
        unsubscribed: 0,
        complaints: 0,
        permanentFailures: 0,
        transientFailures: 0
      }
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'CMP');
      payload.createdAt = timestamp;
      payload.createdBy = adminUid;
      payload.createdByEmail = createdByEmail;
      await campaignRef.set(payload);
    } else {
      await campaignRef.update(payload);
    }

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[CAMPAIGN KERNEL] Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Initializes a streamlined Legal Update campaign node.
 */
export async function initializeLegalUpdateCampaign(adminUid: string, legalNode: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const mailboxes = await adminDb.collection('mail_accounts').where('isDeleted', '==', false).limit(1).get();
    const mailboxId = mailboxes.docs[0]?.id || '';

    const rootUrl = `https://${env.NEXT_PUBLIC_ROOT_DOMAIN || 'www.apnwebworks.ca'}`;
    const policyUrl = `${rootUrl}/legal/${legalNode.slug}`;

    const data = {
      name: `Legal Update: ${legalNode.title} (v${legalNode.version || 1})`,
      subject: `Important: Updates to our ${legalNode.title}`,
      previewText: `We have updated our ${legalNode.title} to better protect your data and privacy.`,
      mailboxId,
      templateId: '', // User will select or we can auto-generate
      audience: { type: 'ALL' },
      status: 'DRAFTS'
    };

    return await stabilizeCampaignNode(adminUid, data);
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function resolveRecipientList(audience: AudienceConfig): Promise<any[]> {
  const contactsRef = adminDb.collection('newsletter_contacts')
    .where('isDeleted', '==', false)
    .where('status', '==', 'active');

  let candidateList: any[] = [];

  if (audience.type === 'ALL') {
    const snap = await contactsRef.get();
    candidateList = snap.docs.map(doc => doc.data());
  } else if (audience.type === 'SEGMENT' && audience.segment) {
    const snap = await contactsRef.where('segment', '==', audience.segment).get();
    candidateList = snap.docs.map(doc => doc.data());
  } else if (audience.type === 'TAGS' && audience.tags && audience.tags.length > 0) {
    const snap = await contactsRef.where('tags', 'array-contains-any', audience.tags).get();
    candidateList = snap.docs.map(doc => doc.data());
  } else if (audience.type === 'SMART') {
    let smartQuery: admin.firestore.Query = contactsRef;
    if (audience.segment) {
      smartQuery = smartQuery.where('segment', '==', audience.segment);
    }
    if (audience.source) {
      smartQuery = smartQuery.where('source', '==', audience.source);
    }
    const snap = await smartQuery.get();
    candidateList = snap.docs.map(doc => doc.data());
    
    if (audience.tags && audience.tags.length > 0) {
      candidateList = candidateList.filter(c => 
        c.tags?.some((t: string) => audience.tags?.includes(t))
      );
    }
  } else if (audience.type === 'INDIVIDUAL' && audience.contactEmails && audience.contactEmails.length > 0) {
    const snap = await contactsRef.where('email', 'in', audience.contactEmails).get();
    candidateList = snap.docs.map(doc => doc.data());
  }

  // --- COMPLIANCE MESH: FILTER SUPPRESSIONS ---
  const suppressionsSnap = await adminDb.collection('newsletter_suppressions').get();
  const suppressedEmails = new Set(suppressionsSnap.docs.map(d => d.id.toLowerCase()));

  const finalRegistry = new Map();
  candidateList.forEach(c => {
    const email = c.email.toLowerCase();
    if (!suppressedEmails.has(email)) {
      finalRegistry.set(email, c);
    }
  });

  return Array.from(finalRegistry.values());
}

export async function calculateRecipientCount(audience: AudienceConfig): Promise<number> {
  const recipients = await resolveRecipientList(audience);
  return recipients.length;
}

/**
 * Validates campaign readiness before dispatch.
 */
export async function validateCampaignReadiness(adminUid: string, campaignId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const campaignDoc = await adminDb.collection('newsletter_campaigns').doc(campaignId).get();
    if (!campaignDoc.exists) throw new Error('Campaign node not resolved.');
    const campaign = campaignDoc.data() as NewsletterCampaign;

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaign.templateId).get();
    if (!templateDoc.exists) throw new Error('Communication blueprint missing.');
    const template = templateDoc.data()!;

    if (!template.htmlContent.includes('{{unsubscribe_url}}')) {
      throw new Error('Compliance Violation: Blueprint missing required {{unsubscribe_url}} node.');
    }

    const mailboxDoc = await adminDb.collection('mail_accounts').doc(campaign.mailboxId).get();
    if (!mailboxDoc.exists) throw new Error('Sender node missing from registry.');

    const recipients = await resolveRecipientList(campaign.audience);
    if (recipients.length === 0) throw new Error('Audience Mesh Error: Zero nodes resolved for targeting.');

    return { success: true, recipientCount: recipients.length };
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

    if (campaign.status === 'SENDING') {
      throw new Error('Mission already currently in progress.');
    }

    // --- FINAL VALIDATION HANDSHAKE ---
    const recipients = await resolveRecipientList(campaign.audience);
    if (recipients.length === 0) throw new Error('Mission Aborted: No valid audience nodes resolved.');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaign.templateId).get();
    if (!templateDoc.exists) throw new Error('Mission Aborted: Blueprint missing.');
    const template = templateDoc.data()!;

    const mailboxDoc = await adminDb.collection('mail_accounts').doc(campaign.mailboxId).get();
    if (!mailboxDoc.exists) throw new Error('Mission Aborted: Sender node missing.');

    await campaignRef.update({ 
      status: 'SENDING', 
      updatedAt: admin.firestore.FieldValue.serverTimestamp() 
    });

    let sentCount = 0;
    let failedCount = 0;
    let permanentFailures = 0;
    let transientFailures = 0;

    for (const contact of recipients) {
      try {
        const cleanEmail = contact.email.toLowerCase();
        
        // --- IDEMPOTENCY HANDSHAKE ---
        // Check if this recipient already stabilized for this campaign
        const dispatchId = `${campaignId}_${Buffer.from(cleanEmail).toString('hex')}`;
        const dispatchRef = campaignRef.collection('dispatches').doc(dispatchId);
        const dispatchDoc = await dispatchRef.get();
        
        if (dispatchDoc.exists && dispatchDoc.data()?.status === 'SUCCESS') {
           console.log(`[CAMPAIGN] Skipping identity ${cleanEmail} - already stabilized.`);
           continue; 
        }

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

        if (result.success) {
          sentCount++;
          await dispatchRef.set({
            email: cleanEmail,
            status: 'SUCCESS',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
          });
        } else {
          failedCount++;
          // Classification logic: Permanent vs Transient
          const isPermanent = result.error?.includes('Invalid') || result.error?.includes('550');
          if (isPermanent) permanentFailures++; else transientFailures++;

          await dispatchRef.set({
            email: cleanEmail,
            status: isPermanent ? 'PERMANENT_FAILURE' : 'TRANSIENT_FAILURE',
            error: result.error,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      } catch (e: any) {
        failedCount++;
        transientFailures++;
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await campaignRef.update({
      status: 'COMPLETED',
      sentAt: timestamp,
      updatedAt: timestamp,
      'metrics.sent': admin.firestore.FieldValue.increment(sentCount),
      'metrics.failed': admin.firestore.FieldValue.increment(failedCount),
      'metrics.permanentFailures': admin.firestore.FieldValue.increment(permanentFailures),
      'metrics.transientFailures': admin.firestore.FieldValue.increment(transientFailures)
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'campaign-officer',
      action: 'NEWSLETTER_CAMPAIGN_DISPATCH_COMPLETE',
      resource: 'newsletter_campaigns',
      resourceId: campaignId,
      status: 'success',
      metadata: { sent: sentCount, failed: failedCount, permanentFailures, transientFailures }
    });

    return { success: true, metrics: { sent: sentCount, failed: failedCount } };

  } catch (error: any) {
    console.error('[CAMPAIGN DISPATCH] Critical Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function processScheduledCampaigns(adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_SEND);
    if (!isAuthorized) throw new Error('Unauthorized');

    const now = admin.firestore.Timestamp.now();
    const dueSnap = await adminDb.collection('newsletter_campaigns')
      .where('status', '==', 'SCHEDULED')
      .where('scheduledAt', '<=', now)
      .where('isDeleted', '==', false)
      .get();

    if (dueSnap.empty) return { success: true, count: 0 };

    let processedCount = 0;
    for (const doc of dueSnap.docs) {
      await dispatchCampaignMission(adminUid, doc.id);
      processedCount++;
    }

    return { success: true, count: processedCount };
  } catch (error: any) {
    console.error('[CAMPAIGN KERNEL] Batch Process Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function testCampaignMission(adminUid: string, campaignData: any, targetEmail: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(campaignData.templateId).get();
    if (!templateDoc.exists) throw new Error('Template node not resolved.');
    const template = templateDoc.data()!;

    const unsubscribe_url = getAbsolutePortalUrl('ROOT', '/unsubscribe/test-node');

    const context = {
      ...getSampleTemplateContext(),
      unsubscribe_url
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

    if (result.success) {
      await logAuditEvent({
        actorUid: adminUid,
        actorEmail: 'campaign-officer',
        action: 'NEWSLETTER_CAMPAIGN_TEST_SEND',
        resource: 'newsletter_campaigns',
        resourceId: campaignData.id || 'new-node',
        status: 'success',
        metadata: { target: targetEmail }
      });
    }

    return result;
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
