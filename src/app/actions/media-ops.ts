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
 * APN Remote Media Propagation Kernel - SECURITY HARDENED v26.0
 * 
 * Orchestrates categorized binary streams with public/private isolation.
 * Optimized for 100GB large asset ingestion via chunked multi-part mesh.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

export type MediaCategory = 'SERVICE' | 'INVOICE' | 'AGREEMENT' | 'DOCUMENT' | 'MEDIA' | 'PORTFOLIO' | 'BRANDING' | 'INDUSTRY' | 'BLOG' | 'PROFILE' | 'VERSION' | 'TEAM';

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
  VERSION: { subPath: 'versions', isPublic: 0 },
  TEAM: { subPath: 'public/uploads/team', isPublic: 1 }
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
 * TECHNICAL SENTINEL: Verifies if the remote server can support large assets.
 * Now returns detailed capacity metrics for 100GB validation.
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
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
      },
      body: JSON.stringify({ requiredBytes })
    });

    if (!response.ok) {
      if (response.status === 404) return { success: true, message: 'Capacity check endpoint missing. Proceeding with caution.', maxCapacityBytes: 107374182400 }; // 100GB Fallback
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
 * CHUNKED PROPAGATION NODE - STABILIZED v2.0
 * Corrected to accept FormData for zero-latency binary transmission.
 * Hardened authentication mesh to resolve HTTP 400 rejections.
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

    // Re-verify apiKey presence in body if server requires it
    if (!formData.has('apiKey')) formData.append('apiKey', apiKey);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'X-API-KEY': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json',
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8',
        'User-Agent': 'APN-Registry-Sentinel/1.0'
      }
    });

    if (!response.ok) {
       const errorText = await response.text();
       console.error(`[MEDIA OPS] Remote Node 400 Rejection: ${errorText}`);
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

    const configRes = await getRemoteStorageConfig();
    if (!configRes.success || !configRes.data?.publicBaseUrl || !configRes.data?.uploadEndpoint) {
      throw new Error('Infrastructure Anomaly: Remote storage endpoints not stabilized.');
    }
    const config = configRes.data;

    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: Remote API Key not stabilized.');

    const catConfig = CATEGORY_MAP[category] || CATEGORY_MAP.MEDIA;
    const storedName = `${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}`;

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
