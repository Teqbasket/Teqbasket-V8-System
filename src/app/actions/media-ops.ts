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
 * APN Remote Media Propagation Kernel - CATEGORIZED v10.7
 * 
 * Orchestrates categorized binary streams with public/private isolation.
 * Hardened with robust URL resolution for cPanel pathing and error classification.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

export type MediaCategory = 'SERVICE' | 'INVOICE' | 'AGREEMENT' | 'DOCUMENT' | 'MEDIA' | 'PORTFOLIO';

interface CategoryConfig {
  subPath: string;
  isPublic: number;
}

const CATEGORY_MAP: Record<MediaCategory, CategoryConfig> = {
  SERVICE: { subPath: 'public/uploads/service-images', isPublic: 1 },
  PORTFOLIO: { subPath: 'public/uploads/portfolio', isPublic: 1 },
  INVOICE: { subPath: 'invoices', isPublic: 0 },
  AGREEMENT: { subPath: 'agreements', isPublic: 0 },
  DOCUMENT: { subPath: 'documents', isPublic: 0 },
  MEDIA: { subPath: 'media', isPublic: 0 }
};

/**
 * Robustly joins a base URL and an endpoint path with clinical URL encoding.
 * Forensicially strips web root prefixes (public_html, etc.) from absolute or relative paths.
 */
function constructRemoteUrl(base: string, path: string): string {
  if (!base || !path) return base || '';
  const cleanPathInput = String(path);
  
  if (cleanPathInput.startsWith('http://') || cleanPathInput.startsWith('https://')) {
    return cleanPathInput;
  }
  
  const baseUrl = base.replace(/\/+$/, '');
  let cleanPath = cleanPathInput.replace(/\\/g, '/'); 
  
  // Technical Node: Strip common web root prefixes to ensure relative mapping to public URL
  const webRootMarkers = ['public_html', 'www', 'httpdocs', 'httpsdocs', 'public'];
  for (const marker of webRootMarkers) {
    const markerPattern = new RegExp(`(^|/)${marker}/`, 'i');
    const parts = cleanPath.split(markerPattern);
    if (parts.length > 1) {
      cleanPath = parts[parts.length - 1];
      break;
    } else if (cleanPath.startsWith(`${marker}/`)) {
      cleanPath = cleanPath.substring(marker.length + 1);
      break;
    }
  }
  
  cleanPath = cleanPath.replace(/^\/+/, '');
  
  return `${baseUrl}/${cleanPath}`;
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

export async function propagateMediaToRemote(
  formData: FormData, 
  category: MediaCategory = 'MEDIA',
  folderId: string | null = null
) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const file = formData.get('file') as File;
    if (!file) throw new Error('Binary node missing from payload.');

    // 1. Resolve Remote Storage Configuration
    const configRes = await getRemoteStorageConfig();
    if (!configRes.success || !configRes.data?.publicBaseUrl || !configRes.data?.uploadEndpoint) {
      throw new Error('Infrastructure Anomaly: Remote storage endpoints not stabilized.');
    }
    const config = configRes.data;

    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: Remote API Key not stabilized.');

    // 2. Technical Category Mapping
    const catConfig = CATEGORY_MAP[category] || CATEGORY_MAP.MEDIA;
    const storedName = `${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}`;

    // 3. Technical Propagation (Binary Stream Handshake)
    const fullUploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);
    
    const uploadFormData = new FormData();
    uploadFormData.append('action', 'upload');
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey); 
    uploadFormData.append('sub_path', catConfig.subPath);
    uploadFormData.append('is_public', catConfig.isPublic.toString());
    uploadFormData.append('stored_name', storedName);

    const response = await fetch(fullUploadUrl, {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'X-API-KEY': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = `Remote node rejected the binary stream (Status: ${response.status}).`;
      try {
        const parsed = JSON.parse(errorText);
        if (parsed.error) errorMsg += ` Message: ${parsed.error}`;
      } catch (e) {}
      throw new Error(errorMsg);
    }

    const resData = await response.json();
    if (!resData.success) {
      throw new Error(`Remote node error: ${resData.message || resData.error || 'Unknown Registry Error'}`);
    }

    // 4. URL Resolution Mesh - PRIORITIZE FULL URLS
    let returnedPath = '';
    const rawPath = resData.url || resData.path || resData.filepath || resData.filename;

    if (typeof rawPath === 'string' && (rawPath.startsWith('http://') || rawPath.startsWith('https://'))) {
      returnedPath = rawPath;
    } else if (typeof rawPath === 'string' && rawPath) {
      // If we only got a filename but not a path, we MUST prepend the category subPath
      if (!rawPath.includes('/') && !rawPath.includes('\\')) {
        returnedPath = `${catConfig.subPath}/${rawPath}`;
      } else {
        returnedPath = rawPath;
      }
    } else {
      const filename = resData.filename || resData.stored_name || storedName;
      returnedPath = `${catConfig.subPath}/${filename}`;
    }

    let finalUrl = '';
    if (catConfig.isPublic === 0 && config.downloadEndpoint) {
      // Private retrieval protocol
      const downloadBase = constructRemoteUrl(config.publicBaseUrl, config.downloadEndpoint);
      finalUrl = `${downloadBase}?file=${encodeURIComponent(resData.filename || storedName)}`;
    } else {
      // Public resolution protocol
      finalUrl = constructRemoteUrl(config.publicBaseUrl, returnedPath);
    }

    // 5. Stabilize Metadata in Registry
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: file.name,
      storedName: resData.filename || resData.stored_name || storedName,
      storagePath: resData.path || `${catConfig.subPath}/${storedName}`,
      url: finalUrl,
      mimeType: file.type,
      size: file.size,
      category,
      isPublic: !!catConfig.isPublic,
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
      metadata: { fileName: file.name, category, isPublic: !!catConfig.isPublic }
    });

    return { success: true, id: docRef.id, url: finalUrl };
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