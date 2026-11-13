import React from 'react';
import { redirect } from 'next/navigation';
import { getVerifiedUid } from '@/core/security/server-auth';
import { DashboardLayoutShell } from '@/components/layouts/dashboard-layout-shell';

/**
 * APN Dashboard Root Layout - Server Component
 * 
 * Orchestrates clinical server-side identity verification.
 * The PermissionsProvider is handled in the Root Layout to stabilize cross-portal UI.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const uid = await getVerifiedUid();

  // 1. Resolve Identity
  if (!uid) {
    redirect('/auth/login');
  }

  return (
    <DashboardLayoutShell>
      {children}
    </DashboardLayoutShell>
  );
}
