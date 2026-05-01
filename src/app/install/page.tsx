'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * @fileOverview Decommissioned installation node.
 * Automatically redirects to the home page as the platform is now live.
 */
export default function RemovedInstallPage() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null;
}
