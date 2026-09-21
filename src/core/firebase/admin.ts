import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Hardened for secure credential stabilization and workstation safety.
 * Recalibrated for Next.js 15 Server Components and Actions.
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
 * Ensures Admin SDK is stabilized exactly once.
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
      config.databaseURL = `https://${projectId}.firebaseio.com`;
    }

    const app = admin.initializeApp(config);
    
    // Apply settings exactly once after initialization
    try {
      admin.firestore().settings({ 
        ignoreUndefinedProperties: true 
      });
    } catch (e) {
      // Settings might already be applied in some HMR scenarios
    }
    
    console.log(`✅ APN Admin Kernel: Credentials Stabilized [${projectId || 'default'}]`);
    return app;
  } catch (error: any) {
    if (error.code === 'app/duplicate-app') {
      return admin.app();
    }
    console.error('❌ APN Admin Kernel: Critical Initialization failure.', error.message);
    throw error;
  }
}

// Immediate stabilization on module load
initializeAdminMesh();

/**
 * AUTHORITATIVE REGISTRY EXPORTS
 */
export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminStorage = admin.storage();

export default admin;
