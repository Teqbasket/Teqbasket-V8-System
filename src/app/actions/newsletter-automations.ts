'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmailFromAccount } from '@/services/mail';
import { parseTemplate } from '@/lib/template-parser';
import { getAbsolutePortalUrl, getUnsubscribeLink } from '@/lib/portal-urls';
import * as admin from 'firebase-admin';
import { differenceInHours } from 'date-fns';
import type { NewsletterAutomation, NewsletterAutomationTrigger, NewsletterAutomationLog } from '@/types/domain';

/**
 * APN Newsletter Automation Kernel - RESILIENCE HARDENED v1.3
 * Orchestrates event-driven dispatch missions with detailed failure tracking,
 * retry cooldowns, and secure automatic unsubscribe logic.
 */

export async function processNewsletterAutomation(
  trigger: NewsletterAutomationTrigger,
  contact: { email: string; name?: string; tags?: string[]; status?: string; segment?: string },
  context: any = {}
) {
  try {
    const cleanEmail = contact.email.toLowerCase();

    // 1. Resolve Active Rules for this Trigger
    const rulesSnap = await adminDb.collection('newsletter_automations')
      .where('trigger', '==', trigger)
      .where('isActive', '==', true)
      .where('isDeleted', '==', false)
      .get();

    if (rulesSnap.empty) return;

    for (const doc of rulesSnap.docs) {
      const rule = doc.data() as NewsletterAutomation;
      
      // 2. Condition Evaluation Mesh
      let shouldExecute = true;
      
      if (trigger === 'TAG_ADDED' && rule.conditions.tag) {
        shouldExecute = contact.tags?.includes(rule.conditions.tag) ?? false;
      } else if (trigger === 'CLIENT_STATUS_CHANGE' && rule.conditions.clientStatus) {
        shouldExecute = contact.status === rule.conditions.clientStatus;
      }

      if (!shouldExecute) continue;

      // 3. Idempotency & Cooldown Handshake
      // We use a hex-encoded email to ensure a safe document ID node
      const logId = `${doc.id}_${Buffer.from(cleanEmail).toString('hex')}`;
      const logRef = adminDb.collection('newsletter_automation_ledger').doc(logId);
      const logDoc = await logRef.get();
      
      if (logDoc.exists) {
        const logData = logDoc.data() as NewsletterAutomationLog;
        
        // Permanent Failure Check: Do not retry if the identity was clinically rejected in a previous cycle
        const lastErr = (logData.lastError || '').toLowerCase();
        if (lastErr.includes('permanent') || lastErr.includes('550') || lastErr.includes('invalid')) {
           console.log(`[AUTO] Skipping permanent failure node for ${cleanEmail} on rule ${rule.displayId}`);
           continue;
        }

        // Max Send Threshold
        if (rule.maxSendsPerContact > 0 && logData.sendCount >= rule.maxSendsPerContact) {
          console.log(`[AUTO] Send threshold reached for ${cleanEmail} on rule ${rule.displayId}`);
          continue;
        }

        // Cooldown Terminus
        if (rule.cooldownHours > 0) {
          const lastSent = logData.lastSentAt.toDate();
          if (differenceInHours(new Date(), lastSent) < rule.cooldownHours) {
             console.log(`[AUTO] Cooldown active for ${cleanEmail} on rule ${rule.displayId}`);
             continue;
          }
        }
      }

      // 4. Execution Node: Template Resolution & Dispatch
      await executeAutomationDispatch(rule, contact, logRef, logDoc.exists ? logDoc.data() : null);
    }
  } catch (error) {
    console.error('[AUTO KERNEL] Trigger Process Failure:', error);
  }
}

async function executeAutomationDispatch(rule: NewsletterAutomation, contact: any, logRef: admin.firestore.DocumentReference, existingLog: any) {
  const templateDoc = await adminDb.collection('newsletterTemplates').doc(rule.templateId).get();
  if (!templateDoc.exists) return;

  const template = templateDoc.data()!;
  
  // --- SECURE UNSUBSCRIBE NODE ---
  const unsubscribe_url = getUnsubscribeLink(contact.email);
  
  const templateContext = {
    name: contact.name || 'valued partner',
    email: contact.email,
    unsubscribe_url,
    ...contact.metadata
  };

  const html = parseTemplate(template.htmlContent, templateContext);
  const text = parseTemplate(template.textContent || '', templateContext);

  const result = await sendEmailFromAccount({
    accountId: rule.mailboxId,
    to: contact.email,
    subject: template.subject,
    body: text,
    html: html
  });

  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  if (result.success) {
    // 5. Atomic Ledger Synchronization (Success)
    if (existingLog) {
      await logRef.update({
        lastSentAt: timestamp,
        sendCount: admin.firestore.FieldValue.increment(1),
        lastError: null,
        updatedAt: timestamp
      });
    } else {
      await logRef.set({
        automationId: rule.id,
        email: contact.email.toLowerCase(),
        lastSentAt: timestamp,
        sendCount: 1,
        lastError: null,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    }

    await logAuditEvent({
      actorUid: 'system-automation',
      actorEmail: 'campaign-officer',
      action: 'NEWSLETTER_AUTO_DISPATCH',
      resource: 'newsletter_automations',
      resourceId: rule.id,
      status: 'success',
      metadata: { target: contact.email, trigger: rule.trigger }
    });
  } else {
    // 6. Forensic Error Recording (Failure)
    if (existingLog) {
      await logRef.update({
        lastError: result.error,
        updatedAt: timestamp
      });
    } else {
      await logRef.set({
        automationId: rule.id,
        email: contact.email.toLowerCase(),
        lastSentAt: timestamp,
        sendCount: 0,
        lastError: result.error,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    }

    await logAuditEvent({
      actorUid: 'system-automation',
      actorEmail: 'campaign-officer',
      action: 'NEWSLETTER_AUTO_DISPATCH_FAILED',
      resource: 'newsletter_automations',
      resourceId: rule.id,
      status: 'failure',
      metadata: { target: contact.email, error: result.error }
    });
  }
}

export async function stabilizeAutomationRule(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_AUTOMATION_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for automation management.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletter_automations').doc().id;
    const ref = adminDb.collection('newsletter_automations').doc(docId);

    const isNew = !data.id;
    const payload = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'AUT');
      payload.createdAt = timestamp;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    return { success: true, id: docId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeAutomationRule(adminUid: string, id: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_AUTOMATION_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');
    await adminDb.collection('newsletter_automations').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
