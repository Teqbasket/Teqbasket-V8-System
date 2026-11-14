'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Identity Verification Mesh
 */

/**
 * Stabilizes a new identity verification request in the registry.
 */
export async function submitIdentityVerification(uid: string, email: string, data: {
  documentUrl: string;
  selfieUrl: string;
}) {
  try {
    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== uid) throw new Error('Unauthenticated or Identity Mismatch');

    if (!adminDb) throw new Error('Registry Gateway Offline');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'VER');

    await adminDb.collection('identityVerifications').doc(uid).set({
      id: uid,
      displayId,
      email,
      documentUrl: data.documentUrl,
      selfieUrl: data.selfieUrl,
      status: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: email,
      action: 'IDENTITY_VERIFY_SUBMIT',
      resource: 'identityVerifications',
      resourceId: uid,
      status: 'success',
      metadata: { displayId }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[IDENTITY KERNEL] Submission Failure:', error.message);
    return { success: false, error: error.message };
  }
}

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

    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail: 'system-security',
      action: `IDENTITY_VERIFY_${action.toUpperCase()}`,
      resource: 'identityVerifications',
      resourceId: targetUid,
      status: 'success',
      metadata: { note }
    });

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

    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail: 'system-security',
      action: 'IDENTITY_DATA_PURGE',
      resource: 'identityVerifications',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
