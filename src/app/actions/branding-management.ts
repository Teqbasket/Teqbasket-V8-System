
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Branding Hub - STABILIZED v4.0
 * Recalibrated with high-fidelity default identity nodes.
 */

const defaultBranding = {
  brandName: 'APN WebWorks',
  shortName: 'APN',
  logoPrimary: images['logo-primary'].url,
  logoDark: images['logo-dark'].url,
  compactIcon: images['logo-icon'].url,
  socialImage: images['logo-primary'].url,
  tagline: 'High-Performance Business Systems'
};

export async function getBrandingConfiguration() {
  try {
    if (!adminDb) return { success: true, data: defaultBranding };

    const doc = await adminDb.collection('managed_content').doc('branding-configuration').get();
    if (!doc.exists) {
      return { success: true, data: defaultBranding };
    }
    
    const rawData = doc.data()!;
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
    console.warn('[BRANDING] Registry sync interrupted. Using clinical defaults.');
    return { success: true, data: defaultBranding };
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
    return { success: false, error: error.message };
  }
}
