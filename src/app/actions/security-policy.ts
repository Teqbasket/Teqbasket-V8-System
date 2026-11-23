'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Security Rules Hub
 * Manages global safety rules and account protection.
 */

export async function getSecurityPolicy() {
  try {
    if (!adminDb) {
      return { success: false, error: 'Database mesh not resolved.' };
    }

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
    
    const rawData = doc.data()!;
    // SERIALIZATION FIX: Convert Firestore Timestamp objects to serializable ISO strings
    const serializedData = Object.entries(rawData).reduce((acc, [key, value]) => {
      if (value instanceof admin.firestore.Timestamp) {
        acc[key] = value.toDate().toISOString();
      } else {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    return { 
      success: true, 
      data: serializedData
    };
  } catch (error: any) {
    console.error('[SECURITY] Load Error:', error?.message || error);
    return { success: false, error: error?.message || 'Failed to resolve security configuration.' };
  }
}

export async function updateSecurityPolicy(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated identity node.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SECURITY_POLICY_MANAGE);
    if (!isAuthorized) throw new Error('Access denied to security rules.');

    if (!adminDb) throw new Error('Database gateway offline.');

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
      metadata: { updatedFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SECURITY] Save Error:', error?.message || error);
    return { success: false, error: error?.message || 'Failed to update security registry.' };
  }
}