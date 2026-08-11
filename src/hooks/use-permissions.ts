'use client';
/**
 * APN Business OS - Permission Auditing Hook
 */
import { useMemo } from 'react';
import { useUser } from './use-user';
import { ROLE_PERMISSIONS, type ApnPermission } from '@/core/security/permissions';

export function usePermissions() {
  const { user } = useUser();
  
  const userPermissions = useMemo(() => {
    if (!user) return [];
    
    // Simulation: In production, this pulls from Firestore UserProfile
    const mockRoles = ['SUPER_ADMIN']; 
    const permissions = new Set<string>();
    
    mockRoles.forEach(role => {
      const perms = ROLE_PERMISSIONS[role] || [];
      perms.forEach(p => permissions.add(p));
    });
    
    return Array.from(permissions) as ApnPermission[];
  }, [user]);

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
    isLoaded: !!user,
  };
}
