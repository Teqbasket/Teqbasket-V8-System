'use client';

import { useMemo, useEffect, useState } from 'react';
import { useUser } from './use-user';
import { ROLE_PERMISSIONS, type ApnPermission } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';

/**
 * APN Business OS - Real-time Permission Auditing Hook
 * Synchronizes browser-side visibility with the Firestore Identity Registry.
 * Hardened with defensive error handling to prevent ca9 assertion failures.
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
    let isMounted = true;
    
    // 1. Logic Node: Identity Registry Handshake
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), 
      (snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          setProfile(snap.data());
          setLoading(false);
        } else {
          console.warn('[PERMISSIONS] Identity Node not yet stabilized in registry.');
          setLoading(false); 
        }
      },
      (err) => {
        if (!isMounted) return;
        console.error('[PERMISSIONS] Identity Mesh Sync Failure:', err.message);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      try {
        unsubscribe();
      } catch (e) {
        // ignore assertion failures on cleanup
      }
    };
  }, [user]);

  const userPermissions = useMemo(() => {
    if (!profile) return [];
    
    const permissions = new Set<string>();
    const roles = ((profile.roles || []) as string[]).map(r => r.toUpperCase());
    const overrides = (profile.permissions || []) as string[];
    
    // 1. Master Override - Hardened for APN Administrative identities
    if (roles.includes('SUPER_ADMIN') || roles.includes('OWNER') || roles.includes('ADMIN')) {
      const allPerms = Object.values(ROLE_PERMISSIONS.SUPER_ADMIN) as ApnPermission[];
      return allPerms;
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
    if (loading) return false;
    return userPermissions.includes(permission);
  };

  const hasAnyPermission = (permissions: ApnPermission[]) => {
    if (loading) return false;
    return permissions.some(p => userPermissions.includes(p));
  };

  return {
    permissions: userPermissions,
    hasPermission,
    hasAnyPermission,
    isLoaded: !loading && !!profile,
    loading,
    profile
  };
}
