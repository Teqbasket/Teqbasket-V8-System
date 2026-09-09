'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Search & Social Hub
 * Manages how the business appears in search results and on social platforms.
 */

const defaultSEO = {
  titleTemplate: '%s | APN WebWorks',
  defaultTitle: 'APN WebWorks | High-Performance Business Systems',
  defaultDescription: 'Reliable IT solutions and professional web systems in Canada.',
  canonicalBaseUrl: 'https://www.apnwebworks.ca',
  ogImage: '',
  twitterHandle: '@apnwebworks',
  robotsIndex: true,
  googleVerification: '',
  structuredData: {
    organizationName: 'APN WebWorks',
    logo: '',
    contactEmail: 'hello@apnwebworks.ca'
  }
};

export async function getSEOConfiguration() {
  try {
    // Check if admin mesh is online. Fallback immediately if offline to prevent hanging gRPC calls.
    if (!adminDb) return { success: true, data: defaultSEO };
    
    const doc = await adminDb.collection('managed_content').doc('seo-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: defaultSEO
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
      data: { ...defaultSEO, ...serializedData }
    };
  } catch (error: any) {
    console.warn('[SEO] Load Error (using defaults):', error.message);
    return { 
      success: true, 
      data: defaultSEO 
    };
  }
}

export async function updateSEOConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SEO_MANAGE);
    if (!isAuthorized) throw new Error('Access denied.');

    if (!adminDb) throw new Error('Database connection unavailable.');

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
      metadata: { updatedFields: Object.keys(data) }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[SEO] Save Error:', error.message);
    return { success: false, error: error.message };
  }
}
