'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * Singleton pattern enforced to prevent duplicate initialization during Next.js HMR.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { initializeFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

// Singleton initialization pattern for Next.js hot-reloading
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);

/**
 * Robust Firestore Initialization
 * Enforces ignoreUndefinedProperties and uses long polling for Workstation stability.
 * This explicitly resolves Internal Assertion Failed: Unexpected state (ID: ca9).
 */
const db: Firestore = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
  experimentalForceLongPolling: true, // Hardens connection mesh in proxy environments
});

const storage: FirebaseStorage = getStorage(app);

export { app, auth, db, storage };
