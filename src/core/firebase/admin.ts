import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Hardened for secure credential stabilization and workstation safety.
 * Recalibrated with defensive proxying and single-pass initialization to prevent settings collisions.
 */

function formatPrivateKey(key: string | undefined): string | undefined {
  if (!key) return undefined;
  let formatted = key.trim();
  
  if (formatted.startsWith('"') && formatted.endsWith('"')) {
    formatted = formatted.substring(1, formatted.length - 1);
  }
  
  formatted = formatted.replace(/\\n/g, '\n');
  
  if (!formatted.includes('-----BEGIN PRIVATE KEY-----')) {
    formatted = `-----BEGIN PRIVATE KEY-----\n${formatted}\n-----END PRIVATE KEY-----\n`;
  }
  return formatted;
}

const privateKey = formatPrivateKey(env.FIREBASE_ADMIN_PRIVATE_KEY);
const clientEmail = env.FIREBASE_ADMIN_CLIENT_EMAIL;
const projectId = env.FIREBASE_ADMIN_PROJECT_ID || env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const hasAdminCredentials = !!(projectId && clientEmail && privateKey);

/**
 * Technical Handshake Orchestrator
 * Ensures Admin SDK is stabilized before resolution.
 */
function ensureAdminInitialized() {
  if (admin.apps.length) return true;

  try {
    const config: admin.AppOptions = {
      projectId: projectId || undefined,
    };

    if (hasAdminCredentials) {
      config.credential = admin.credential.cert({
        projectId: projectId!,
        clientEmail: clientEmail!,
        privateKey: privateKey!,
      });
      config.databaseURL = `https://${projectId}.firebaseio.com`;
    }

    admin.initializeApp(config);
    
    // CRITICAL: Apply settings exactly once after initialization
    const db = admin.firestore();
    db.settings({ ignoreUndefinedProperties: true });
    
    console.log(`✅ APN Admin Kernel: Credentials Stabilized for project [${projectId || 'default'}]`);
    return true;
  } catch (error: any) {
    if (error.code === 'app/duplicate-app') return true;
    console.warn('⚠️ APN Admin Kernel: Initialization failure.', error.message);
    return false;
  }
}

/**
 * DEFENSIVE PROXY MESH
 * Recalibrated to throw helpful errors instead of returning undefined.
 * Prevents reference crashes while ensuring single-pass settings application.
 */

export const adminDb = {
  get firestore() {
    if (!ensureAdminInitialized()) return null;
    return admin.firestore();
  },
  collection: (name: string) => {
    if (!ensureAdminInitialized()) throw new Error('Registry Gateway Offline: Database connection not resolved.');
    return admin.firestore().collection(name);
  },
  doc: (path: string) => {
    if (!ensureAdminInitialized()) throw new Error('Registry Gateway Offline: Document node resolution failed.');
    return admin.firestore().doc(path);
  },
  batch: () => {
    if (!ensureAdminInitialized()) throw new Error('Registry Gateway Offline: Batch operation rejected.');
    return admin.firestore().batch();
  },
  runTransaction: (cb: any) => {
    if (!ensureAdminInitialized()) throw new Error('Registry Gateway Offline: Transaction mesh unreachable.');
    return admin.firestore().runTransaction(cb);
  }
} as unknown as admin.firestore.Firestore;

export const adminAuth = {
  get auth() {
    if (!ensureAdminInitialized()) return null;
    return admin.auth();
  },
  verifyIdToken: (token: string) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.verifyIdToken(token);
  },
  createSessionCookie: (token: string, options: any) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.createSessionCookie(token, options);
  },
  verifySessionCookie: (cookie: string, checkRevoked: boolean) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.verifySessionCookie(cookie, checkRevoked);
  },
  getUser: (uid: string) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.getUser(uid);
  },
  getUserByEmail: (email: string) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.getUserByEmail(email);
  },
  createUser: (data: any) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.createUser(data);
  },
  updateUser: (uid: string, data: any) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.updateUser(uid, data);
  },
  setCustomUserClaims: (uid: string, claims: any) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.setCustomUserClaims(uid, claims);
  },
  revokeRefreshTokens: (uid: string) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.revokeRefreshTokens(uid);
  },
  generatePasswordResetLink: (email: string) => {
    const a = adminAuth.auth;
    if (!a) throw new Error('Auth Gateway Offline');
    return a.generatePasswordResetLink(email);
  }
} as unknown as admin.auth.Auth;

export const adminStorage = {
  get storage() {
    if (!ensureAdminInitialized()) return null;
    return admin.storage();
  }
} as unknown as admin.storage.Storage;

export default admin;
