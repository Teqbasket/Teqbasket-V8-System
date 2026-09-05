'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { sendEmail } from '@/services/mail';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { verifyLegalReadiness } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';

/**
 * APN Newsletter Template Orchestration Kernel
 */

export async function stabilizeNewsletterTemplate(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized privilege level for communication blueprints.');

    // --- COMPLIANCE INTEGRITY SENTINEL ---
    // Verify legal links resolve correctly before allowing a template to be stabilized
    const { ready, missing } = await verifyLegalReadiness();
    if (!ready) {
      throw new Error(`Compliance Violation: Communication templates require published legal instruments [${missing.join(', ')}] for secure propagation.`);
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('newsletterTemplates').doc().id;
    const templateRef = adminDb.collection('newsletterTemplates').doc(docId);

    const isNew = !data.id;
    
    const payload = {
      ...data,
      id: docId,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial);
      payload.createdAt = timestamp;
      await templateRef.set(payload);
    } else {
      await templateRef.update(payload);
    }

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-cms',
      action: 'NEWSLETTER_TEMPLATE_STABILIZE',
      resource: 'newsletterTemplates',
      resourceId: docId,
      status: 'success',
      metadata: { name: data.name }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[NEWSLETTER KERNEL] Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function testNewsletterDispatch(adminUid: string, templateId: string, targetEmail: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const templateDoc = await adminDb.collection('newsletterTemplates').doc(templateId).get();
    if (!templateDoc.exists) throw new Error('Template node not resolved.');

    const template = templateDoc.data()!;
    const context = getSampleTemplateContext();
    
    // Add common newsletter variables
    const fullContext = {
      ...context,
      unsubscribe_url: 'https://apn.com/unsubscribe/test-node'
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('newsletterTemplates').doc(id).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
