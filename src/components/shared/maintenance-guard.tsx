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
  
  // Staff member check for admin authority
  const staffRef = useMemoFirebase(() => (db && user) ? doc(db, 'staff_members', user.uid) : null, [db, user]);
  
  const { data: settings, loading: loadingDesign } = useDoc(designRef);
  const { data: staffMember, loading: loadingStaff } = useDoc(staffRef);

  useEffect(() => {
    if (loadingDesign || !settings) return;

    const isMaintenanceMode = settings.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    
    // Check if the current user is a registered Admin Node or in the staff collection
    const isFoundingAdmin = user?.email === 'teqbasketcanada@gmail.com';
    const isInternalStaff = user?.email?.endsWith('@teqbasket.com') || !!staffMember;
    
    const hasAdminAuthority = isFoundingAdmin || isInternalStaff;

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
  }, [settings, staffMember, loadingDesign, pathname, user, router]);

  return <>{children}</>;
}