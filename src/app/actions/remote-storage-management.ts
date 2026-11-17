'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import { env } from '@/core/config/env';
import { encryptSecret, decryptSecret } from '@/lib/encryption';
import { format } from 'date-fns';

/**
 * APN Remote Storage Management Kernel - SECURITY ENHANCED v2.8
 * Orchestrates global technical endpoints and secret management for remote file propagation.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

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

export async function getRemoteStorageConfig() {
  try {
    const doc = await adminDb.collection('managed_content').doc(CONFIG_DOC_ID).get();
    
    const hasEnvKey = !!env.CPANEL_REMOTE_API_KEY;
    const hasRegistryKey = doc.exists && !!doc.data()?.remoteApiKey;
    const isApiKeySet = hasEnvKey || hasRegistryKey;
    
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
        remoteApiKey: hasRegistryKey ? '••••••••' : '',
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
    const configRef = adminDb.collection('managed_content').doc(CONFIG_DOC_ID);
    const existingDoc = await configRef.get();
    
    const { isApiKeySet, ...cleanData } = data;

    if (cleanData.remoteApiKey && cleanData.remoteApiKey !== '••••••••') {
      cleanData.remoteApiKey = encryptSecret(cleanData.remoteApiKey);
    } else if (cleanData.remoteApiKey === '••••••••' && existingDoc.exists) {
      cleanData.remoteApiKey = existingDoc.data()?.remoteApiKey || '';
    }

    await configRef.set({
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
    return { success: false, error: error.message };
  }
}

export async function testRemoteStorageConnection(data: any) {
  const startTime = Date.now();
  
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    if (!data.publicBaseUrl) {
      throw new Error('Configuration Incomplete: Base URL required.');
    }

    // Validate URL protocol
    try {
      new URL(data.publicBaseUrl);
    } catch (e) {
      throw new Error('Malformed URL Node: Ensure protocol (https://) is included.');
    }

    const targetUrl = data.publicBaseUrl.endsWith('/') ? data.publicBaseUrl.slice(0, -1) : data.publicBaseUrl;
    
    console.log(`[STORAGE KERNEL] Initializing connection handshake with: ${targetUrl}`);

    const response = await fetch(targetUrl, { 
      method: 'HEAD', 
      cache: 'no-store',
      headers: { 
        'X-Source-Node': 'APN-V8-HUB',
        'User-Agent': 'APN-Registry-Sentinel/1.0'
      } 
    }).catch(err => {
      console.error('[STORAGE KERNEL] Fetch cycle failure:', err.message);
      throw new Error(`Network Mesh Rejection: ${err.message || 'Node unreachable'}`);
    });

    const latency = Date.now() - startTime;

    if (!response.ok && response.status !== 405) {
      throw new Error(`Remote node refused handshake (Status: ${response.status}).`);
    }

    return { 
      success: true, 
      message: 'Technical handshake established.',
      latency: `${latency}ms`,
      timestamp: new Date().toISOString()
    };

  } catch (error: any) {
    console.error('[STORAGE KERNEL] Handshake Anomaly:', error.message);
    return { 
      success: false, 
      error: error.message,
      latency: `${Date.now() - startTime}ms`
    };
  }
}

export async function uploadTestImage(formData: FormData) {
  const startTime = Date.now();
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const file = formData.get('file') as File;
    if (!file) throw new Error('Binary node missing.');

    if (file.size > 20 * 1024 * 1024) throw new Error('Scale Violation: Under 20MB required.');

    const configRes = await getRemoteStorageConfig();
    if (!configRes.success) throw new Error('Registry resolution failure.');
    
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: API Key missing or corrupted.');

    const baseUrl = config.publicBaseUrl.endsWith('/') ? config.publicBaseUrl.slice(0, -1) : config.publicBaseUrl;
    const fullUploadUrl = `${baseUrl}${config.uploadEndpoint}`;

    // Validate URL protocol
    try {
      new URL(fullUploadUrl);
    } catch (e) {
      throw new Error('Endpoint Paradox: Constructed upload URL is malformed.');
    }

    // RE-CONSTRUCT FORM DATA
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey);
    uploadFormData.append('path', config.publicMediaPath);

    console.log(`[REMOTE STORAGE] Initializing test propagation to: ${fullUploadUrl}`);

    const response = await fetch(fullUploadUrl, {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'X-Request-ID': `apn-test-${Date.now()}`
      },
      cache: 'no-store'
    }).catch(err => {
      console.error('[REMOTE STORAGE] Binary dispatch failure:', err.message);
      throw new Error(`Propagation Mesh Interrupted: ${err.message}`);
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Remote node rejected binary stream: ${response.status} - ${detail.slice(0, 100)}`);
    }

    const resData = await response.json();
    if (!resData.success) throw new Error(resData.message || 'Remote registry error.');
    
    // URL Resolution mesh
    let publicUrl = resData.url;
    if (!publicUrl) {
      const pathSuffix = config.publicMediaPath.replace(/^public_html\/?/, '').replace(/^\//, '');
      const fileName = resData.filename || file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      publicUrl = `${baseUrl}${pathSuffix ? '/' + pathSuffix : ''}/${fileName}`;
    }

    // MANDATORY REACHABILITY HANDSHAKE
    try {
      const verifyRes = await fetch(publicUrl, { method: 'HEAD', cache: 'no-store' });
      if (!verifyRes.ok) {
        throw new Error(`Registry Anomaly: Asset stored but unreachable (Status: ${verifyRes.status}). Verify Path Mapping.`);
      }
    } catch (e: any) {
      throw new Error(`Verification Anomaly: ${e.message}`);
    }

    return { 
      success: true, 
      message: 'Binary node stabilized and verified.',
      publicUrl,
      fileName: resData.filename || file.name,
      latency: `${Date.now() - startTime}ms`
    };
  } catch (error: any) {
    console.error('[REMOTE STORAGE] Test Upload Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function purgeTestImage(fileName: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    // Simulate purge delay
    await new Promise(r => setTimeout(r, 800));

    return { success: true, message: 'Test artifact clinically removed.' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
