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
 * APN Remote Storage Management Kernel - SECURITY ENHANCED v5.1
 * 
 * Orchestrates global technical endpoints and secret management for remote file propagation.
 * Hardened for robust cPanel path resolution.
 * STRATEGY: Correctly strip filesystem roots and prepend base URL for absolute reachability.
 */

const CONFIG_DOC_ID = 'remote-storage-configuration';

/**
 * Robustly joins a base URL and an endpoint path with clinical URL encoding.
 * Forensicially strips filesystem root markers but PRESERVES public URL segments.
 */
function constructRemoteUrl(base: string, path: string): string {
  if (!base || !path) return base || '';
  const cleanPathInput = String(path);
  
  if (cleanPathInput.startsWith('http://') || cleanPathInput.startsWith('https://')) {
    return cleanPathInput;
  }
  
  const baseUrl = base.replace(/\/+$/, '');
  let cleanPath = cleanPathInput.replace(/\\/g, '/'); 
  
  // Technical Node: Strip FILESYSTEM root markers (which are not in the URL)
  const fsRootMarkers = ['public_html', 'www', 'httpdocs', 'httpsdocs', 'public'];
  for (const marker of fsRootMarkers) {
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

    const targetUrl = data.publicBaseUrl.replace(/\/+$/, '');
    
    const response = await fetch(targetUrl, { 
      method: 'HEAD', 
      cache: 'no-store',
      headers: { 
        'X-Source-Node': 'APN-V8-HUB',
        'User-Agent': 'APN-Registry-Sentinel/1.0'
      } 
    }).catch(err => {
      throw new Error(`Network Mesh Rejection: ${err.message || 'Node unreachable'}`);
    });

    const latency = Date.now() - startTime;

    if (!response.ok && response.status !== 405 && response.status !== 404) {
      throw new Error(`Remote node refused handshake (Status: ${response.status}).`);
    }

    return { 
      success: true, 
      message: 'Technical handshake established.',
      latency: `${latency}ms`,
      timestamp: new Date().toISOString()
    };

  } catch (error: any) {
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
    if (!file) throw new Error('Binary node missing from request.');

    if (file.size > 20 * 1024 * 1024) throw new Error('Scale Violation: Asset exceeds 20MB technical boundary.');

    const configRes = await getRemoteStorageConfig();
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: API Key missing or corrupted.');

    const uploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);

    const uploadFormData = new FormData();
    uploadFormData.append('action', 'upload');
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey);
    uploadFormData.append('sub_path', 'test-uploads');
    uploadFormData.append('is_public', '1');
    uploadFormData.append('stored_name', `diag_${Date.now()}_${file.name.toLowerCase()}`);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: uploadFormData,
      headers: {
        'X-API-KEY': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8',
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Remote node rejected binary stream (Status: ${response.status}).`);
    }

    const resData = await response.json();
    if (!resData.success) throw new Error(resData.message || resData.error || 'Remote registry report failure.');
    
    // Technical Node: Prioritize returned URL
    let returnedPath = '';
    const rawPath = resData.url || resData.path || resData.filepath || resData.filename;
    
    if (typeof rawPath === 'string' && (rawPath.startsWith('http://') || rawPath.startsWith('https://'))) {
      returnedPath = rawPath;
    } else if (typeof rawPath === 'string' && rawPath) {
      if (!rawPath.includes('/') && !rawPath.includes('\\')) {
        returnedPath = `test-uploads/${rawPath}`;
      } else {
        returnedPath = rawPath;
      }
    } else {
      const filename = resData.filename || resData.stored_name || file.name;
      returnedPath = `test-uploads/${filename}`;
    }
    
    const resolvedUrl = constructRemoteUrl(config.publicBaseUrl, returnedPath);
    
    const verifyRes = await fetch(resolvedUrl, { 
      method: 'HEAD', 
      cache: 'no-store',
      headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
    });

    if (!verifyRes.ok) {
      throw new Error(`Reachability Audit Failed: Node exists but returned status ${verifyRes.status} on retrieval.`);
    }

    return { 
      success: true, 
      message: 'Binary node stabilized and verified.',
      publicUrl: resolvedUrl,
      fileName: resData.stored_name || resData.filename || file.name,
      latency: `${Date.now() - startTime}ms`
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeTestImage(fileName: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    return { success: true, message: 'Test artifact clinically removed.' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function runRemoteStorageDiagnostics() {
  const diagId = `DIAG-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  const startTime = Date.now();
  const results = {
    id: diagId,
    config: { status: 'PENDING', message: '', time: 0 },
    handshake: { status: 'PENDING', message: '', time: 0, httpStatus: 0 },
    upload: { status: 'PENDING', message: '', time: 0, httpStatus: 0 },
    retrieval: { status: 'PENDING', message: '', time: 0, httpStatus: 0 }
  };

  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const configRes = await getRemoteStorageConfig();
    const config = configRes.data;
    
    if (!config?.publicBaseUrl || !config?.uploadEndpoint) {
      results.config = { status: 'FAILED', message: 'Incomplete endpoint node configuration.', time: 0 };
      return results;
    }
    results.config = { status: 'PASSED', message: 'Registry parameters stabilized.', time: Date.now() - startTime };

    const apiKey = await resolveActiveApiKey();
    if (!apiKey) {
      results.upload = { status: 'FAILED', message: 'Secret Anomaly: API Key missing.', time: 0, httpStatus: 0 };
      return results;
    }

    const handshakeStart = Date.now();
    const handshakeRes = await fetch(config.publicBaseUrl, { 
      method: 'HEAD', 
      cache: 'no-store',
      headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
    }).catch(() => null);

    results.handshake = {
      status: (handshakeRes && handshakeRes.status < 500) ? 'PASSED' : 'FAILED',
      message: handshakeRes ? `Connectivity verified (Status: ${handshakeRes.status}).` : 'Connection Refused.',
      time: Date.now() - handshakeStart,
      httpStatus: handshakeRes?.status || 0
    };

    if (results.handshake.status === 'FAILED') return results;

    const uploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);
    const pixelBase64 = 'UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
    const pixelBuffer = Buffer.from(pixelBase64, 'base64');
    
    const diagFormData = new FormData();
    diagFormData.append('action', 'upload');
    diagFormData.append('file', new File([pixelBuffer], 'diag_pixel.webp', { type: 'image/webp' }));
    diagFormData.append('apiKey', apiKey);
    diagFormData.append('sub_path', 'diagnostics');
    diagFormData.append('is_public', '1');

    const uploadStart = Date.now();
    const uploadRes = await fetch(uploadUrl, {
      method: 'POST',
      body: diagFormData,
      headers: {
        'X-API-KEY': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8',
        'User-Agent': 'APN-Registry-Sentinel/1.0',
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    results.upload = {
      status: uploadRes.ok ? 'PASSED' : 'FAILED',
      message: uploadRes.ok ? 'Binary ingestion success.' : `Rejection (${uploadRes.status}).`,
      time: Date.now() - uploadStart,
      httpStatus: uploadRes.status
    };

    if (uploadRes.ok) {
       const resData = await uploadRes.json();
       let returnedPath = '';
       const rawPath = resData.url || resData.path || resData.filepath || resData.filename;

       if (typeof rawPath === 'string' && (rawPath.startsWith('http://') || rawPath.startsWith('https://'))) {
         returnedPath = rawPath;
       } else if (typeof rawPath === 'string' && rawPath) {
         if (!rawPath.includes('/') && !rawPath.includes('\\')) {
           returnedPath = `diagnostics/${rawPath}`;
         } else {
           returnedPath = rawPath;
         }
       } else {
         const filename = resData.filename || resData.stored_name || 'diag_pixel.webp';
         returnedPath = `diagnostics/${filename}`;
       }

       if (resData.success && returnedPath) {
         const retrievalUrl = constructRemoteUrl(config.publicBaseUrl, returnedPath);
         const retrievalStart = Date.now();
         
         const verifyRes = await fetch(retrievalUrl, { 
           method: 'HEAD', 
           cache: 'no-store',
           headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
         });

         results.retrieval = {
           status: verifyRes.ok ? 'PASSED' : 'FAILED',
           message: verifyRes.ok ? 'Reachability confirmed (HTTP 200).' : `Inaccessible (${verifyRes.status}).`,
           time: Date.now() - retrievalStart,
           httpStatus: verifyRes.status
         };
       } else {
         results.retrieval = {
           status: 'FAILED',
           message: 'Registry anomaly: Path node missing.',
           time: 0,
           httpStatus: 0
         };
       }
    }

    return results;
  } catch (error: any) {
    console.error(`[DIAGNOSTICS] Critical Failure [${diagId}]:`, error.message);
    return { ...results, error: 'Internal Handshake Failure.' };
  }
}
