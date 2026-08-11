'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { generateAPNId } from '@/lib/id-generator';

/**
 * APN Identity Verification Mesh Actions
 * 
 * Handles secure propagation of verification requests and lifecycle management.
 */

export async function submitVerificationRequest(
  uid: string, 
  data: { 
    email: string; 
    documentType: any; 
    documentUrl: string; 
    selfieUrl?: string;
    consent: boolean;
  }
) {
  try {
    if (!data.consent) throw new Error('Notice and consent required for identity processing.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const verificationData = {
      uid,
      email: data.email,
      status: 'pending',
      consentGiven: data.consent,
      consentTimestamp: timestamp,
      documentType: data.documentType,
      documentUrl: data.documentUrl,
      selfieUrl: data.selfieUrl,
      displayId,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    };

    const docRef = adminDb.collection('identityVerifications').doc(uid);
    await docRef.set(verificationData);

    await logAuditEvent({
      actorUid: uid,
      actorEmail: data.email,
      action: 'IDENTITY_VERIFY_SUBMIT',
      resource: 'identityVerifications',
      resourceId: uid,
      status: 'success',
      metadata: { documentType: data.documentType }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[IDENTITY MESH] Submission Failure:', error);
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const status = action === 'approve' ? 'approved' : 'rejected';

    const batch = adminDb.batch();
    
    // 1. Update Verification Document
    batch.update(adminDb.collection('identityVerifications').doc(targetUid), {
      status,
      reviewNote: note,
      reviewedBy: adminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    // 2. Update User Profile if Approved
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
      actorUid: adminUid,
      actorEmail: 'system-admin',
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
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW);
    if (!isAuthorized) throw new Error('Unauthorized');

    // Clinical purge of sensitive URLs while maintaining the audit record of status
    await adminDb.collection('identityVerifications').doc(targetUid).update({
      documentUrl: '[PURGED]',
      selfieUrl: '[PURGED]',
      purgedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'IDENTITY_VERIFY_PURGE',
      resource: 'identityVerifications',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}