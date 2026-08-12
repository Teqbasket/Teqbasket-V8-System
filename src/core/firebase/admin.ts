import 'server-only';
import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * 
 * Synchronizes privileged server-side SDK for secure operations.
 * Enforces server-only isolation to prevent credential leakage.
 */

function formatPrivateKey(key: string | undefined) {
  return key?.replace(/\\n/g, '\n');
}

if (!admin.apps.length) {
  try {
    const privateKey = formatPrivateKey(env.FIREBASE_ADMIN_PRIVATE_KEY);
    
    if (
      env.FIREBASE_ADMIN_PROJECT_ID && 
      env.FIREBASE_ADMIN_CLIENT_EMAIL && 
      privateKey
    ) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey,
        }),
      });
      console.log('✅ APN Firebase Admin SDK Initialized with explicit credentials');
    } else {
      // Fallback to Application Default Credentials (ADC)
      // This is necessary for environments like Firebase App Hosting or Cloud Functions.
      // We attempt a generic initialization which is required for the service getters below to evaluate.
      admin.initializeApp();
      console.log('✅ APN Firebase Admin SDK Initialized with ADC');
    }
  } catch (error) {
    console.warn('⚠️ APN Firebase Admin Initialization Warning: Missing or invalid credentials. Privileged operations may fail.', error);
  }
}

/**
 * Safely export services only if an app exists to prevent module evaluation crashes.
 * If initialization failed, these will be null (casted to any for type compatibility), 
 * and runtime errors will occur only when the service is actually accessed.
 */
export const adminDb = admin.apps.length ? admin.firestore() : null as any;
export const adminAuth = admin.apps.length ? admin.auth() : null as any;
export const adminStorage = admin.apps.length ? admin.storage() : null as any;
export const adminMessaging = admin.apps.length ? admin.messaging() : null as any;

export default admin;
