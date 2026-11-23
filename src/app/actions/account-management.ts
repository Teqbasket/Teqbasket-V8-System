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

    const batch = adminDb.batch();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const lockTimestamp = admin.firestore.Timestamp.fromDate(lockUntil);

    const userRef = adminDb.collection('users').doc(uid);
    const staffRef = adminDb.collection('staff_members').doc(uid);

    batch.update(userRef, {
      status: 'suspended',
      lockedUntil: lockTimestamp,
      lockReason: reason,
      updatedAt: timestamp
    });

    const staffDoc = await staffRef.get();
    if (staffDoc.exists) {
      batch.update(staffRef, {
        status: 'suspended',
        lockedUntil: lockTimestamp,
        lockReason: reason,
        updatedAt: timestamp
      });
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_LOCK_ACCOUNT',
      resource: 'users',
      resourceId: uid,
      status: 'success',
      metadata: { reason, type: 'PERMANENT' }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function suspendUserAccount(uid: string, adminUid: string, days: number, reason: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_LOCK);
    if (!isAuthorized) throw new Error('Unauthorized');

    const lockUntil = new Date();
    lockUntil.setDate(lockUntil.getDate() + days);

    const batch = adminDb.batch();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const lockTimestamp = admin.firestore.Timestamp.fromDate(lockUntil);

    const userRef = adminDb.collection('users').doc(uid);
    const staffRef = adminDb.collection('staff_members').doc(uid);

    batch.update(userRef, {
      status: 'suspended',
      lockedUntil: lockTimestamp,
      lockReason: reason,
      updatedAt: timestamp
    });

    const staffDoc = await staffRef.get();
    if (staffDoc.exists) {
      batch.update(staffRef, {
        status: 'suspended',
        lockedUntil: lockTimestamp,
        lockReason: reason,
        updatedAt: timestamp
      });
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_SUSPEND_ACCOUNT',
      resource: 'users',
      resourceId: uid,
      status: 'success',
      metadata: { reason, durationDays: days, lockUntil: lockUntil.toISOString() }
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

    const batch = adminDb.batch();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const userRef = adminDb.collection('users').doc(uid);
    const staffRef = adminDb.collection('staff_members').doc(uid);

    batch.update(userRef, {
      failedAttempts: 0,
      lockedUntil: null,
      lockReason: null,
      status: 'active',
      updatedAt: timestamp
    });

    const staffDoc = await staffRef.get();
    if (staffDoc.exists) {
      batch.update(staffRef, {
        failedAttempts: 0,
        lockedUntil: null,
        lockReason: null,
        status: 'active',
        updatedAt: timestamp
      });
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UNLOCK_ACCOUNT',
      resource: 'users',
      resourceId: uid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[ADMIN OPS] Unlock Error:', error);
    return { success: false, error: error.message };
  }
}
