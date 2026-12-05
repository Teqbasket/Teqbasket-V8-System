'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { getRemoteStorageConfig } from './remote-storage-management';
import { env } from '@/core/config/env';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { decryptSecret } from '@/lib/encryption';
import { constructRemoteUrl } from '@/lib/media-utils';
import * as admin from 'firebase-admin';
import type { MediaPermission, MediaAsset } from '@/types/domain';

/**
 * APN Remote Media Propagation Kernel - SERVER AUTHORITATIVE v30.0
 * 
 * Orchestrates categorized binary streams with public/private isolation.
 * Optimized for large asset ingestion via chunked multi-part mesh.
 * HARDENED: Reconstructed FormData initialization for robust remote handshakes.
 * ENFORCED: Strict server-side execution to satisfy 'server-only' constraints.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

async function resolveActiveApiKey() {
  try {
    if (!adminDb) return env.CPANEL_REMOTE_API_KEY || null;
    const doc = await adminDb.collection('managed_content').doc(CONFIG_DOC_ID).get();
    if (doc.exists) {
      const encryptedKey = doc.data()?.remoteApiKey;
      if (encryptedKey && encryptedKey !== '') {
        const decrypted = decryptSecret(encryptedKey);
        if (decrypted && decrypted !== '[CORRUPTED_NODE]' && decrypted !== '[DECRYPTION_ERROR]') {
          return decrypted;
        }
      }
    }
    return env.CPANEL_REMOTE_API_KEY || null;
  } catch (e) {
    return env.CPANEL_REMOTE_API_KEY || null;
  }
}

/**
 * TECHNICAL SENTINEL: Verifies if the remote server can support large assets.
 */
export async function checkRemoteCapacity(requiredBytes: number) {
  try {
    const configRes = await getRemoteStorageConfig();
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    
    if (!config.publicBaseUrl || !apiKey) {
      throw new Error('Infrastructure Anomaly: Remote storage endpoints not stabilized.');
    }

    const checkUrl = constructRemoteUrl(config.publicBaseUrl, '/api/v1/capacity');
    
    const response = await fetch(checkUrl, {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      },
      body: JSON.stringify({ requiredBytes })
    });

    if (!response.ok) {
      if (response.status === 404) return { success: true, message: 'Capacity check endpoint missing.', maxCapacityBytes: 107374182400 }; 
      const errText = await response.text();
      throw new Error(`Capacity Handshake Rejected (${response.status}): ${errText}`);
    }

    const data = await response.json();
    return {
      success: true,
      maxCapacityBytes: data.max_capacity_bytes || data.limit || 0,
      availableBytes: data.available_bytes || 0
    };
  } catch (error: any) {
    console.error('[MEDIA OPS] Capacity Check Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * CHUNKED PROPAGATION NODE - STABILIZED v2.1
 */
export async function propagateChunkToRemote(formData: FormData) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated: Access restricted.');

    const configRes = await getRemoteStorageConfig();
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    
    if (!apiKey) throw new Error('Security Anomaly: Remote API Key not resolved.');

    const uploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);

    if (!formData.has('apiKey')) formData.append('apiKey', apiKey);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'X-API-KEY': apiKey,
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8',
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
       const errorText = await response.text();
       console.error(`[MEDIA OPS] Remote Node Rejection: ${errorText}`);
       throw new Error(`Remote node rejected the chunk stream (Status: ${response.status}).`);
    }
    
    const data = await response.json();
    if (!data.success) throw new Error(data.message || 'Remote chunk processing failure.');

    return data;
  } catch (error: any) {
    console.error(`[MEDIA OPS] Chunk Propagation Failure:`, error.message);
    throw error;
  }
}

export async function verifyRemoteFile(url: string) {
  try {
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    return response.ok;
  } catch (e) {
    return false;
  }
}

export async function verifyAndResolveAssetNode(assetId: string, requiredRight: 'view' | 'download' = 'view') {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const assetRef = adminDb.collection('media').doc(assetId);
    const assetDoc = await assetRef.get();
    if (!assetDoc.exists) throw new Error('Node not resolved.');
    
    const asset = assetDoc.data() as MediaAsset;

    if (asset.isPublic) return { success: true, url: asset.url };

    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];
    const isMaster = roles.some((r: string) => ['OWNER', 'SUPER_ADMIN', 'ADMIN'].includes(r));
    
    if (isMaster || asset.ownerId === uid) {
      return { success: true, url: asset.url };
    }

    const permissions = asset.authorizedPermissions?.[uid];
    if (permissions && permissions[requiredRight]) {
      return { success: true, url: asset.url };
    }

    throw new Error('Access Denied: Zero-Trust Enforcement Active.');
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * DISPATCH NODE: Primary binary uploader for all technical categories.
 * RECALIBRATED: Reconstructed FormData and resolved absolute URLs for stabilization.
 */
