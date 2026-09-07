'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Security Policy Orchestration Kernel
 * Handles global security defaults and system-wide protection rules.
 */

export async function getSecurityPolicy() {
  try {
    const doc = await adminDb.collection('managed_content').doc('security-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          mfaEnforced: false,
          sessionExpiryDays: 5,
          maxLoginAttempts: 5,
          lockoutDurationMinutes: 30,
          requireIdentityVerification: false,
          allowedIpRanges: [] as string[]
        }
      };
    }
    return { success: true, data: doc.data() };
  } catch (error: any) {
    console.error('[SECURITY POLICY] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateSecurityPolicy(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SECURITY_POLICY_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to security controls.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('security-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'SECURITY_POLICY_UPDATE',
      resource: 'managed_content',
      resourceId: 'security-configuration',
      status: 'success',
      metadata: { policyFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SECURITY POLICY] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}