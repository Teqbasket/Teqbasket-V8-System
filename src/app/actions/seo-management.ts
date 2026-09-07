'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN SEO Orchestration Kernel
 * Handles management of global search engine parameters and meta assets.
 */

export async function getSEOConfiguration() {
  try {
    const doc = await adminDb.collection('managed_content').doc('seo-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          titleTemplate: '%s | APN WebWorks',
          defaultTitle: 'APN WebWorks | High-Fidelity Business Systems',
          defaultDescription: 'Innovative IT solutions, custom software, and professional web development services in Canada.',
          canonicalBaseUrl: 'https://apnwebworks.ca',
          ogImage: '',
          twitterHandle: '@apnwebworks',
          robotsIndex: true,
          googleVerification: '',
          structuredData: {
            organizationName: 'APN WebWorks',
            logo: '',
            contactEmail: 'hello@apnwebworks.ca'
          }
        }
      };
    }
    return { success: true, data: doc.data() };
  } catch (error: any) {
    console.error('[SEO] Fetch Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateSEOConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SEO_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized access to SEO controls.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    await adminDb.collection('managed_content').doc('seo-configuration').set({
      ...data,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'SEO_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: 'seo-configuration',
      status: 'success',
      metadata: { fields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SEO] Update Error:', error.message);
    return { success: false, error: error.message };
  }
}