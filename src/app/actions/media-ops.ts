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
 * APN Remote Media Propagation Kernel - SECURITY HARDENED v22.0
 * 
 * Orchestrates categorized binary streams with public/private isolation.
 * Features: Granular Identity-based permissions (View/Download) and clinical auditing.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

export type MediaCategory = 'SERVICE' | 'INVOICE' | 'AGREEMENT' | 'DOCUMENT' | 'MEDIA' | 'PORTFOLIO' | 'BRANDING' | 'INDUSTRY' | 'BLOG' | 'PROFILE' | 'VERSION';

interface CategoryConfig {
  subPath: string;
  isPublic: number;
}

const CATEGORY_MAP: Record<MediaCategory, CategoryConfig> = {
  BRANDING: { subPath: 'public/uploads/branding', isPublic: 1 },
  PROFILE: { subPath: 'public/uploads/profiles', isPublic: 1 },
  SERVICE: { subPath: 'public/uploads/service-images', isPublic: 1 },
  PORTFOLIO: { subPath: 'public/uploads/portfolio', isPublic: 1 },
  INDUSTRY: { subPath: 'public/uploads/industries', isPublic: 1 },
  BLOG: { subPath: 'public/uploads/blog', isPublic: 1 },
  INVOICE: { subPath: 'invoices', isPublic: 0 },
  AGREEMENT: { subPath: 'agreements', isPublic: 0 },
  DOCUMENT: { subPath: 'documents', isPublic: 0 },
  MEDIA: { subPath: 'media', isPublic: 0 },
  VERSION: { subPath: 'versions', isPublic: 0 }
};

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

/**
 * AUTHORITATIVE ACCESS VERIFIER
 * Verifies if a user has specific rights to a private media node.
 */
