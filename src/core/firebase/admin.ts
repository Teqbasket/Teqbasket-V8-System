import 'server-only';
import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Optimized for secure credential stabilization and forensic initialization.
 */

function formatPrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  let formatted = key.trim();
  
  // Strip surrounding quotes which often occur in environment variable injection
  if (formatted.startsWith('"') && formatted.endsWith('"')) {
    formatted = formatted.substring(1, formatted.length - 1);
  }
  
  // Convert literal \n sequences to actual newlines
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

if (!admin.apps.length) {
  try {
    if (hasAdminCredentials) {
      console.log(`[ADMIN KERNEL] Initializing with explicit credentials for Project: ${projectId}`);
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`
      });
      console.log(`✅ APN Admin Kernel: Credentials Stabilized for project [${projectId}]`);
    } else {
      console.log('[ADMIN KERNEL] Initializing with Application Default Credentials (ADC)');
      // If we're not in a GCP environment with a valid service account, this may fail on first query.
      admin.initializeApp();
      console.log('✅ APN Admin Kernel: ADC Handshake Initialized');
    }
  } catch (error: any) {
    console.error('❌ APN Admin Kernel: Initialization Anomaly Detected', error.message);
  }
}

// Guard service exports to prevent module evaluation crashes and noisy gRPC auth errors
let dbInstance: any = null;
if (admin.apps.length) {
  try {
    // Only attempt service resolution if we have valid credentials or are in GCP
    // In local workstation without keys, we set this to null to trigger fast-fail in actions
    if (hasAdminCredentials || process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT) {
      dbInstance = admin.firestore();
      dbInstance.settings({ ignoreUndefinedProperties: true });
    }
  } catch (e: any) {
    console.error('❌ APN Admin Kernel: Firestore Service Resolution Failure', e.message);
  }
}

export const adminDb = dbInstance;
export const adminAuth = admin.apps.length ? admin.auth() : null as any;
export const adminStorage = admin.apps.length ? admin.storage() : null as any;
export const adminMessaging = admin.apps.length ? admin.messaging() : null as any;

export default admin;
