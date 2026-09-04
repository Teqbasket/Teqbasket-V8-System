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
 * Hardened Singleton Mesh
 * We utilize globalThis to preserve service instances across Next.js HMR cycles.
 * This definitively resolves the "INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)" anomaly.
 */
const g = globalThis as any;

// 1. Initialize Firebase App (Strict Singleton)
export const app: FirebaseApp = g._apn_app || (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig));
if (!g._apn_app) g._apn_app = app;

// 2. Initialize Auth (Strict Singleton)
export const auth: Auth = g._apn_auth || getAuth(app);
if (!g._apn_auth) g._apn_auth = auth;

// 3. Initialize Storage (Strict Singleton)
export const storage: FirebaseStorage = g._apn_storage || getStorage(app);
if (!g._apn_storage) g._apn_storage = storage;

/**
 * Resolves the canonical Firestore instance.
 * Optimized for high-velocity real-time propagation in proxied environments.
 */
function resolveDb(): Firestore {
  if (g._apn_db) return g._apn_db;
  
  let instance: Firestore;
  try {
    /**
     * TECHNICAL DISCOVERY:
     * experimentalForceLongPolling is mandatory in Workstation environments
     * to prevent gRPC/WebSocket handshake failures (ca9 assertion).
     */
    instance = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      experimentalForceLongPolling: true,
    });
  } catch (e) {
    // Fallback if already initialized by another node
    instance = getFirestore(app);
  }
  
  g._apn_db = instance;
  return instance;
}

export const db: Firestore = resolveDb();
