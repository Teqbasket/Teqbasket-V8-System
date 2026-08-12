'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * Singleton pattern enforced via globalThis to prevent duplicate initialization during Next.js HMR.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { initializeFirestore, type Firestore, getFirestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

// 1. Initialize Firebase App (Canonical Singleton)
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Initialize Auth
const auth: Auth = getAuth(app);

// 3. Initialize Storage
const storage: FirebaseStorage = getStorage(app);

/**
 * Robust Firestore Initialization Mesh
 * 
 * We utilize globalThis to preserve the Firestore instance across HMR reloads.
 * This definitively resolves the "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)" 
 * caused by multiple SDK instances competing for the same watch stream.
 */
const globalForFirebase = globalThis as unknown as {
  db: Firestore | undefined;
};

let db: Firestore;

if (globalForFirebase.db) {
  // Use existing established node
  db = globalForFirebase.db;
} else {
  try {
    // Attempt to resolve existing instance from the app
    db = getFirestore(app);
    console.log('✅ APN Registry Node Resolved');
  } catch (e) {
    // Initialize new clinical instance if none exists
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      experimentalForceLongPolling: true, // Required for cloud workstation stability
    });
    console.log('✅ APN Registry Node Initialized');
  }
  
  // Stabilize in global memory during development
  if (process.env.NODE_ENV !== 'production') {
    globalForFirebase.db = db;
  }
}

export { app, auth, storage, db };
