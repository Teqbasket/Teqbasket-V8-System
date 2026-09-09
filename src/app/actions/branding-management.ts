'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Branding Hub
 * Manages global brand visual assets and business identity.
 */

const defaultBranding = {
  brandName: 'APN WebWorks',
  shortName: 'APN',
  logoPrimary: '',
  logoDark: '',
  compactIcon: '',
  socialImage: '',
  tagline: 'High-Performance Business Systems'
};

export async function getBrandingConfiguration() {
  try {
    if (!adminDb) return { success: true, data: defaultBranding };

    const doc = await adminDb.collection('managed_content').doc('branding-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: defaultBranding
      };
    }
    
    const rawData = doc.data()!;
    // SERIALIZATION: Convert Firestore Timestamp objects to serializable ISO strings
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
      data: { ...defaultBranding, ...serializedData }
    };
  } catch (error: any) {
    console.warn('[BRANDING] Load Error (using defaults):', error.message);
    return { 
      success: true, 
      data: defaultBranding
    };
  }
}

export async function updateBrandingConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.BRANDING_MANAGE);
    if (!isAuthorized) throw new Error('Access denied.');

    if (!adminDb) throw new Error('Database connection unavailable.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('branding-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'BRANDING_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: 'branding-configuration',
      status: 'success',
      metadata: { updatedFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[BRANDING] Save Error:', error.message);
    return { success: false, error: error.message };
  }
}
