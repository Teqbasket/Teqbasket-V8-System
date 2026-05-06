'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * @fileOverview MaintenanceGuard with optimized redirection logic and admin authority overrides.
 */
export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [hasTimedOut, setHasTimedOut] = useState(false);
  
  // Publicly accessible design settings (contains maintenance status)
  const designRef = useMemoFirebase(() => db ? doc(db, "settings", "design") : null, [db]);
  
  // Staff member check for admin authority
  const staffRef = useMemoFirebase(() => (db && user) ? doc(db, 'staff_members', user.uid) : null, [db, user]);
  
  const { data: settings, isLoading: loadingDesign } = useDoc(designRef);
  const { data: staffMember, isLoading: loadingStaff } = useDoc(staffRef);

  // Safety Timeout: Don't let the guard block the UI indefinitely if Firestore is slow.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (loadingDesign) setHasTimedOut(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [loadingDesign]);

  useEffect(() => {
    // If we are still loading critical data and haven't timed out, wait.
    if (loadingDesign && !hasTimedOut) return;

    const isMaintenanceMode = settings?.maintenanceMode === true;
    const isMaintenancePage = pathname === '/maintenance';
    const isAdminPath = pathname.startsWith('/admin');
    const isPortalPath = pathname.startsWith('/portal');
    
    // Check if the current user is a registered Admin Node
    const isFoundingAdmin = user?.email === 'teqbasketcanada@gmail.com';
    const isInternalStaff = !!staffMember;
    const hasAdminAuthority = isFoundingAdmin || isInternalStaff;

    // Redirection Logic
    if (isMaintenanceMode) {
      // If maintenance is ON and user is NOT an admin and NOT on the maintenance page, redirect them.
      if (!isMaintenancePage && !isAdminPath && !hasAdminAuthority) {
        router.replace('/maintenance');
        return;
      }
      // If maintenance is ON and user HAS admin authority but is stuck on the maintenance page, let them in.
      if (hasAdminAuthority && isMaintenancePage) {
        router.replace('/');
        return;
      }
    } else {
      // If maintenance is OFF and user is on the maintenance page, send them back home.
      if (isMaintenancePage) {
        router.replace('/');
        return;
      }
    }
  }, [settings, staffMember, loadingDesign, hasTimedOut, pathname, user, router]);

  // Hide site while making the critical decision if maintenance is likely active
  if (loadingDesign && !hasTimedOut && pathname !== '/maintenance') {
    return null; 
  }

  return <>{children}</>;
}