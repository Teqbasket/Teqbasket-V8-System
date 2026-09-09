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

// Inhibit noisy auth warnings in workstation environments without valid credentials
const shouldInit = hasAdminCredentials || process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT || process.env.FIREBASE_CONFIG;

if (!admin.apps.length && shouldInit) {
  try {
    if (hasAdminCredentials) {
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
      admin.initializeApp();
      console.log('✅ APN Admin Kernel: ADC Handshake Initialized');
    }
  } catch (error: any) {
    console.error('❌ APN Admin Kernel: Initialization Anomaly Detected', error.message);
  }
}

let dbInstance: any = null;
if (admin.apps.length) {
  try {
    // Only attempt Firestore resolution if we have a verified initialization
    // This prevents "2 UNKNOWN" errors during server-side metadata generation in non-authenticated local nodes
    dbInstance = admin.firestore();
    dbInstance.settings({ ignoreUndefinedProperties: true });
  } catch (e: any) {
    console.warn('⚠️ APN Admin Kernel: Firestore Service Offline (Resolution Failure)');
  }
}

export const adminDb = dbInstance;
export const adminAuth = admin.apps.length ? admin.auth() : null as any;
export const adminStorage = admin.apps.length ? admin.storage() : null as any;
export const adminMessaging = admin.apps.length ? admin.messaging() : null as any;

export default admin;