import { cache } from 'react';
import { adminDb, adminAuth } from '@/core/firebase/admin';
import { ROLE_PERMISSIONS, type ApnPermission } from './permissions';

/**
 * APN Business OS - Server-Side Permission Kernel
 * Clinically verifies identity rights before executing privileged operations.
 * Cached via React.cache to stabilize request performance and reduce Firestore I/O.
 */
export const verifyPermission = cache(async (uid: string | undefined, permission: ApnPermission): Promise<boolean> => {
  if (!uid || !adminDb) return false;

  try {
    // --- MASTER AUTHORITY MESH ---
    // Zero-Trust Exception: The master administrative node always possesses total rights.
    // We check both Firestore and Firebase Auth metadata for the override.

    const userDoc = await adminDb.collection('users').doc(uid).get();
    
    // Resolve email and roles from either Firestore or the Auth record
    let userEmail = '';
    let rawRoles: string[] = [];
    let directPermissions: string[] = [];

    if (userDoc.exists) {
      const data = userDoc.data()!;
      userEmail = data.email || '';
      rawRoles = Array.isArray(data.roles) ? data.roles : [data.roles].filter(Boolean);
      directPermissions = (data.permissions || []) as string[];
    } else if (adminAuth) {
      // Fallback: If registry doc is missing (new signup), resolve from Auth metadata
      try {
        const authUser = await adminAuth.getUser(uid);
        userEmail = authUser.email || '';
        const claimRole = authUser.customClaims?.role;
        if (claimRole) rawRoles = [String(claimRole)];
      } catch (e) {
        console.warn('[SECURITY KERNEL] Auth metadata resolution failed.');
      }
    }

    // 1. MASTER EMAIL OVERRIDE
    if (userEmail === 'teqbasketcanada@gmail.com') return true;

    // 2. ADMIN ROLE OVERRIDE (Normalized)
    const normalizedRoles = rawRoles.map(r => String(r).toUpperCase().trim().replace(/\s+/g, '_'));
    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN', 'CEO', 'CTO', 'COO', 'CFO'];
    
    if (normalizedRoles.some(r => adminRoles.includes(r))) return true;

    // 3. Direct Permission Overrides
    if (directPermissions.includes(permission)) return true;

    // 4. Granular Role-based Mapping
    const hasRolePermission = normalizedRoles.some(role => {
      const perms = ROLE_PERMISSIONS[role] || [];
      return (perms as string[]).includes(permission);
    });

    return hasRolePermission;
  } catch (error) {
    console.warn('[SECURITY KERNEL] Permission Verification Failed. Using restricted fallback.');
    return false;
  }
});

/**
 * Verifies if a user has at least one of the required roles.
 * Cached to prevent redundant registry handshakes.
 */
export const verifyRole = cache(async (uid: string | undefined, requiredRoles: string[]): Promise<boolean> => {
  if (!uid || !adminDb) return false;
  
  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    let userEmail = '';
    let rawRoles: string[] = [];

    if (userDoc.exists) {
      const data = userDoc.data()!;
      userEmail = data.email || '';
      rawRoles = Array.isArray(data.roles) ? data.roles : [data.roles].filter(Boolean);
    } else if (adminAuth) {
      const authUser = await adminAuth.getUser(uid);
      userEmail = authUser.email || '';
      const claimRole = authUser.customClaims?.role;
      if (claimRole) rawRoles = [String(claimRole)];
    }

    // Master Authority Check
    if (userEmail === 'teqbasketcanada@gmail.com') return true;

    const userRoles = rawRoles.map(r => String(r).toUpperCase().trim().replace(/\s+/g, '_'));
    const normalizedRequired = requiredRoles.map(r => r.toUpperCase().trim().replace(/\s+/g, '_'));

    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN'];
    if (userRoles.some(r => adminRoles.includes(r))) return true;

    return normalizedRequired.some(role => userRoles.includes(role));
  } catch (error) {
    return false;
  }
});
