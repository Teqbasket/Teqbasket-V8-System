import { cache } from 'react';
import { adminDb } from '@/core/firebase/admin';
import { ROLE_PERMISSIONS, type ApnPermission } from './permissions';

/**
 * APN Business OS - Server-Side Permission Kernel
 * Clinically verifies identity rights before executing privileged operations.
 * Cached via React.cache to stabilize request performance and reduce Firestore I/O.
 */
export const verifyPermission = cache(async (uid: string | undefined, permission: ApnPermission): Promise<boolean> => {
  if (!uid || !adminDb) return false;

  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) return false;

    const profile = userDoc.data();
    if (!profile) return false;

    // --- MASTER AUTHORITY OVERRIDE ---
    // Zero-Trust Exception: The master administrative node always possesses total rights.
    if (profile.email === 'teqbasketcanada@gmail.com') return true;

    // 1. Check direct overrides
    const overrides = (profile.permissions || []) as string[];
    if (overrides.includes(permission)) return true;

    // 2. Check role-based permissions with normalization
    // We normalize to UPPERCASE and replace spaces with UNDERSCORES to ensure reliable matching 
    // against ROLE_PERMISSIONS keys (e.g. "Super Admin" -> "SUPER_ADMIN")
    const roles = ((profile.roles || []) as string[]).map(r => 
      r.toUpperCase().trim().replace(/\s+/g, '_')
    );
    
    // Master Authority Check - Hardened to include ADMIN, SUPER_ADMIN and OWNER variants
    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN', 'CEO', 'CTO', 'COO', 'CFO'];
    if (roles.some(r => adminRoles.includes(r))) return true;

    const hasRolePermission = roles.some(role => {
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
    if (!userDoc.exists) return false;

    const profile = userDoc.data();
    if (!profile) return false;

    // Master Authority Check
    if (profile.email === 'teqbasketcanada@gmail.com') return true;

    const userRoles = ((profile.roles || []) as string[]).map(r => 
      r.toUpperCase().trim().replace(/\s+/g, '_')
    );
    const normalizedRequired = requiredRoles.map(r => 
      r.toUpperCase().trim().replace(/\s+/g, '_')
    );

    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN'];
    if (userRoles.some(r => adminRoles.includes(r))) return true;

    return normalizedRequired.some(role => userRoles.includes(role));
  } catch (error) {
    return false;
  }
});
