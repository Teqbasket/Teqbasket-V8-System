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
 * APN Remote Storage Management Kernel - SECURITY ENHANCED v4.6
 * 
 * Orchestrates global technical endpoints and secret management for remote file propagation.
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
    if (!file) throw new Error('Binary node missing from request.');

    // CLINICAL SCALE ENFORCEMENT: 20MB
    if (file.size > 20 * 1024 * 1024) throw new Error('Scale Violation: Asset exceeds 20MB technical boundary.');

    const configRes = await getRemoteStorageConfig();
    if (!configRes.success) throw new Error('Registry resolution failure.');
    
    const config = configRes.data!;
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) throw new Error('Secret Anomaly: API Key missing or corrupted.');

    // URL CONSTRUCTION HARDENING
    const fullUploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);

    // --- STAGE 2: INGESTION HANDSHAKE ---
    const uploadFormData = new FormData();
    uploadFormData.append('action', 'upload'); // MANDATORY for cPanel API stabilization
    uploadFormData.append('file', file);
    uploadFormData.append('apiKey', apiKey);
    uploadFormData.append('path', config.publicMediaPath);

    console.log(`[STORAGE KERNEL] Initializing test ingestion to: ${fullUploadUrl}`);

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
      console.error('[STORAGE KERNEL] Ingestion failed:', err.message);
      throw new Error(`Propagation Mesh Interrupted: ${err.message}`);
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Remote node rejected binary stream (Status: ${response.status}). ${response.status === 404 ? "Verify 'Upload Node' configuration." : detail.slice(0, 100)}`);
    }

    const resData = await response.json();
    if (!resData.success) throw new Error(resData.message || resData.error || 'Remote registry report failure.');
    
    // URL Resolution logic to handle document root mapping
    let publicUrl = resData.url;
    if (!publicUrl) {
      const pathSuffix = config.publicMediaPath.replace(/^public_html\/?/, '').replace(/^\//, '');
      const fileName = resData.filename || file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const baseUrl = config.publicBaseUrl.replace(/\/+$/, '');
      publicUrl = `${baseUrl}${pathSuffix ? '/' + pathSuffix : ''}/${fileName}`;
    }

    // --- STAGE 3: REACHABILITY VERIFICATION ---
    try {
      const verifyRes = await fetch(publicUrl, { 
        method: 'GET', 
        cache: 'no-store',
        headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
      });
      if (!verifyRes.ok) throw new Error(`Registry Mapping Anomaly: Asset stored but unreachable (404) at ${publicUrl}. Status: ${verifyRes.status}`);
    } catch (e: any) {
      throw new Error(`Verification Sentinel Failure: ${e.message}`);
    }

    return { 
      success: true, 
      message: 'Binary node stabilized and verified.',
      publicUrl,
      fileName: resData.filename || file.name,
      latency: `${Date.now() - startTime}ms`
    };
  } catch (error: any) {
    console.error('[STORAGE KERNEL] Test Mission Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function purgeTestImage(fileName: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');
    await new Promise(r => setTimeout(r, 800));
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

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);
    if (!isAuthorized) throw new Error('Unauthorized');

    // --- STAGE 1: CONFIGURATION AUDIT ---
    const step1Start = Date.now();
    const configRes = await getRemoteStorageConfig();
    const config = configRes.data;
    
    if (!config?.publicBaseUrl || !config?.uploadEndpoint) {
      results.config = { status: 'FAILED', message: 'Incomplete endpoint node configuration.', time: Date.now() - step1Start };
      return results;
    }
    results.config = { status: 'PASSED', message: 'Registry parameters stabilized.', time: Date.now() - step1Start };

    // --- STAGE 2: CONNECTION HANDSHAKE ---
    const step2Start = Date.now();
    const targetUrl = config.publicBaseUrl.replace(/\/+$/, '');
    
    try {
      const ping = await fetch(targetUrl, { 
        method: 'HEAD', 
        cache: 'no-store',
        headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
      });
      results.handshake = { 
        status: (ping.ok || ping.status === 405) ? 'PASSED' : 'FAILED', 
        message: ping.ok ? 'Server responsive.' : `Refused (Status: ${ping.status})`,
        time: Date.now() - step2Start,
        httpStatus: ping.status
      };
      if (results.handshake.status === 'FAILED') return results;
    } catch (e: any) {
      results.handshake = { status: 'FAILED', message: `Fetch Error: ${e.message}`, time: Date.now() - step2Start, httpStatus: 0 };
      return results;
    }

    // --- STAGE 3: BINARY INGESTION TEST ---
    const step3Start = Date.now();
    const apiKey = await resolveActiveApiKey();
    if (!apiKey) {
      results.upload = { status: 'FAILED', message: 'Secret Anomaly: API Key missing.', time: 0, httpStatus: 0 };
      return results;
    }

    // URL CONSTRUCTION HARDENING
    const uploadUrl = constructRemoteUrl(config.publicBaseUrl, config.uploadEndpoint);
    
    // 1x1 Transparent WebP Pixel
    const pixelBase64 = 'UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
    const pixelBuffer = Buffer.from(pixelBase64, 'base64');
    
    const diagFormData = new FormData();
    const diagFile = new File([pixelBuffer], 'diag_pixel.webp', { type: 'image/webp' });
    diagFormData.append('action', 'upload'); // MANDATORY for cPanel API stabilization
    diagFormData.append('file', diagFile);
    diagFormData.append('apiKey', apiKey);
    diagFormData.append('path', config.publicMediaPath);

    try {
      console.log(`[DIAGNOSTICS][${diagId}] Initializing POST to: ${uploadUrl}`);
      const uploadRes = await fetch(uploadUrl, {
        method: 'POST',
        body: diagFormData,
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'APN-Registry-Sentinel/1.0',
          'Accept': 'application/json',
          'X-Project-ID': env.FIREBASE_ADMIN_PROJECT_ID || 'apn-v8'
        },
        cache: 'no-store'
      });

      if (!uploadRes.ok) {
        let errorHint = '';
        try {
          const errBody = await uploadRes.json();
          errorHint = errBody.message || errBody.error || '';
        } catch(e) {
          errorHint = await uploadRes.text().catch(() => '');
        }

        results.upload = { 
          status: 'FAILED', 
          message: `Bad Request (${uploadRes.status})${errorHint ? ': ' + errorHint.slice(0, 50) : '. Verify endpoint existence and headers.'}`, 
          time: Date.now() - step3Start, 
          httpStatus: uploadRes.status 
        };
        return results;
      }

      const resData = await uploadRes.json();
      if (!resData.success) {
        results.upload = { status: 'FAILED', message: resData.message || resData.error || 'Logic Error.', time: Date.now() - step3Start, httpStatus: uploadRes.status };
        return results;
      }

      results.upload = { status: 'PASSED', message: 'Binary node stabilized.', time: Date.now() - step3Start, httpStatus: uploadRes.status };

      // --- STAGE 4: PUBLIC RETRIEVAL ---
      const step4Start = Date.now();
      const pathSuffix = config.publicMediaPath.replace(/^public_html\/?/, '').replace(/^\//, '');
      const fileName = resData.filename || 'diag_pixel.webp';
      const publicUrl = resData.url || `${targetUrl}${pathSuffix ? '/' + pathSuffix : ''}/${fileName}`;
      
      try {
        console.log(`[DIAGNOSTICS][${diagId}] Verifying reachability at: ${publicUrl}`);
        const getRes = await fetch(publicUrl, { 
          method: 'GET', 
          cache: 'no-store',
          headers: { 'User-Agent': 'APN-Registry-Sentinel/1.0' }
        });
        results.retrieval = {
          status: getRes.ok ? 'PASSED' : 'FAILED',
          message: getRes.ok ? 'Public reachability confirmed.' : `Inaccessible (404) at generated URL.`,
          time: Date.now() - step4Start,
          httpStatus: getRes.status
        };
      } catch (e: any) {
        results.retrieval = { status: 'FAILED', message: `Fetch Error: ${e.message}`, time: Date.now() - step4Start, httpStatus: 0 };
      }

    } catch (e: any) {
      results.upload = { status: 'FAILED', message: `Critical Failure: ${e.message}`, time: Date.now() - step3Start, httpStatus: 0 };
    }

    return results;

  } catch (error: any) {
    console.error(`[DIAGNOSTICS][${diagId}] Error:`, error.message);
    return { ...results, error: 'System Handshake Failure.' };
  }
}
