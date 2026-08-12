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
 * This definitively resolves the "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)" anomaly.
 */
const globalForFirebase = globalThis as unknown as {
  app: FirebaseApp | undefined;
  auth: Auth | undefined;
  storage: FirebaseStorage | undefined;
  db: Firestore | undefined;
};

// 1. Initialize Firebase App (Strict Singleton)
const app: FirebaseApp = globalForFirebase.app || (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig));
if (!globalForFirebase.app) globalForFirebase.app = app;

// 2. Initialize Auth
const auth: Auth = globalForFirebase.auth || getAuth(app);
if (!globalForFirebase.auth) globalForFirebase.auth = auth;

// 3. Initialize Storage
const storage: FirebaseStorage = globalForFirebase.storage || getStorage(app);
if (!globalForFirebase.storage) globalForFirebase.storage = storage;

// 4. Initialize Firestore (Harden Stream Aggregator)
let db: Firestore;
if (globalForFirebase.db) {
  db = globalForFirebase.db;
} else {
  try {
    // Attempt standard resolution to check for existing instance established by other modules
    db = getFirestore(app);
  } catch (e) {
    // Clinical initialization with Cloud Workstation stability settings
    db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      experimentalForceLongPolling: true, // Resolves proxy/websocket instability
    });
  }
  globalForFirebase.db = db;
}

export { app, auth, storage, db };
