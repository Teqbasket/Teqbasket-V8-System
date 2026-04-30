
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
  
  const designRef = useMemo(() => db ? doc(db, "settings", "design") : null, [db]);
  const adminSettingsRef = useMemo(() => db ? doc(db, "settings", "admin") : null, [db]);
  
  const { data: settings, loading } = useDoc(designRef);
  const { data: adminSettings } = useDoc(adminSettingsRef);

  useEffect(() => {
    if (loading || !settings) return;

    const isMaintenanceMode = settings.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    
    // Check if the current user is a registered Admin Node
    const isFoundingAdmin = user && adminSettings && adminSettings.uid === user.uid;
    const isInternalAdmin = user?.email?.endsWith('@teqbasket.com');
    const hasAdminAuthority = isFoundingAdmin || isInternalAdmin;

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
  }, [settings, adminSettings, loading, pathname, user, router]);

  if (loading) return null;

  return <>{children}</>;
}
