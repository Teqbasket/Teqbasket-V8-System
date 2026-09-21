'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * 
 * Hardened for Next.js App Router and proxy environments to prevent ca9 failures.
 * Enforces memory-only caching and long-polling for maximum stability in workstations.
 */
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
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
const isConfigValid = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== '' && firebaseConfig.apiKey !== 'undefined';

// 1. Initialize Firebase App (Strict Singleton)
function getFirebaseApp(): FirebaseApp | null {
  if (!isConfigValid) return null;
  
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
 * Hardened to prevent internal assertion failure (ca9) by enforcing memory cache and long polling.
 */
function resolveDb(): Firestore | null {
  if (!app) return null;
  if (g._apn_db) return g._apn_db;
  
  try {
    const instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      localCache: memoryLocalCache(),
      experimentalForceLongPolling: true, // DEFEATS ca9 failure in proxies
    });
    g._apn_db = instance;
    return instance;
  } catch (e: any) {
    // If initialization fails because it's already initialized, fallback to getFirestore
    const instance = getFirestore(app);
    g._apn_db = instance;
    return instance;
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
