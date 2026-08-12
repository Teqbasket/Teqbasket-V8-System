import 'server-only';
import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * 
 * Synchronizes privileged server-side SDK for secure operations.
 * Enforces server-only isolation to prevent credential leakage.
 */

/**
 * Robust formatter for the RSA Private Key node.
 * Handles escaped newlines, surrounding quotes, and ensures proper PEM headers/footers.
 */
function formatPrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  
  // 1. Remove any surrounding quotes that might have been added in the .env registry
  let formatted = key.trim();
  if (formatted.startsWith('"') && formatted.endsWith('"')) {
    formatted = formatted.substring(1, formatted.length - 1);
  }
  
  // 2. Handle literal escaped newlines that often occur in environment strings
  formatted = formatted.replace(/\\n/g, '\n');
  
  // 3. Ensure the key has the correct PEM envelope
  if (!formatted.includes('-----BEGIN PRIVATE KEY-----')) {
    formatted = `-----BEGIN PRIVATE KEY-----\n${formatted}\n-----END PRIVATE KEY-----\n`;
  }
  
  return formatted;
}

if (!admin.apps.length) {
  try {
    const privateKey = formatPrivateKey(env.FIREBASE_ADMIN_PRIVATE_KEY);
    const clientEmail = env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const projectId = env.FIREBASE_ADMIN_PROJECT_ID;

    if (projectId && clientEmail && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        // Ensure we explicitly target the default database for this project
        databaseURL: `https://${projectId}.firebaseio.com`
      });
      console.log(`✅ APN Admin Kernel: Credentials Stabilized for project [${projectId}]`);
    } else {
      // Fallback to ADC (Application Default Credentials)
      try {
        admin.initializeApp();
        console.log('✅ APN Admin Kernel: ADC Handshake Initialized');
      } catch (e) {
        console.warn('⚠️ APN Admin Kernel: Initialization Deferred (Credentials missing from registry)');
      }
    }
  } catch (error: any) {
    console.error('❌ APN Admin Kernel: Initialization Anomaly Detected', error.message);
  }
}

/**
 * Safely export services.
 * Guards ensure the application does not crash during module evaluation if initialization is pending.
 */
export const adminDb = admin.apps.length ? admin.firestore() : null as any;
export const adminAuth = admin.apps.length ? admin.auth() : null as any;
export const adminStorage = admin.apps.length ? admin.storage() : null as any;
export const adminMessaging = admin.apps.length ? admin.messaging() : null as any;

export default admin;
