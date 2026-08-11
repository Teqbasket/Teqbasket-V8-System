
'use client';

import { useMemo } from 'react';
import { useUser } from '@/firebase';
import { APN_PERMISSIONS, ROLE_PERMISSIONS, type ApnPermission } from '@/lib/permissions';

export function usePermissions() {
  const { user } = useUser();
  
  // In a real app, this would come from the UserProfile doc in Firestore.
  // We simulate it here based on roles or custom claims.
  const userPermissions = useMemo(() => {
    if (!user) return [];
    
    // For MVP, we derive permissions from the first role found in user data or mock one
    // In production, user.permissions would be an array on the UserProfile document.
    const mockRoles = ['SUPER_ADMIN']; // This should come from Firestore UserProfile
    const permissions = new Set<string>();
    
    mockRoles.forEach(role => {
      const perms = ROLE_PERMISSIONS[role] || [];
      perms.forEach(p => permissions.add(p));
    });
    
    return Array.from(permissions);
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
