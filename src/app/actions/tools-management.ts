'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';

/**
 * APN Tools Section Architect
 * 
 * Orchestrates the technical settings for the Tools Orbit mesh,
 * including the central identity node and rotation velocity.
 */
export async function getToolsConfiguration() {
  try {
    const doc = await adminDb.collection('managed_content').doc('tools-configuration').get();
    if (!doc.exists) {
      return {
        success: true,
        data: {
          orbitSpeed: 50,
          centerLogoUrl: ''
        }
      };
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
      data: serializedData
    };
  } catch (error: any) {
    console.error('[TOOLS CONFIG] Load Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateToolsConfiguration(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated: Access session missing.');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.CMS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized Access: Identity node lacks CMS management privileges.');

    if (!adminDb) throw new Error('Registry Gateway Offline.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // Stabilize the configuration node
    await adminDb.collection('managed_content').doc('tools-configuration').set({
      ...data,
      id: 'tools-configuration',
      updatedAt: timestamp,
      updatedBy: uid,
      category: 'SYSTEM',
      status: 'published',
      isDeleted: false
    }, { merge: true });

    // Forensic Logging
    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'TOOLS_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: 'tools-configuration',
      status: 'success',
      metadata: { speed: data.orbitSpeed, hasCenterLogo: !!data.centerLogoUrl }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[TOOLS KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}
