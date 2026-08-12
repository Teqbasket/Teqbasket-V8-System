'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * Singleton pattern enforced via globalThis to prevent duplicate initialization during Next.js HMR.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { initializeFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

// Initialize Firebase App
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);

// Use globalThis to persist the Firestore instance across HMR reloads in development
// This is the definitive fix for "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)"
const globalForFirebase = globalThis as unknown as {
  db: Firestore | undefined;
};

/**
 * Robust Firestore Initialization
 * 
 * Enforces a strict singleton to prevent multiple SDK instances from competing
 * in the same browser context, which causes state corruption in the watch stream.
 */
export const db = globalForFirebase.db ?? (() => {
  const instance = initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    experimentalForceLongPolling: true, // Hardens connection mesh in proxy environments
  });
  
  if (process.env.NODE_ENV !== 'production') {
    globalForFirebase.db = instance;
  }
  
  return instance;
})();

const storage: FirebaseStorage = getStorage(app);

export { app, auth, storage };
