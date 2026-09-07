'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Maintenance Control Hub
 * Manages the global system state and maintenance mode.
 */

export async function getMaintenanceConfig() {
  try {
    const doc = await adminDb.collection('managed_content').doc('maintenance-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          isActive: false,
          message: 'The system is currently undergoing an update. Please check back soon.',
          allowAdminBypass: true,
          scheduledEnd: null
        }
      };
    }
    
    const rawData = doc.data()!;
    // SERIALIZATION FIX: Convert Firestore Timestamp objects to serializable ISO strings
    const { updatedAt, createdAt, ...otherData } = rawData;

    const data = { 
      ...otherData,
      updatedAt: (updatedAt as admin.firestore.Timestamp)?.toDate()?.toISOString() || null,
      createdAt: (createdAt as admin.firestore.Timestamp)?.toDate()?.toISOString() || null
    };

    return { 
      success: true, 
      data: JSON.parse(JSON.stringify(data))
    };
  } catch (error: any) {
    console.error('[MAINTENANCE] Load Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateMaintenanceConfig(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('You must be signed in.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Access denied to system controls.');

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
    console.error('[MAINTENANCE] Save Error:', error.message);
    return { success: false, error: error.message };
  }
}
