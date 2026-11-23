'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { verifyLegalReadiness } from '@/lib/legal-mesh';
import { getUnsubscribeLink } from '@/lib/portal-urls';
import * as admin from 'firebase-admin';

/**
 * APN Newsletter Template Orchestration Kernel - COMPLIANCE HARDENED v6.1
 * Orchestrates reusable HTML blueprints for mission-critical dispatches with
 * secure automatic unsubscribe link support.
 */

export async function stabilizeNewsletterTemplate(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for communication blueprints.');

    // --- COMPLIANCE INTEGRITY SENTINEL ---
    const { ready, missing } = await verifyLegalReadiness();
    if (!ready) {
      throw new Error(`Compliance Violation: Communication templates require published legal instruments [${missing.join(', ')}] for secure propagation.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletterTemplates').doc().id;
    const templateRef = adminDb.collection('newsletterTemplates').doc(docId);

    const isNew = !data.id;
    
    const payload = {
      name: data.name,
      subject: data.subject,
      htmlContent: data.htmlContent,
      textContent: data.textContent || '', // This node serves as the "Preheader" for inbox discovery
      category: data.category || 'MARKETING',
      isActive: data.isActive ?? true,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial).replace('DOC', 'NLT');
      (payload as any).createdAt = timestamp;
      await templateRef.set(payload);
    } else {
      await templateRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: isNew ? 'NEWSLETTER_TEMPLATE_INITIALIZE' : 'NEWSLETTER_TEMPLATE_STABILIZE',
      resource: 'newsletterTemplates',
      resourceId: docId,
      status: 'success',
      metadata: { name: data.name, category: payload.category }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[NEWSLETTER KERNEL] Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * DEEP DUPLICATION PROTOCOL
 * Forensicially clones an existing blueprint for mission iteration.
 */
export async function duplicateNewsletterTemplate(adminUid: string, templateId: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const sourceDoc = await adminDb.collection('newsletterTemplates').doc(templateId).get();
    if (!sourceDoc.exists) throw new Error('Source node not resolved.');

    const source = sourceDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const newDocId = adminDb.collection('newsletterTemplates').doc().id;
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'NLT');

    const payload = {
      ...source,
      id: newDocId,
      displayId,
      name: `${source.name} (Copy)`,
      isActive: true,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    };

    await adminDb.collection('newsletterTemplates').doc(newDocId).set(payload);

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_TEMPLATE_DUPLICATE',
      resource: 'newsletterTemplates',
      resourceId: newDocId,
      status: 'success',
      metadata: { sourceId: templateId, newDisplayId: displayId }
    });

    return { success: true, id: newDocId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function testNewsletterDispatch(adminUid: string, templateId: string, targetEmail: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(templateId).get();
    if (!templateDoc.exists) throw new Error('Template node not resolved.');

    const template = templateDoc.data()!;
    const context = getSampleTemplateContext();
    
    // Secure test unsubscribe link
    const unsubscribe_url = getUnsubscribeLink(targetEmail);

    const fullContext = {
      ...context,
      unsubscribe_url
    };

    const finalHtml = parseTemplate(template.htmlContent, fullContext);
    const finalText = parseTemplate(template.textContent || '', fullContext);

    await sendEmail(
      targetEmail,
      `[TEST] ${parseTemplate(template.subject, fullContext)}`,
      finalText,
      finalHtml
    );

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeNewsletterTemplate(adminUid: string, id: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.NEWSLETTER_TEMPLATES_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('newsletterTemplates').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_TEMPLATE_PURGE',
      resource: 'newsletterTemplates',
      resourceId: id,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
