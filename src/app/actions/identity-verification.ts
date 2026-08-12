'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Identity Verification Mesh
 */

export async function reviewVerificationRequest(
  adminUid: string,
  targetUid: string,
  action: 'approve' | 'reject',
  note: string = ''
) {
  try {
    const verifiedAdminUid = await getVerifiedUid();
    if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = action === 'approve' ? 'approved' : 'rejected';

    const batch = adminDb.batch();
    
    batch.update(adminDb.collection('identityVerifications').doc(targetUid), {
      status,
      reviewNote: note,
      reviewedBy: verifiedAdminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    if (action === 'approve') {
      batch.update(adminDb.collection('users').doc(targetUid), {
        identityVerified: true,
        updatedAt: timestamp
      });
      batch.update(adminDb.collection('staff_members').doc(targetUid), {
        identityVerified: true,
        updatedAt: timestamp
      });
    }

    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeVerificationData(adminUid: string, targetUid: string) {
  try {
    const verifiedAdminUid = await getVerifiedUid();
    if (!verifiedAdminUid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    await adminDb.collection('identityVerifications').doc(targetUid).update({
      documentUrl: '[PURGED]',
      selfieUrl: '[PURGED]',
      purgedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
