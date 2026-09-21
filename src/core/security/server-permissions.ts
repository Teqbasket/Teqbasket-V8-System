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

    // 1. Role-based normalization and Master Authority Check
    // We normalize to UPPERCASE and replace spaces with UNDERSCORES for reliable matching.
    const rawRoles = Array.isArray(profile.roles) ? profile.roles : [profile.roles].filter(Boolean);
    const roles = rawRoles.map(r => String(r).toUpperCase().trim().replace(/\s+/g, '_'));
    
    // Hardened Administrative Bypass
    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN', 'CEO', 'CTO', 'COO', 'CFO'];
    if (roles.some(r => adminRoles.includes(r))) return true;

    // 2. Check direct permission overrides
    const overrides = (profile.permissions || []) as string[];
    if (overrides.includes(permission)) return true;

    // 3. Granular Role-based Mapping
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

    const rawRoles = Array.isArray(profile.roles) ? profile.roles : [profile.roles].filter(Boolean);
    const userRoles = rawRoles.map(r => String(r).toUpperCase().trim().replace(/\s+/g, '_'));
    const normalizedRequired = requiredRoles.map(r => r.toUpperCase().trim().replace(/\s+/g, '_'));

    const adminRoles = ['SUPER_ADMIN', 'OWNER', 'ADMIN'];
    if (userRoles.some(r => adminRoles.includes(r))) return true;

    return normalizedRequired.some(role => userRoles.includes(role));
  } catch (error) {
    return false;
  }
});
