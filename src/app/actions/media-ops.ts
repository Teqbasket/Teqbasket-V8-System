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
 * APN Remote Media Propagation Kernel - PRODUCTION RECALIBRATION v6.6
 * 
 * Orchestrates the binary stream and metadata lifecycle for technical assets
 * using the configured remote storage node (cPanel).
 * This is the primary gateway for all PUBLIC site media.
 * Support for 20MB scale assets with reachability verification.
 * 
 * SECURITY: Marked as 'use server' to ensure all technical handshakes occur 
 * within the protected server runtime, keeping API keys isolated from the browser.
 */

/**
 * Resolves the active API key for remote storage handshakes.
 * Priority: Registry (Firestore) > Environment.
 */
async function resolveActiveApiKey() {
  try {
    const doc = await adminDb.collection('managed_content').doc('remote-storage-configuration').get();
    if (doc.exists) {
      const encryptedKey = doc.data()?.remoteApiKey;
      if (encryptedKey && encryptedKey !== '') {
        return decryptSecret(encryptedKey);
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

    // 1. Resolve Remote Storage Configuration from Registry
    const configRes = await getRemoteStorageConfig();
    if (!configRes.success || !configRes.data?.publicBaseUrl || !configRes.data?.uploadEndpoint) {
      throw new Error('Infrastructure Anomaly: Remote storage endpoints are not clinically stabilized in the registry.');
    }
    const config = configRes.data;

    // 2. Secret Registry Check
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) {
      throw new Error('Secret Anomaly: Remote API Key is not stabilized in registry or environment.');
    }

    // 3. Technical Propagation (Binary Stream)
    const baseUrl = config.publicBaseUrl.endsWith('/') ? config.publicBaseUrl.slice(0, -1) : config.publicBaseUrl;
    const fullUploadUrl = `${baseUrl}${config.uploadEndpoint}`;
    
    // Append necessary metadata for the remote upload handler
    formData.append('apiKey', apiKey);
    formData.append('path', config.publicMediaPath);

    const response = await fetch(fullUploadUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Remote node rejected the binary stream: ${response.status} - ${errorText.slice(0, 100)}`);
    }

    const resData = await response.json();
    
    // 4. URL Resolution & Verification
    // Strip physical prefixes like 'public_html' if present in the config path for URL building
    const mediaDir = config.publicMediaPath.replace(/^\/|public_html\/|public_html$/g, '').replace(/\/$/, '');
    const fileName = resData.filename || file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
    
    const publicUrl = resData.url || `${baseUrl}/${mediaDir ? mediaDir + '/' : ''}${fileName}`;

    // Verification Handshake
    const verifyRes = await fetch(publicUrl, { method: 'HEAD', cache: 'no-store' });
    if (!verifyRes.ok) {
       throw new Error(`Registry Anomaly: Asset accepted by cPanel but unreachable at ${publicUrl} (Status: ${verifyRes.status}). Verify Public Media Path mapping.`);
    }

    // 5. Stabilize Metadata in Registry
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: file.name,
      storagePath: resData.storagePath || `${mediaDir}/${fileName}`,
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
    // Recursive purge logic for prototype: mark as deleted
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
