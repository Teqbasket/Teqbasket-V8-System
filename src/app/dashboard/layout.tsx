import React from 'react';
import { redirect } from 'next/navigation';
import { getVerifiedUid } from '@/core/security/server-auth';
import { DashboardLayoutShell } from '@/components/layouts/dashboard-layout-shell';

/**
 * APN Dashboard Root Layout - Server Component
 * 
 * Orchestrates clinical server-side identity verification.
 * Recalibrated for unified path-based routing on a single host.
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
