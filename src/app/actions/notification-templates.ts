'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { dispatchNotification } from '@/services/notifications/kernel';
import { verifyLegalReadiness } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import type { NotificationEvent } from '@/types/domain';

/**
 * APN Alert Blueprint Registry
 * Manages the high-fidelity templates for system-wide communication.
 */

export async function stabilizeNotificationTemplate(adminUid: string, data: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    // --- COMPLIANCE INTEGRITY SENTINEL ---
    if (data.isActive) {
      const { ready, missing } = await verifyLegalReadiness();
      if (!ready) {
        throw new Error(`Compliance Violation: Required legal pages [${missing.join(', ')}] must be published first.`);
      }
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const templateRef = adminDb.collection('notificationTemplates').doc(data.name);

    await templateRef.set({
      ...data,
      updatedAt: timestamp,
      createdAt: timestamp,
      isDeleted: false
    }, { merge: true });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ALERT_TEMPLATE_STABILIZE',
      resource: 'notificationTemplates',
      resourceId: data.name,
      status: 'success',
      metadata: { event: data.name }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[ALERT KERNEL] Stabilization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function testTemplatePropagation(adminUid: string, event: NotificationEvent, payload: any) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    // Dispatch a test alert to the admin identity
    await dispatchNotification(event, adminUid, {
      ...payload,
      severity: 'info',
      resource: 'test-node',
      resourceId: 'test'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
