'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * 
 * Hardened for Next.js 15 and Google Cloud Workstation environments.
 * Definitively resolves "ca9" and "b815" assertion failures by ensuring 
 * a strict singleton instance and enforcing memory-only caching.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth, connectAuthEmulator } from 'firebase/auth';
import { 
  initializeFirestore, 
  memoryLocalCache,
  type Firestore, 
  getFirestore,
  connectFirestoreEmulator
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage, connectStorageEmulator } from 'firebase/storage';
import { firebaseConfig } from './config';

/**
 * TECHNICAL HANDSHAKE MESH
 * Using a global symbol to preserve instances across Next.js HMR cycles.
 */
const g = globalThis as any;

const isConfigValid = !!firebaseConfig.apiKey && 
                     firebaseConfig.apiKey !== '' && 
                     firebaseConfig.apiKey !== 'undefined' &&
                     firebaseConfig.apiKey !== 'null';

function getFirebaseApp(): FirebaseApp | null {
  if (!isConfigValid) return null;
  if (getApps().length > 0) return getApp();
  try {
    return initializeApp(firebaseConfig);
  } catch (e) {
    console.error('[FIREBASE CLIENT] App initialization failure:', e);
    return null;
  }
}

export const app: FirebaseApp | null = getFirebaseApp();

function resolveDb(): Firestore | null {
  if (!app) return null;
  
  // Return the existing global instance if it exists to prevent ca9
  if (g._apn_db) return g._apn_db;
  
  try {
    /**
     * WORKSTATION STABILIZATION:
     * We force memory cache and long polling to prevent IndexedDB state collisions (ca9)
     * and gRPC hangs in proxy-based workstation environments.
     */
    const instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      localCache: memoryLocalCache(),
      experimentalForceLongPolling: true,
      experimentalAutoDetectLongPolling: true,
    });
    g._apn_db = instance;
    return instance;
  } catch (e: any) {
    // If already initialized, resolve the existing instance
    try {
      const instance = getFirestore(app);
      g._apn_db = instance;
      return instance;
    } catch (innerErr) {
      console.error('[FIREBASE CLIENT] Firestore mesh resolution failed:', innerErr);
      return null;
    }
  }
}

export const db: Firestore | null = resolveDb();

function resolveAuth(): Auth | null {
  if (!app) return null;
  if (g._apn_auth) return g._apn_auth;
  try {
    const instance = getAuth(app);
    g._apn_auth = instance;
    return instance;
  } catch (e) {
    console.error('[FIREBASE CLIENT] Auth mesh resolution failed:', e);
    return null;
  }
}

export const auth: Auth | null = resolveAuth();

function resolveStorage(): FirebaseStorage | null {
  if (!app) return null;
  if (g._apn_storage) return g._apn_storage;
  try {
    const instance = getStorage(app);
    g._apn_storage = instance;
    return instance;
  } catch (e) {
    console.error('[FIREBASE CLIENT] Storage mesh resolution failed:', e);
    return null;
  }
}

export const storage: FirebaseStorage | null = resolveStorage();
