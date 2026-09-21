'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * 
 * Hardened for Google Cloud Workstations to prevent ca9 assertion failures (ve:-1) 
 * and TypeError: Illegal constructor on the server.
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
  if (g._apn_app) return g._apn_app;
  
  try {
    g._apn_app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    return g._apn_app;
  } catch (e) {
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
  if (g._apn_db) return g._apn_db;
  
  let instance: Firestore;
  try {
    if (isClient) {
      // Force memoryLocalCache and long-polling for Studio/Proxy stability
      // This is the primary guard against the ca9 assertion error (ve:-1).
      // Disabling persistent persistence entirely to avoid multi-tab state collisions.
      instance = initializeFirestore(app, {
        ignoreUndefinedProperties: true,
        localCache: memoryLocalCache(),
        forceLongPolling: true,
      });
    } else {
      // Server-side safe fallback
      instance = getFirestore(app);
    }
  } catch (e: any) {
    try {
      instance = getFirestore(app);
    } catch (innerErr) {
      return null;
    }
  }
  
  g._apn_db = instance;
  return instance;
}

export const db: Firestore | null = resolveDb();

// 3. Initialize Auth (Strict Singleton)
function resolveAuth(): Auth | null {
  if (!app) return null;
  if (g._apn_auth) return g._apn_auth;
  try {
    g._apn_auth = getAuth(app);
    return g._apn_auth;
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
    g._apn_storage = getStorage(app);
    return g._apn_storage;
  } catch (e) {
    return null;
  }
}

export const storage: FirebaseStorage | null = resolveStorage();
