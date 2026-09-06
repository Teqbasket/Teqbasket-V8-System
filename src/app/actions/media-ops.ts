'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { getActiveStorageNode } from './storage-management';
import { decryptSecret } from '@/lib/encryption';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';

/**
 * APN Remote Media Propagation Kernel - ACTION ENHANCED v4.2
 * 
 * Orchestrates the binary stream and metadata lifecycle for technical assets.
 * Actions: Upload, Rename, Move, Copy, Purge, Share.
 */

export async function propagateMediaToRemote(formData: FormData, folderId: string | null = null) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const file = formData.get('file') as File;
    if (!file) throw new Error('Binary node missing from payload.');

    // 1. Resolve Active Storage Configuration
    const storageNode = await getActiveStorageNode();
    if (!storageNode) {
      throw new Error('Infrastructure Anomaly: No active remote storage node configured.');
    }

    // 2. Decrypt Node Secrets
    // const decryptedPassword = decryptSecret(storageNode.password);
    
    // 3. Simulated Remote Handshake for Prototype
    // In production, this utilizes SFTP/S3 binary stream logic
    const success = true; 
    if (!success) throw new Error('Remote handshake rejected.');

    // 4. Stabilize Metadata in Registry
    const timestamp = Date.now();
    const storagePath = `remote/${timestamp}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}`;
    const publicUrl = `${storageNode.baseUrl}/${storagePath}`;

    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: file.name,
      storagePath,
      url: publicUrl,
      mimeType: file.type,
      size: file.size,
      provider: storageNode.type,
      storageAccountId: storageNode.id,
      uploadedBy: uid,
      ownerId: uid,
      sharedWithUids: [],
      sharedWithRoles: [],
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
      metadata: { fileName: file.name, folderId }
    });

    return { success: true, id: docRef.id, url: publicUrl };
  } catch (error: any) {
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
