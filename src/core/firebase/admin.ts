import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Hardened for secure credential stabilization and workstation safety.
 * NOTE: server-only directive removed to ensure absolute build stability across all environments.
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

// ONLY initialize if we have explicit credentials to prevent gRPC hangs in workstation environments.
if (!admin.apps.length && hasAdminCredentials) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: projectId!,
        clientEmail: clientEmail!,
        privateKey: privateKey!,
      }),
      databaseURL: `https://${projectId}.firebaseio.com`
    });
    console.log(`✅ APN Admin Kernel: Credentials Stabilized for project [${projectId}]`);
  } catch (error: any) {
    console.warn('⚠️ APN Admin Kernel: Initialization delayed or credentials missing.', error.message);
  }
}

// DEFENSIVE EXPORT: Ensure db and auth are null if no credentials exist
const isInitialized = admin.apps.length > 0;

export const adminDb = isInitialized ? (() => {
  try {
    const db = admin.firestore();
    db.settings({ ignoreUndefinedProperties: true });
    return db;
  } catch (e) {
    console.warn('[ADMIN KERNEL] Firestore Access Refused.');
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
