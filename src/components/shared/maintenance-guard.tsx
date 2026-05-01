'use client';

import { useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  
  // Publicly accessible design settings (contains maintenance status)
  const designRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);
  
  // Admin settings - strictly only fetch if the user is a known authority node to prevent permission errors
  const adminSettingsRef = useMemoFirebase(() => {
    if (!db || !user || user.email !== 'teqbasketcanada@gmail.com') return null;
    return doc(db, "settings", "admin");
  }, [db, user]);
  
  const { data: settings, loading: loadingDesign } = useDoc(designRef);
  const { data: adminSettings } = useDoc(adminSettingsRef);

  useEffect(() => {
    if (loadingDesign || !settings) return;

    const isMaintenanceMode = settings.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    
    // Check if the current user is a registered Admin Node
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

  return <>{children}</>;
}