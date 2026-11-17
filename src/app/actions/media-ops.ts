'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { getRemoteStorageConfig } from './remote-storage-management';
import { env } from '@/core/config/env';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import { decryptSecret } from '@/lib/encryption';
import * as admin from 'firebase-admin';

/**
 * APN Remote Media Propagation Kernel - PRODUCTION HARDENED v8.6
 * 
 * Orchestrates the binary stream and metadata lifecycle for technical assets
 * using the configured remote storage node (cPanel).
 * Hardened for DIAG-070020 & 400 Rejections: Enforces 'action' protocol and header sync.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

/**
 * Robustly joins a base URL and an endpoint path.
 */
function constructRemoteUrl(base: string, endpoint: string): string {
  if (!base) return '';
  if (endpoint.startsWith('http')) return endpoint;
  
  const baseUrl = base.replace(/\/+$/, '');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  return `${baseUrl}${cleanEndpoint}`;
}

async function resolveActiveApiKey() {
  try {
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

export async function propagateMediaToRemote(formData: FormData, folderId: string | null = null) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const file = formData.get('file') as File;
    if (!file) throw new Error('Binary node missing from payload.');

    // SCALE BOUNDARY ENFORCEMENT: 20MB
    if (file.size > 20 * 1024 * 1024) throw new Error('Scale Violation: Asset exceeds 20MB technical boundary.');

    // 1. Resolve Remote Storage Configuration
    const configRes = await getRemoteStorageConfig();
    if (!configRes.success || !configRes.data?.publicBaseUrl || !configRes.data?.uploadEndpoint) {
      throw new Error('Infrastructure Anomaly: Remote storage endpoints not stabilized.');
    }
    const config = configRes.data;

    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: Remote API Key not stabilized or corrupted.');

    // 2. Technical Propagation (Binary Stream Handshake)
    const fullUploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);
    
    // RE-CONSTRUCT FORM DATA: Ensures boundary integrity and mandatory 'action' protocol
    const uploadFormData = new FormData();
    uploadFormData.append('action', 'upload'); // MANDATORY for cPanel API stabilization
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey);
    uploadFormData.append('path', config.publicMediaPath);

    console.log(`[MEDIA OPS] Initializing propagation to: ${fullUploadUrl}`);

    const response = await fetch(fullUploadUrl, {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      },
      cache: 'no-store'
    }).catch(err => {
      console.error('[MEDIA OPS] Fetch failure:', err.message);
      throw new Error(`Network Mesh Rejection: ${err.message || 'Remote endpoint unreachable'}`);
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Remote node rejected the binary stream (Status: ${response.status}). ${response.status === 404 ? "Verify 'Upload Node' configuration." : errorText.slice(0, 100)}`);
    }

    const resData = await response.json();
    if (!resData.success) {
      throw new Error(`Remote node error: ${resData.message || resData.error || 'Unknown Registry Error'}`);
    }

    // 3. URL Resolution & Reachability Verification
    let publicUrl = resData.url;
    if (!publicUrl) {
      const pathSuffix = config.publicMediaPath.replace(/^public_html\/?/, '').replace(/^\//, '');
      const fileName = resData.filename || file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const baseUrl = config.publicBaseUrl.replace(/\/+$/, '');
      publicUrl = `${baseUrl}${pathSuffix ? '/' + pathSuffix : ''}/${fileName}`;
    }

    // VERIFICATION HANDSHAKE: Confirm the asset is actually reachable
    try {
      const verifyRes = await fetch(publicUrl, { 
        method: 'HEAD', 
        cache: 'no-store',
        headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
      });
      if (!verifyRes.ok) {
        throw new Error(`Registry Mapping Anomaly: Asset stored but unreachable (404) at ${publicUrl}. Status: ${verifyRes.status}.`);
      }
    } catch (e: any) {
      throw new Error(`Verification Sentinel Failure: ${e.message}`);
    }

    // 4. Stabilize Metadata in Registry
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: resData.filename || file.name,
      storagePath: resData.storagePath || resData.path || `${config.publicMediaPath}/${resData.filename || file.name}`,
      url: publicUrl,
      mimeType: file.type,
      size: file.size,
      provider: config.provider || 'cPanel',
      uploadedBy: uid,
      ownerId: uid,
      folderId,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      isDeleted: false
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: 'MEDIA_REMOTE_PROPAGATION',
      resource: 'media',
      resourceId: docRef.id,
      status: 'success',
      metadata: { fileName: file.name, publicUrl }
    });

    return { success: true, id: docRef.id, url: publicUrl };
  } catch (error: any) {
    console.error('[MEDIA OPS] Propagation Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function renameAssetNode(id: string, newName: string, type: 'FILE' | 'FOLDER') {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const collection = type === 'FILE' ? 'media' : 'folders';
    const field = type === 'FILE' ? 'fileName' : 'name';
    const ref = adminDb.collection(collection).doc(id);

    await ref.update({
      [field]: newName,
      updatedAt: admin.firestore.Timestamp.now()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: `MEDIA_${type}_RENAME`,
      resource: collection,
      resourceId: id,
      status: 'success',
      metadata: { newName }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function duplicateAssetNode(id: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const sourceRef = adminDb.collection('media').doc(id);
    const doc = await sourceRef.get();
    if (!doc.exists) throw new Error('Source node not resolved.');

    const data = doc.data()!;
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const newDoc = await adminDb.collection('media').add({
      ...data,
      displayId,
      fileName: `Copy of ${data.fileName}`,
      ownerId: uid,
      sharedWithUids: [],
      sharedWithRoles: [],
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: 'MEDIA_FILE_DUPLICATE',
      resource: 'media',
      resourceId: newDoc.id,
      status: 'success',
      metadata: { sourceId: id }
    });

    return { success: true, id: newDoc.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function stabilizeFolder(name: string, parentId: string | null = null, existingId: string | null = null) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const timestamp = admin.firestore.Timestamp.now();
    const folderRef = existingId ? adminDb.collection('folders').doc(existingId) : adminDb.collection('folders').doc();
    const id = folderRef.id;

    let path = `/${name}`;
    if (parentId) {
      const parentDoc = await adminDb.collection('folders').doc(parentId).get();
      if (parentDoc.exists) path = `${parentDoc.data()?.path}/${name}`;
    }

    const payload: any = {
      name,
      parentId,
      path,
      updatedAt: timestamp,
      isDeleted: false
    };

    if (!existingId) {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);
      payload.id = id;
      payload.displayId = displayId;
      payload.createdAt = timestamp;
      payload.itemCount = 0;
      payload.ownerId = uid;
      payload.sharedWithUids = [];
      payload.sharedWithRoles = [];
      await folderRef.set(payload);
    } else {
      await folderRef.update(payload);
    }

    return { success: true, id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function moveAssetNode(assetId: string, targetFolderId: string | null, type: 'FILE' | 'FOLDER') {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const collection = type === 'FILE' ? 'media' : 'folders';
    const field = type === 'FILE' ? 'folderId' : 'parentId';
    const ref = adminDb.collection(collection).doc(assetId);
    
    await ref.update({
      [field]: targetFolderId,
      updatedAt: admin.firestore.Timestamp.now()
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: 'ASSET_MOVE',
      resource: collection,
      resourceId: assetId,
      status: 'success',
      metadata: { targetFolderId, type }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeFileNode(id: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    await adminDb.collection('media').doc(id).delete();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeFolder(folderId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    await adminDb.collection('folders').doc(folderId).delete();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function shareAssetNode(assetId: string, type: 'FILE' | 'FOLDER', shareConfig: { uid?: string; role?: string }) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    const collection = type === 'FILE' ? 'media' : 'folders';
    const ref = adminDb.collection(collection).doc(assetId);
    const updateData: any = { updatedAt: admin.firestore.Timestamp.now() };
    if (shareConfig.uid) updateData.sharedWithUids = admin.firestore.FieldValue.arrayUnion(shareConfig.uid);
    else if (shareConfig.role) updateData.sharedWithRoles = admin.firestore.FieldValue.arrayUnion(shareConfig.role);
    await ref.update(updateData);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function revokeAssetAccess(assetId: string, type: 'FILE' | 'FOLDER', config: { uid?: string; role?: string }) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    const collection = type === 'FILE' ? 'media' : 'folders';
    const ref = adminDb.collection(collection).doc(assetId);
    const updateData: any = { updatedAt: admin.firestore.Timestamp.now() };
    if (config.uid) updateData.sharedWithUids = admin.firestore.FieldValue.arrayRemove(config.uid);
    else if (config.role) updateData.sharedWithRoles = admin.firestore.FieldValue.arrayRemove(config.role);
    await ref.update(updateData);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
