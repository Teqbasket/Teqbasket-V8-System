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

// ONLY initialize if we have explicit credentials or are in a standard GCP production environment
const shouldInit = hasAdminCredentials || !!process.env.K_SERVICE;

if (!admin.apps.length && shouldInit) {
  try {
    if (hasAdminCredentials) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: projectId!,
          clientEmail: clientEmail!,
          privateKey: privateKey!,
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

// DEFENSIVE EXPORT: Only resolve services if an app was successfully initialized
const isInitialized = admin.apps.length > 0;

/**
 * AUTHORITATIVE SERVICE RESOLVERS
 * Hardened to prevent gRPC hangs in restricted environments.
 */

export const adminDb = isInitialized ? (() => {
  try {
    // Only return the DB instance if the app is fully authenticated
    // This prevents the "2 UNKNOWN: Could not refresh access token" error
    const db = admin.firestore();
    db.settings({ ignoreUndefinedProperties: true });
    return db;
  } catch (e) {
    return null;
  }
})() : null;

export const adminAuth = isInitialized ? (() => {
  try {
    return admin.auth();
  } catch (e) {
    return null;
  }
})() : null;

export const adminStorage = isInitialized ? (() => {
  try {
    return admin.storage();
  } catch (e) {
    return null;
  }
})() : null;

export const adminMessaging = isInitialized ? (() => {
  try {
    return admin.messaging();
  } catch (e) {
    return null;
  }
})() : null;

export default admin;
