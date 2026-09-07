'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Maintenance Mode Management
 * 
 * Orchestrates global system state controls.
 * Simple language standard: "Maintenance Mode", "Message", "Save".
 */

export async function getMaintenanceConfig() {
  try {
    const doc = await adminDb.collection('managed_content').doc('maintenance-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          isActive: false,
          message: 'System is currently undergoing scheduled maintenance. Please check back soon.',
          allowAdminBypass: true,
          scheduledEnd: null
        }
      };
    }
    return { success: true, data: doc.data() };
  } catch (error: any) {
    console.error('[MAINTENANCE] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateMaintenanceConfig(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to system controls.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('maintenance-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: data.isActive ? 'MAINTENANCE_MODE_ENABLED' : 'MAINTENANCE_MODE_DISABLED',
      resource: 'managed_content',
      resourceId: 'maintenance-configuration',
      status: 'success',
      metadata: { isActive: data.isActive }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[MAINTENANCE] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}