export async function verifyAndResolveAssetNode(assetId: string, requiredRight: 'view' | 'download' = 'view') {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const assetRef = adminDb.collection('media').doc(assetId);
    const assetDoc = await assetRef.get();
    if (!assetDoc.exists) throw new Error('Node not resolved.');
    
    const asset = assetDoc.data() as MediaAsset;

    // 1. PUBLIC BYPASS
    if (asset.isPublic) return { success: true, url: asset.url };

    // 2. MASTER AUTHORITY MESH
    const userDoc = await adminDb.collection('users').doc(uid).get();
    const roles = userDoc.data()?.roles || [];
    const isMaster = roles.some((r: string) => ['OWNER', 'SUPER_ADMIN', 'ADMIN'].includes(r));
    
    if (isMaster || asset.ownerId === uid) {
      await logAuditEvent({
        actorUid: uid,
        actorEmail: userDoc.data()?.email || 'unknown',
        action: requiredRight === 'view' ? 'SECURE_MEDIA_VIEW' : 'SECURE_MEDIA_DOWNLOAD',
        resource: 'media',
        resourceId: assetId,
        status: 'success'
      });
      return { success: true, url: asset.url };
    }

    // 3. GRANULAR PERMISSION MESH
    const permissions = asset.authorizedPermissions?.[uid];
    if (permissions && permissions[requiredRight]) {
       await logAuditEvent({
        actorUid: uid,
        actorEmail: userDoc.data()?.email || 'unknown',
        action: requiredRight === 'view' ? 'SECURE_MEDIA_VIEW' : 'SECURE_MEDIA_DOWNLOAD',
        resource: 'media',
        resourceId: assetId,
        status: 'success'
      });
      return { success: true, url: asset.url };
    }

    throw new Error('Access Denied: Zero-Trust Enforcement Active.');
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function propagateMediaToRemote(
  formData: FormData, 
  category: MediaCategory = 'MEDIA',
  folderId: string | null = null,
  initialPermissions?: Record<string, MediaPermission>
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

    // 4. URL Resolution Mesh - TRUST THE REMOTE REGISTRY RESPONSE
    let finalUrl = '';
    let storagePath = '';
    
    const candidates = [
      { val: resData.url, type: 'URL' },
      { val: resData.path, type: 'PATH' },
      { val: resData.filepath, type: 'PATH' },
      { val: resData.filename, type: 'PATH' },
      { val: resData.stored_name, type: 'PATH' }
    ];

    for (const entry of candidates) {
      const node = entry.val;
      if (typeof node === 'string' && node) {
        if (node.startsWith('http')) {
          finalUrl = node;
          storagePath = node;
          break;
        }
        if (node.includes('/') || node.includes('\\')) {
          storagePath = node;
          finalUrl = constructRemoteUrl(config.publicBaseUrl, node);
          break;
        }
      }
    }

    if (!finalUrl) {
       const fileName = resData.filename || resData.stored_name || storedName;
       if (fileName) {
          storagePath = `${catConfig.subPath}/${fileName}`;
          finalUrl = constructRemoteUrl(config.publicBaseUrl, storagePath);
       }
    }

    if (!finalUrl) {
      throw new Error('Infrastructure Anomaly: Response missing valid destination path.');
    }

    // 5. Stabilize Metadata in Registry
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);

    const docRef = await adminDb.collection('media').add({
      displayId,
      fileName: file.name,
      storedName: resData.filename || resData.stored_name || storedName,
      storagePath,
      url: finalUrl,
      mimeType: file.type,
      size: file.size,
      category,
      isPublic: !!catConfig.isPublic,
      provider: config.provider || 'cPanel',
      uploadedBy: uid,
      ownerId: uid,
      folderId,
      authorizedPermissions: initialPermissions || {},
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
      metadata: { fileName: file.name, category, isPublic: !!catConfig.isPublic, initialPermissions }
    });

    return { success: true, id: docRef.id, url: finalUrl };
  } catch (error: any) {
    console.error('[MEDIA OPS] Propagation Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function stabilizeFolder(name: string, parentId: string | null = null) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);
    const docRef = await adminDb.collection('folders').add({ displayId, name, parentId, ownerId: uid, createdAt: timestamp, updatedAt: timestamp, isDeleted: false, sharedWithUids: [], sharedWithRoles: [] });
    return { success: true, id: docRef.id };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function moveAssetNode(id: string, targetFolderId: string | null, type: 'FILE' | 'FOLDER') {
  try {
    const coll = type === 'FILE' ? 'media' : 'folders';
    await adminDb.collection(coll).doc(id).update({ [type === 'FILE' ? 'folderId' : 'parentId']: targetFolderId, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function purgeFolder(id: string) {
  try {
    await adminDb.collection('folders').doc(id).update({ isDeleted: true, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function purgeFileNode(id: string) {
  try {
    await adminDb.collection('media').doc(id).update({ isDeleted: true, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function shareAssetNode(id: string, type: 'FILE' | 'FOLDER', config: { uid?: string; role?: string; permissions?: MediaPermission }) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const coll = type === 'FILE' ? 'media' : 'folders';
    const ref = adminDb.collection(coll).doc(id);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    if (type === 'FILE' && config.uid) {
       await ref.update({
          [`authorizedPermissions.${config.uid}`]: config.permissions || { view: true, download: false },
          updatedAt: timestamp
       });
    } else {
       const updateData: any = { updatedAt: timestamp };
       if (config.uid) updateData.sharedWithUids = admin.firestore.FieldValue.arrayUnion(config.uid);
       if (config.role) updateData.sharedWithRoles = admin.firestore.FieldValue.arrayUnion(config.role);
       await ref.update(updateData);
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: 'MEDIA_ACCESS_CHANGE',
      resource: coll,
      resourceId: id,
      status: 'success',
      metadata: { config }
    });

    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function renameAssetNode(id: string, name: string, type: 'FILE' | 'FOLDER') {
  try {
    const coll = type === 'FILE' ? 'media' : 'folders';
    const field = type === 'FILE' ? 'fileName' : 'name';
    await adminDb.collection(coll).doc(id).update({ [field]: name, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function duplicateAssetNode(id: string) {
  try {
    const source = await adminDb.collection('media').doc(id).get();
    if (!source.exists) throw new Error('Source not found');
    const data = source.data()!;
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial);
    const docRef = await adminDb.collection('media').add({ ...data, displayId, fileName: `Copy of ${data.fileName}`, createdAt: admin.firestore.Timestamp.now(), updatedAt: admin.firestore.Timestamp.now() });
    return { success: true, id: docRef.id };
  } catch (e: any) { return { success: false, error: e.message }; }
}

export async function revokeAssetAccess(id: string, type: 'FILE' | 'FOLDER', config: { uid?: string; role?: string }) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const coll = type === 'FILE' ? 'media' : 'folders';
    const ref = adminDb.collection(coll).doc(id);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    if (type === 'FILE' && config.uid) {
       await ref.update({
          [`authorizedPermissions.${config.uid}`]: admin.firestore.FieldValue.delete(),
          updatedAt: timestamp
       });
    } else {
       const updateData: any = { updatedAt: timestamp };
       if (config.uid) updateData.sharedWithUids = admin.firestore.FieldValue.arrayRemove(config.uid);
       if (config.role) updateData.sharedWithRoles = admin.firestore.FieldValue.arrayRemove(config.role);
       await ref.update(updateData);
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'media-admin',
      action: 'MEDIA_ACCESS_REVOKE',
      resource: coll,
      resourceId: id,
      status: 'success',
      metadata: { config }
    });

    return { success: true };
  } catch (e: any) { return { success: false, error: e.message }; }
}
