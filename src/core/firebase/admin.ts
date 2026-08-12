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
 * Handles escaped newlines and ensures proper PEM headers/footers.
 */
function formatPrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  
  // Handle literal escaped newlines that often occur in environment strings
  let formatted = key.replace(/\\n/g, '\n');
  
  // Ensure the key has the correct PEM envelope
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
      });
      console.log('✅ APN Admin Kernel: Explicit Credentials Stabilized');
    } else {
      // Fallback to ADC (Application Default Credentials)
      // Required for Cloud Run, App Hosting, and local ADC-configured machines.
      try {
        admin.initializeApp();
        console.log('✅ APN Admin Kernel: ADC Handshake Initialized');
      } catch (e) {
        console.warn('⚠️ APN Admin Kernel: Initialization Deferred (Missing Credentials)');
      }
    }
  } catch (error: any) {
    console.warn('⚠️ APN Admin Kernel: Initialization Anomaly Detected', error.message);
  }
}

/**
 * Safely export services.
 * We guard the exports to prevent module-level crashes if the app isn't initialized.
 */
export const adminDb = admin.apps.length ? admin.firestore() : null as any;
export const adminAuth = admin.apps.length ? admin.auth() : null as any;
export const adminStorage = admin.apps.length ? admin.storage() : null as any;
export const adminMessaging = admin.apps.length ? admin.messaging() : null as any;

export default admin;
