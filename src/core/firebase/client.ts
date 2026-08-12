'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * Singleton pattern enforced to prevent duplicate initialization during Next.js HMR.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

// Singleton initialization pattern for Next.js hot-reloading
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);

/**
 * Robust Firestore Initialization
 * 
 * Enforces a strict singleton check to resolve: 
 * INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)
 */
let db: Firestore;
try {
  // If Firestore is already initialized, use the existing instance
  db = getFirestore(app);
} catch (e) {
  // Otherwise, initialize it with Workstation-optimized settings
  db = initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    experimentalForceLongPolling: true, // Hardens connection mesh in proxy environments
  });
}

const storage: FirebaseStorage = getStorage(app);

export { app, auth, db, storage };
