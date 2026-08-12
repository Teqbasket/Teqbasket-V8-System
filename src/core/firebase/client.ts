'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * Singleton pattern enforced via globalThis to prevent duplicate initialization during Next.js HMR.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  initializeFirestore, 
  type Firestore, 
  getFirestore 
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

/**
 * Robust Singleton Mesh
 * We utilize globalThis to preserve service instances across Next.js HMR cycles.
 * This definitively resolves the "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)" 
 * caused by module re-evaluations during development.
 */
const globalForFirebase = globalThis as unknown as {
  app: FirebaseApp | undefined;
  auth: Auth | undefined;
  storage: FirebaseStorage | undefined;
  db: Firestore | undefined;
};

// 1. Initialize Firebase App (Canonical Singleton)
const app: FirebaseApp = globalForFirebase.app || (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig));

// 2. Initialize Auth
const auth: Auth = globalForFirebase.auth || getAuth(app);

// 3. Initialize Storage
const storage: FirebaseStorage = globalForFirebase.storage || getStorage(app);

// 4. Initialize Firestore (Target of ca9 Anomaly)
let db: Firestore;

if (globalForFirebase.db) {
  db = globalForFirebase.db;
} else {
  // Check if Turbopack/HMR already initialized it on the app instance
  try {
    db = getFirestore(app);
  } catch (e) {
    // Clinical initialization with Cloud Workstation stability settings
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      experimentalForceLongPolling: true,
    });
  }
}

// 5. Stabilize in global memory for Development
if (process.env.NODE_ENV !== 'production') {
  globalForFirebase.app = app;
  globalForFirebase.auth = auth;
  globalForFirebase.storage = storage;
  globalForFirebase.db = db;
}

export { app, auth, storage, db };
