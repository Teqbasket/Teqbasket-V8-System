import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Hardened for secure credential stabilization and workstation safety.
 * Enforces single-pass initialization to prevent settings collisions.
 */

function formatPrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  let formatted = key.trim();
  
  if (formatted.startsWith('"') && formatted.endsWith('"')) {
    formatted = formatted.substring(1, formatted.length - 1);
  }
  
  formatted = formatted.replace(/\\n/g, '\n');
  
  if (!formatted.includes('-----BEGIN PRIVATE KEY-----')) {
    formatted = `-----BEGIN PRIVATE KEY-----\n${formatted}\n-----END PRIVATE KEY-----\n`;
  }
  return formatted;
}

const privateKey = formatPrivateKey(env.FIREBASE_ADMIN_PRIVATE_KEY);
const clientEmail = env.FIREBASE_ADMIN_CLIENT_EMAIL;
const projectId = env.FIREBASE_ADMIN_PROJECT_ID || env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const hasAdminCredentials = !!(projectId && clientEmail && privateKey);

/**
 * TECHNICAL HANDSHAKE ORCHESTRATOR
 * Ensures Admin SDK is stabilized exactly once per process.
 */
function initializeAdminMesh() {
  if (admin.apps.length > 0) return admin.app();

  try {
    const config: admin.AppOptions = {
      projectId: projectId || undefined,
    };

    if (hasAdminCredentials) {
      config.credential = admin.credential.cert({
        projectId: projectId!,
        clientEmail: clientEmail!,
        privateKey: privateKey!,
      });
    }

    const app = admin.initializeApp(config);
    
    // Apply settings exactly once after initialization
    const db = admin.firestore();
    db.settings({ 
      ignoreUndefinedProperties: true 
    });
    
    console.log(`✅ APN Admin Kernel: Credentials Stabilized [${projectId || 'default'}]`);
    return app;
  } catch (error: any) {
    if (error.code === 'app/duplicate-app') {
      return admin.app();
    }
    console.error('❌ APN Admin Kernel: Critical Initialization failure.', error.message);
    // Do not throw here to allow partial system availability if only Admin SDK fails
    return null;
  }
}

// Immediate stabilization on module load
initializeAdminMesh();

/**
 * AUTHORITATIVE REGISTRY EXPORTS
 */
export const adminDb = admin.apps.length > 0 ? admin.firestore() : null as unknown as admin.firestore.Firestore;
export const adminAuth = admin.apps.length > 0 ? admin.auth() : null as unknown as admin.auth.Auth;
export const adminStorage = admin.apps.length > 0 ? admin.storage() : null as unknown as admin.storage.Storage;

export default admin;
