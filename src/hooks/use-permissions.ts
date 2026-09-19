'use client';

import { useMemo, useEffect, useState } from 'react';
import { useUser } from './use-user';
import { ROLE_PERMISSIONS, type ApnPermission } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';

/**
 * APN Business OS - Real-time Permission Auditing Hook
 * Synchronizes browser-side visibility with the Firestore Identity Registry.
 */
export function usePermissions() {
  const { user } = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !db) {
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    
    // 1. Logic Node: Identity Registry Handshake
    // Subscribe to real-time profile updates for reactive UI permissions
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), 
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data());
          setLoading(false);
        } else {
          // If profile doc is missing but user exists, keep loading or handle as restricted
          // This can happen briefly during the first bootstrap
          console.warn('[PERMISSIONS] Identity Node not yet stabilized in registry.');
          setLoading(false); 
        }
      },
      (err) => {
        console.error('[PERMISSIONS] Identity Mesh Sync Failure:', err.message);
        // Terminate loading even on failure to prevent UI hang
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const userPermissions = useMemo(() => {
    if (!profile) return [];
    
    const permissions = new Set<string>();
    const roles = (profile.roles || []) as string[];
    const overrides = (profile.permissions || []) as string[];
    
    // 1. Master Override - Hardened to include ADMIN
    if (roles.includes('SUPER_ADMIN') || roles.includes('OWNER') || roles.includes('ADMIN')) {
      return Object.values(ROLE_PERMISSIONS.SUPER_ADMIN) as ApnPermission[];
    }

    // 2. Role-based Mapping
    roles.forEach(role => {
      const perms = ROLE_PERMISSIONS[role] || [];
      perms.forEach(p => permissions.add(p));
    });

    // 3. Direct Overrides
    overrides.forEach(p => permissions.add(p));
    
    return Array.from(permissions) as ApnPermission[];
  }, [profile]);

  const hasPermission = (permission: ApnPermission) => {
    return userPermissions.includes(permission);
  };

  const hasAnyPermission = (permissions: ApnPermission[]) => {
    return permissions.some(p => userPermissions.includes(p));
  };

  return {
    permissions: userPermissions,
    hasPermission,
    hasAnyPermission,
    isLoaded: !loading && !!profile,
    profile
  };
}