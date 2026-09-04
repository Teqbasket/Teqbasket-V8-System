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
 * We utilize globalThis to preserve service instances across Next.js HMR cycles.
 */
const g = globalThis as any;

// 1. Initialize Firebase App (Strict Singleton)
if (!g._apn_app) {
  g._apn_app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}
export const app: FirebaseApp = g._apn_app;

// 2. Initialize Auth (Strict Singleton)
if (!g._apn_auth) {
  g._apn_auth = getAuth(app);
}
export const auth: Auth = g._apn_auth;

// 3. Initialize Storage (Strict Singleton)
if (!g._apn_storage) {
  g._apn_storage = getStorage(app);
}
export const storage: FirebaseStorage = g._apn_storage;

/**
 * Resolves the canonical Firestore instance.
 * 
 * CRITICAL WORKSTATION FIX:
 * We use memoryLocalCache() and forceLongPolling to bypass the ca9 assertion failure 
 * triggered by WebSocket and IndexedDB desynchronization in proxied environments.
 */
function resolveDb(): Firestore {
  if (g._apn_db) return g._apn_db;
  
  let instance: Firestore;
  try {
    // Attempt absolute clean initialization
    instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      // Force memory-only cache to prevent IndexedDB locking in containers
      localCache: memoryLocalCache(),
      // Force stable heartbeat protocol over proxies
      forceLongPolling: true,
    });
    console.log('✅ APN Data Mesh: Initialized (Long-Polling & Memory-Cache)');
  } catch (e) {
    // Fallback if already initialized (common during HMR)
    instance = getFirestore(app);
    console.log('⚠️ APN Data Mesh: Reconnected Existing Instance');
  }
  
  g._apn_db = instance;
  return instance;
}

export const db: Firestore = resolveDb();
