'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN System Settings Kernel
 * Orchestrates clinical stabilization of global ecosystem parameters.
 */

export async function getSystemSettings() {
  try {
    const doc = await adminDb.collection('managed_content').doc('system-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          companyName: 'APN WebWorks',
          shortName: 'APN',
          timezone: 'America/Toronto',
          language: 'en-CA',
          dateFormat: 'MMM dd, yyyy',
          timeFormat: 'HH:mm'
        }
      };
    }
    return { success: true, data: doc.data() };
  } catch (error: any) {
    console.error('[SYSTEM SETTINGS] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateSystemSettings(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('system-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'SYSTEM_SETTINGS_UPDATE',
      resource: 'managed_content',
      resourceId: 'system-configuration',
      status: 'success',
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SYSTEM SETTINGS] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}
