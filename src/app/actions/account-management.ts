'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Administrative Identity Controls
 * Operations for account state stabilization and recovery.
 */

export async function lockUserAccount(uid: string, adminUid: string, reason: string = 'Administrative Lock') {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_LOCK);
    if (!isAuthorized) throw new Error('Unauthorized access attempt to identity lock.');

    const lockUntil = new Date();
    lockUntil.setFullYear(lockUntil.getFullYear() + 100); // Practical permanent lock

    await adminDb.collection('staff_members').doc(uid).update({
      lockedUntil: admin.firestore.Timestamp.fromDate(lockUntil),
      lockReason: reason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_LOCK_ACCOUNT',
      resource: 'staff_members',
      resourceId: uid,
      status: 'success',
      metadata: { reason }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function unlockUserAccount(uid: string, adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UNLOCK);
    if (!isAuthorized) throw new Error('Insufficient privilege level for identity restoration.');

    const staffDoc = await adminDb.collection('staff_members').doc(uid).get();
    
    if (!staffDoc.exists) throw new Error('Target node not found');

    await staffDoc.ref.update({
      failedAttempts: 0,
      lockedUntil: null,
      lockReason: null,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UNLOCK_ACCOUNT',
      resource: 'staff_members',
      resourceId: uid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[ADMIN OPS] Unlock Error:', error);
    return { success: false, error: error.message };
  }
}
