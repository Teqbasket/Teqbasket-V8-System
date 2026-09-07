'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Branding Orchestration Kernel
 * Handles management of global brand assets and identity strings.
 */

export async function getBrandingConfiguration() {
  try {
    const doc = await adminDb.collection('managed_content').doc('branding-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          brandName: 'APN WebWorks',
          shortName: 'APN',
          logoPrimary: '',
          logoDark: '',
          compactIcon: '',
          socialImage: '',
          tagline: 'High-Fidelity Integrated Ecosystem'
        }
      };
    }
    return { success: true, data: doc.data() };
  } catch (error: any) {
    console.error('[BRANDING] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateBrandingConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.BRANDING_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to branding controls.');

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
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[BRANDING] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}
