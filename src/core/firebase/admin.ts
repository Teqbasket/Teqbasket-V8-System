
import 'server-only';
import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * 
 * Synchronizes privileged server-side SDK for secure operations.
 * Enforces server-only isolation to prevent credential leakage.
 */

function formatPrivateKey(key: string) {
  return key.replace(/\\n/g, '\n');
}

if (!admin.apps.length) {
  try {
    if (
      env.FIREBASE_ADMIN_PROJECT_ID && 
      env.FIREBASE_ADMIN_CLIENT_EMAIL && 
      env.FIREBASE_ADMIN_PRIVATE_KEY
    ) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: formatPrivateKey(env.FIREBASE_ADMIN_PRIVATE_KEY),
        }),
      });
      console.log('✅ APN Firebase Admin SDK Initialized');
    } else {
      console.warn('⚠️ APN Firebase Admin credentials missing. Privileged operations disabled.');
    }
  } catch (error) {
    console.error('❌ APN Firebase Admin Initialization Error:', error);
  }
}

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminStorage = admin.storage();
export const adminMessaging = admin.messaging();

export default admin;
