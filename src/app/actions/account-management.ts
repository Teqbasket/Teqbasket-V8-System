'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Administrative Identity Controls
 */

export async function unlockUserAccount(uid: string, adminUid: string) {
  try {
    // 1. Verify Admin Permissions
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

    // 2. High-Fidelity Audit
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
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UNLOCK_ACCOUNT',
      resource: 'staff_members',
      resourceId: uid,
      status: 'failure',
      metadata: { error: error.message }
    });
    return { success: false, error: error.message };
  }
}
