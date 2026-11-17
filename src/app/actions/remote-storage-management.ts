'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { env } from '@/core/config/env';

/**
 * APN Remote Storage Management Kernel
 * Orchestrates global technical endpoints for remote file propagation.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

export async function getRemoteStorageConfig() {
  try {
    const doc = await adminDb.collection('managed_content').doc(CONFIG_DOC_ID).get();
    
    const isApiKeySet = !!env.CPANEL_REMOTE_API_KEY;
    
    if (!doc.exists) {
      return {
        success: true,
        data: {
          provider: 'cPanel',
          publicBaseUrl: '',
          uploadEndpoint: '',
          downloadEndpoint: '',
          publicMediaPath: '',
          privateStoragePath: '',
          isApiKeySet
        }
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
      data: {
        ...serializedData,
        isApiKeySet
      }
    };
  } catch (error: any) {
    console.error('[REMOTE STORAGE] Load Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateRemoteStorageConfig(data: any) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Access denied to system controls.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // Scrub internal status flags from the save payload
    const { isApiKeySet, ...cleanData } = data;

    await adminDb.collection('managed_content').doc(CONFIG_DOC_ID).set({
      ...cleanData,
      updatedAt: timestamp,
      updatedBy: uid
    }, { merge: true });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'system-admin',
      action: 'REMOTE_STORAGE_CONFIG_UPDATE',
      resource: 'managed_content',
      resourceId: CONFIG_DOC_ID,
      status: 'success',
      metadata: { provider: data.provider }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[REMOTE STORAGE] Save Error:', error.message);
    return { success: false, error: error.message };
  }
}
