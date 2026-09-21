import React from 'react';
import { redirect } from 'next/navigation';
import { getVerifiedUid } from '@/core/security/server-auth';
import { DashboardLayoutShell } from '@/components/layouts/dashboard-layout-shell';
import { PermissionsProvider } from '@/components/permissions-provider';

/**
 * APN Dashboard Root Layout - Server Component
 * 
 * Orchestrates clinical server-side identity verification.
 * Recalibrated to wrap the client tree with the PermissionsProvider for performance optimization.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const uid = await getVerifiedUid();

  // 1. Resolve Identity
  if (!uid) {
    redirect('/auth/login');
  }

  return (
    <PermissionsProvider>
      <DashboardLayoutShell>
        {children}
      </DashboardLayoutShell>
    </PermissionsProvider>
  );
}
