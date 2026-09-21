'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * 
 * Hardened for Google Cloud Workstations to prevent ca9 assertion failures (ve:-1).
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { 
  initializeFirestore, 
  memoryLocalCache,
  type Firestore, 
  getFirestore 
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

/**
 * Hardened Singleton Mesh
 */
const g = globalThis as any;
const isClient = typeof window !== 'undefined';
const isConfigValid = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== '' && firebaseConfig.apiKey !== 'undefined';

// 1. Initialize Firebase App (Strict Singleton)
function getFirebaseApp(): FirebaseApp | null {
  if (!isConfigValid) return null;
  
  // Use global variable to survive HMR in development
  if (g._apn_app) return g._apn_app;
  
  try {
    const existingApps = getApps();
    const app = existingApps.length > 0 ? existingApps[0] : initializeApp(firebaseConfig);
    g._apn_app = app;
    return app;
  } catch (e) {
    console.error('[FIREBASE CLIENT] App initialization failure:', e);
    return null;
  }
}

export const app: FirebaseApp | null = getFirebaseApp();

/**
 * Resolves the canonical Firestore instance.
 * Hardened to prevent internal assertion failure (ca9) in proxy environments.
 */
function resolveDb(): Firestore | null {
  if (!app) return null;
  
  // Return existing singleton if available
  if (g._apn_db) return g._apn_db;
  
  let instance: Firestore;
  try {
    if (isClient) {
      /**
       * WORKSTATION STABILIZATION:
       * Force memoryLocalCache and long-polling for Studio/Proxy stability.
       * Disabling persistent persistence entirely to avoid multi-tab state collisions (ca9).
       */
      instance = initializeFirestore(app, {
        ignoreUndefinedProperties: true,
        localCache: memoryLocalCache(),
        forceLongPolling: true,
      });
    } else {
      // Server-side safe fallback
      instance = getFirestore(app);
    }
    g._apn_db = instance;
    return instance;
  } catch (e: any) {
    // If initialization fails because it's already initialized, fallback to getFirestore
    try {
      instance = getFirestore(app);
      g._apn_db = instance;
      return instance;
    } catch (innerErr) {
      console.error('[FIREBASE CLIENT] Database resolution failure:', innerErr);
      return null;
    }
  }
}

export const db: Firestore | null = resolveDb();

// 3. Initialize Auth (Strict Singleton)
function resolveAuth(): Auth | null {
  if (!app) return null;
  if (g._apn_auth) return g._apn_auth;
  try {
    const auth = getAuth(app);
    g._apn_auth = auth;
    return auth;
  } catch (e) {
    return null;
  }
}

export const auth: Auth | null = resolveAuth();

// 4. Initialize Storage (Strict Singleton)
function resolveStorage(): FirebaseStorage | null {
  if (!app) return null;
  if (g._apn_storage) return g._apn_storage;
  try {
    const storage = getStorage(app);
    g._apn_storage = storage;
    return storage;
  } catch (e) {
    return null;
  }
}

export const storage: FirebaseStorage | null = resolveStorage();