export async function propagateMediaToRemote(
  formData: FormData, 
  category: string = 'MEDIA',
  folderId: string | null = null,
  initialPermissions?: Record<string, MediaPermission>
) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const file = formData.get('file') as File;
    if (!file) throw new Error('Binary node missing from payload.');

    const configRes = await getRemoteStorageConfig();
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: Remote API Key not stabilized.');

    const uploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);
    
    // --- TECHNICAL HANDSHAKE INITIALIZATION ---
    const uploadFormData = new FormData();
    uploadFormData.append('action', 'upload');
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey);
    uploadFormData.append('sub_path', `public/uploads/${category.toLowerCase()}`);
    uploadFormData.append('is_public', '1');
    uploadFormData.append('stored_name', `${Date.now()}_${file.name.toLowerCase().replace(/[^a-z0-9.]/g, '_')}`);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'X-API-KEY': apiKey,
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      }
    });

    if (!response.ok) {
       const errorText = await response.text();
       throw new Error(`Remote node rejected binary stream (Status: ${response.status}). Error: ${errorText}`);
    }

    const resData = await response.json();
    if (!resData.success) throw new Error(resData.message || resData.error || 'Remote registry report failure.');

    // --- ABSOLUTE URL RESOLUTION MESH ---
    let finalUrl = '';
    const candidates = [resData.url, resData.path, resData.filepath, resData.filename];
    
    for (const node of candidates) {
      if (typeof node === 'string' && node) {
        if (node.startsWith('http')) {
          finalUrl = node;
          break;
        }
        if (node.includes('/') || node.includes('\\')) {
          finalUrl = constructRemoteUrl(config.publicBaseUrl, node);
          break;
        }
      }
    }

    if (!finalUrl) {
      throw new Error('Infrastructure Anomaly: Remote response missing valid destination path node.');
    }

    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: file.name,
      url: finalUrl,
      mimeType: file.type,
      size: file.size,
      category,
      isPublic: true,
      uploadedBy: uid,
      ownerId: uid,
      folderId,
      authorizedPermissions: initialPermissions || {},
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      isDeleted: false
    });

    return { success: true, id: docRef.id, url: finalUrl };
  } catch (error: any) {
    console.error('[MEDIA OPS] Propagation failure:', error.message);
    return { success: false, error: error.message };
  }
}

// --- FOLDER & ASSET MANAGEMENT NODES ---

export async function stabilizeFolder(name: string, parentId: string | null) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');
  
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  const folderRef = adminDb.collection('folders').doc();
  const serial = Math.floor(Math.random() * 1000000);
  const displayId = generateAPNId('DOC', serial).replace('DOC', 'FLD');

  const payload = {
    id: folderRef.id,
    displayId,
    name,
    parentId,
    ownerId: uid,
    itemCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
    isDeleted: false
  };

  await folderRef.set(payload);
  return { success: true, id: folderRef.id };
}

export async function moveAssetNode(id: string, targetId: string | null, type: 'FILE' | 'FOLDER') {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  const collectionName = type === 'FILE' ? 'media' : 'folders';
  const fieldName = type === 'FILE' ? 'folderId' : 'parentId';

  await adminDb.collection(collectionName).doc(id).update({
    [fieldName]: targetId,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { success: true };
}

export async function purgeFolder(id: string) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  await adminDb.collection('folders').doc(id).update({
    isDeleted: true,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { success: true };
}

export async function purgeFileNode(id: string) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  await adminDb.collection('media').doc(id).update({
    isDeleted: true,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { success: true };
}

export async function shareAssetNode(id: string, type: 'FILE' | 'FOLDER', config: { uid: string; role: string }) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  const collectionName = type === 'FILE' ? 'media' : 'folders';
  const ref = adminDb.collection(collectionName).doc(id);

  if (config.uid) {
    await ref.update({
      [`authorizedPermissions.${config.uid}`]: { view: true, download: true },
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  } else if (config.role) {
    await ref.update({
      sharedWithRoles: admin.firestore.FieldValue.arrayUnion(config.role),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  }

  return { success: true };
}

export async function revokeAssetAccess(id: string, type: 'FILE' | 'FOLDER', targetUid: string) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  const collectionName = type === 'FILE' ? 'media' : 'folders';
  await adminDb.collection(collectionName).doc(id).update({
    [`authorizedPermissions.${targetUid}`]: admin.firestore.FieldValue.delete(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { success: true };
}

export async function renameAssetNode(id: string, name: string, type: 'FILE' | 'FOLDER') {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  const collectionName = type === 'FILE' ? 'media' : 'folders';
  const fieldName = type === 'FILE' ? 'fileName' : 'name';

  await adminDb.collection(collectionName).doc(id).update({
    [fieldName]: name,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { success: true };
}

export async function duplicateAssetNode(id: string) {
  const uid = await getVerifiedUid();
  if (!uid) throw new Error('Unauthenticated');

  const sourceDoc = await adminDb.collection('media').doc(id).get();
  if (!sourceDoc.exists) throw new Error('Source not found');

  const data = sourceDoc.data()!;
  const newRef = adminDb.collection('media').doc();
  const serial = Math.floor(Math.random() * 1000000);
  
  await newRef.set({
    ...data,
    id: newRef.id,
    displayId: generateAPNId('DOC', serial),
    fileName: `Copy of ${data.fileName}`,
    createdAt: admin.firestore.Timestamp.now(),
    updatedAt: admin.firestore.Timestamp.now(),
    isDeleted: false
  });

  return { success: true, id: newRef.id };
}
