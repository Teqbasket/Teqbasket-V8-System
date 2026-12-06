'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useUser } from '@/hooks/use-user';
import { ROLE_PERMISSIONS, type ApnPermission } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import { doc, onSnapshot } from 'firebase/firestore';

/**
 * APN Permissions Provider - STABILIZED v2.1
 * 
 * Centralizes the identity node synchronization to prevent redundant Firestore listeners.
 * Orchestrates a single authoritative stream for the user profile and RBAC mesh.
 * RECALIBRATED: Memoized helper functions to prevent cascading re-render loops.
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
    // 1. Identity Gate: Handle unauthenticated or disconnected states
    if (!user || !db) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    let isMounted = true;
    
    // 2. Establishing Single Authoritative Identity Listener
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), 
      (snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          setProfile(snap.data());
        } else {
          setProfile(null);
        }
        setLoading(false);
      },
      (err) => {
        if (!isMounted) return;
        console.error('[PERMISSIONS PROVIDER] Identity Mesh Sync Failure:', err.message);
        setProfile(null);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      if (unsubscribe) {
        try {
          unsubscribe();
        } catch (e) {
          // ignore ca9 assertions
        }
      }
    };
  }, [user]);

  const permissions = useMemo(() => {
    if (!profile) return [];
    
    const perms = new Set<string>();
    const roles = (Array.isArray(profile.roles) ? profile.roles : []).map((r: string) => r.toUpperCase());
    const overrides = (Array.isArray(profile.permissions) ? profile.permissions : []) as string[];
    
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

  const hasPermission = useCallback((permission: ApnPermission) => {
    return permissions.includes(permission);
  }, [permissions]);

  const hasAnyPermission = useCallback((pList: ApnPermission[]) => {
    return pList.some(p => permissions.includes(p));
  }, [permissions]);

  const value = {
    profile,
    permissions,
    hasPermission,
    hasAnyPermission,
    isLoaded: !loading,
    loading
  };

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within a PermissionsProvider');
  }
  return context;
}