import * as admin from 'firebase-admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Firebase Admin Kernel
 * Hardened for secure credential stabilization and workstation safety.
 * Recalibrated for dynamic resolution to prevent null exports during delayed secret ingestion.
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
    if (hasAdminCredentials) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: projectId!,
          clientEmail: clientEmail!,
          privateKey: privateKey!,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`
      });
      console.log(`✅ APN Admin Kernel: Credentials Stabilized for project [${projectId}]`);
    } else {
      // Fallback: Attempt default initialization (works in App Hosting/Cloud Run)
      admin.initializeApp();
      console.log('✅ APN Admin Kernel: Default Credentials Stabilized');
    }
    return true;
  } catch (error: any) {
    console.warn('⚠️ APN Admin Kernel: Initialization delayed or credentials missing.', error.message);
    return false;
  }
}

/**
 * DYNAMIC EXPORTS MESH
 * Recalibrated as getters to ensure runtime resolution of identity nodes.
 */

export const adminDb = {
  get firestore() {
    if (!ensureAdminInitialized()) return null as any;
    try {
      const db = admin.firestore();
      db.settings({ ignoreUndefinedProperties: true });
      return db;
    } catch (e) {
      return null as any;
    }
  },
  // Proxy common methods to maintain API compatibility
  collection: (name: string) => adminDb.firestore?.collection(name),
  doc: (path: string) => adminDb.firestore?.doc(path),
  batch: () => adminDb.firestore?.batch(),
  runTransaction: (cb: any) => adminDb.firestore?.runTransaction(cb)
} as unknown as admin.firestore.Firestore;

export const adminAuth = {
  get auth() {
    if (!ensureAdminInitialized()) return null as any;
    try {
      return admin.auth();
    } catch (e) {
      return null as any;
    }
  },
  verifyIdToken: (token: string) => adminAuth.auth?.verifyIdToken(token),
  createSessionCookie: (token: string, options: any) => adminAuth.auth?.createSessionCookie(token, options),
  verifySessionCookie: (cookie: string, checkRevoked: boolean) => adminAuth.auth?.verifySessionCookie(cookie, checkRevoked),
  getUser: (uid: string) => adminAuth.auth?.getUser(uid),
  getUserByEmail: (email: string) => adminAuth.auth?.getUserByEmail(email),
  createUser: (data: any) => adminAuth.auth?.createUser(data),
  updateUser: (uid: string, data: any) => adminAuth.auth?.updateUser(uid, data),
  setCustomUserClaims: (uid: string, claims: any) => adminAuth.auth?.setCustomUserClaims(uid, claims),
  revokeRefreshTokens: (uid: string) => adminAuth.auth?.revokeRefreshTokens(uid),
  generatePasswordResetLink: (email: string) => adminAuth.auth?.generatePasswordResetLink(email)
} as unknown as admin.auth.Auth;

export const adminStorage = {
  get storage() {
    if (!ensureAdminInitialized()) return null as any;
    try {
      return admin.storage();
    } catch (e) {
      return null as any;
    }
  }
} as unknown as admin.storage.Storage;

export default admin;
