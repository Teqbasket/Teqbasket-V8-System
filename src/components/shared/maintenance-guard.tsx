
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
  const { data: settings, loading } = useDoc(designRef);

  useEffect(() => {
    if (loading || !settings) return;

    const isMaintenanceMode = settings.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    
    // Simple admin check: ends with @teqbasket.com as per security rules
    const isAdminUser = user?.email?.endsWith('@teqbasket.com');

    if (isMaintenanceMode) {
      // Redirect to maintenance if not an admin and not on the admin path
      if (!isMaintenancePage && !isAdminPath && !isAdminUser) {
        router.push('/maintenance');
      }
    } else {
      // If maintenance is OFF, and user is on the maintenance page, redirect HOME
      if (isMaintenancePage) {
        router.push('/');
      }
    }
  }, [settings, loading, pathname, user, router]);

  if (loading) return null;

  return <>{children}</>;
}
