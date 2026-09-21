'use client';
/**
 * APN Business OS - Firebase Client Node
 * Synchronizes browser-side SDK with the Google Identity Mesh.
 * 
 * Hardened for Google Cloud Workstations to prevent ca9 assertion failures (ve:-1).
 * RESILIENCE: Blocks initialization if API Key is invalid to prevent hard crashes.
 * FORCED PROTOCOL: Enforces Long-Polling and Memory Cache for absolute proxy stability.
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

const isConfigValid = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== '' && firebaseConfig.apiKey !== 'undefined';

// 1. Initialize Firebase App (Strict Singleton)
if (!g._apn_app && isConfigValid) {
  try {
    g._apn_app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    console.log('✅ APN Firebase Hub: Initialized');
  } catch (e) {
    console.warn('[FIREBASE CLIENT] App initialization deferred: Invalid Config');
  }
}
export const app: FirebaseApp | null = g._apn_app || null;

/**
 * Resolves the canonical Firestore instance.
 * 
 * CRITICAL WORKSTATION FIX:
 * We use memoryLocalCache() and forceLongPolling to bypass the ca9 assertion failure 
 * triggered by WebSocket and IndexedDB desynchronization in proxied environments.
 * 
 * MANDATORY: initializeFirestore MUST be called before any other getFirestore call.
 */
function resolveDb(): Firestore | null {
  if (!app) return null;
  if (g._apn_db) return g._apn_db;
  
  let instance: Firestore;
  try {
    // Attempt absolute clean initialization with mandatory proxy fixes
    // This is the primary guard against the ca9 assertion error (ve:-1).
    instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      // Force memory-only cache to prevent IndexedDB locking in containers
      localCache: memoryLocalCache(),
      // Force stable heartbeat protocol over proxies (Fixes ca9 assertion)
      forceLongPolling: true,
    });
    console.log('✅ APN Data Mesh: Initialized (Long-Polling & Memory-Cache)');
  } catch (e: any) {
    // Fallback if already initialized (common during HMR)
    try {
      instance = getFirestore(app);
      console.log('⚠️ APN Data Mesh: Reconnected Existing Instance');
    } catch (innerErr) {
      console.error('[FIREBASE CLIENT] Critical Firestore Resolution Error');
      return null;
    }
  }
  
  g._apn_db = instance;
  return instance;
}

// 2. Initialize Firestore Mesh (Strict Singleton)
export const db: Firestore | null = resolveDb();

// 3. Initialize Auth (Strict Singleton)
if (!g._apn_auth && app) {
  try {
    g._apn_auth = getAuth(app);
  } catch (e) {
    console.warn('[FIREBASE CLIENT] Auth initialization failed');
  }
}
export const auth: Auth | null = g._apn_auth || null;

// 4. Initialize Storage (Strict Singleton)
if (!g._apn_storage && app) {
  try {
    g._apn_storage = getStorage(app);
  } catch (e) {
    console.warn('[FIREBASE CLIENT] Storage initialization failed');
  }
}
export const storage: FirebaseStorage | null = g._apn_storage || null;
