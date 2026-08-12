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
const g = globalThis as any;

// 1. Initialize Firebase App (Strict Singleton)
const app: FirebaseApp = g._apn_app || (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig));
if (!g._apn_app) g._apn_app = app;

// 2. Initialize Auth (Strict Singleton)
const auth: Auth = g._apn_auth || getAuth(app);
if (!g._apn_auth) g._apn_auth = auth;

// 3. Initialize Storage (Strict Singleton)
const storage: FirebaseStorage = g._apn_storage || getStorage(app);
if (!g._apn_storage) g._apn_storage = storage;

// 4. Initialize Firestore (Hardened Singleton Mesh)
/**
 * The ID: ca9 error is caused by redundant initialization.
 * We must ensure initializeFirestore is called ONLY ONCE with the specific workstation settings.
 */
const db: Firestore = (() => {
  if (g._apn_db) return g._apn_db;

  let instance: Firestore;
  try {
    // Attempt to resolve an existing instance via the default getter first
    instance = getFirestore(app);
    console.log('✅ APN Registry: Existing Firestore node resolved via SDK cache.');
  } catch (e) {
    console.log('⚡ APN Registry: Initializing Firestore stabilization node.');
    instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      experimentalForceLongPolling: true, // Resolves proxy/websocket instability in workstations
    });
  }
  
  g._apn_db = instance;
  return instance;
})();

export { app, auth, storage, db };
