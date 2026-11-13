'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useUser } from '@/hooks/use-user';
import { ROLE_PERMISSIONS, type ApnPermission } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';

/**
 * APN Permissions Provider
 * 
 * Centralizes the identity node synchronization to prevent redundant Firestore listeners.
 * Orchestrates a single authoritative stream for the user profile and RBAC mesh.
 */

interface PermissionsContextType {
  profile: any;
  permissions: ApnPermission[];
  hasPermission: (permission: ApnPermission) => boolean;
  hasAnyPermission: (permissions: ApnPermission[]) => boolean;
  isLoaded: boolean;
  loading: boolean;
}

const PermissionsContext = createContext<PermissionsContextType | null>(null);

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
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
    
    // Establishing Single Authoritative Identity Listener
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), 
      (snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          setProfile(snap.data());
          setLoading(false);
        } else {
          setProfile(null);
          setLoading(false); 
        }
      },
      (err) => {
        if (!isMounted) return;
        console.error('[PERMISSIONS PROVIDER] Identity Mesh Sync Failure:', err.message);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      try {
        unsubscribe();
      } catch (e) {
        // Guarded cleanup for b815 failures
      }
    };
  }, [user]);

  const permissions = useMemo(() => {
    if (!profile) return [];
    
    const perms = new Set<string>();
    const roles = ((profile.roles || []) as string[]).map(r => r.toUpperCase());
    const overrides = (profile.permissions || []) as string[];
    
    // Master Authority Override
    if (roles.includes('SUPER_ADMIN') || roles.includes('OWNER') || roles.includes('ADMIN')) {
      return Object.values(ROLE_PERMISSIONS.SUPER_ADMIN) as ApnPermission[];
    }

    // Role-to-Permission Mapping
    roles.forEach(role => {
      const rolePerms = ROLE_PERMISSIONS[role] || [];
      rolePerms.forEach(p => perms.add(p));
    });

    // Direct Permission Overrides
    overrides.forEach(p => perms.add(p));
    
    return Array.from(perms) as ApnPermission[];
  }, [profile]);

  const hasPermission = (permission: ApnPermission) => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (pList: ApnPermission[]) => {
    return pList.some(p => permissions.includes(p));
  };

  const value = {
    profile,
    permissions,
    hasPermission,
    hasAnyPermission,
    isLoaded: !loading, // Synchronized for both guest and authenticated identities
    loading
  };

  return (
    <PermissionsProvider.Provider value={value}>
      {children}
    </PermissionsProvider.Provider>
  );
}

// Support for legacy React Context provider pattern
PermissionsProvider.Provider = PermissionsContext.Provider;

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
}
