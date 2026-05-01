'use client';

import { useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';

export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  
  // Publicly accessible design settings (contains maintenance status)
  const designRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);
  
  // Admin settings - only accessible if a user is logged in
  const adminSettingsRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "settings", "admin");
  }, [db, user]);
  
  const { data: settings, loading: loadingDesign } = useDoc(designRef);
  const { data: adminSettings } = useDoc(adminSettingsRef);

  useEffect(() => {
    // Only execute redirection logic after settings are loaded on the client.
    if (loadingDesign || !settings) return;

    const isMaintenanceMode = settings.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    
    // Check if the current user is a registered Admin Node
    // We check both the hardcoded founding email and the dynamic admin settings
    const isFoundingAdmin = user?.email === 'teqbasketcanada@gmail.com';
    const isSettingsAdmin = user && adminSettings && adminSettings.uid === user.uid;
    const isInternalStaff = user?.email?.endsWith('@teqbasket.com');
    
    const hasAdminAuthority = isFoundingAdmin || isSettingsAdmin || isInternalStaff;

    if (isMaintenanceMode) {
      // Non-admins on public paths are redirected to maintenance
      if (!isMaintenancePage && !isAdminPath && !hasAdminAuthority) {
        router.push('/maintenance');
      }
      
      // Admins should be allowed anywhere, but don't get stuck on the maintenance page
      if (hasAdminAuthority && isMaintenancePage) {
        router.push('/');
      }
    } else {
      // If maintenance is OFF, and anyone is on the maintenance page, redirect HOME
      if (isMaintenancePage) {
        router.push('/');
      }
    }
  }, [settings, adminSettings, loadingDesign, pathname, user, router]);

  // CRITICAL: Always return children during hydration to match server-side HTML.
  return <>{children}</>;
}

// Helper to ensure memoization is correctly handled for firestore refs
function useMemoFirebase<T>(factory: () => T, deps: any[]) {
  const memoized = useMemo(factory, deps);
  if (memoized && typeof memoized === 'object') {
    (memoized as any).__memo = true;
  }
  return memoized;
}