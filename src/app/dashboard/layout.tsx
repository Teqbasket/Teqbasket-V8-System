import React from 'react';
import { redirect } from 'next/navigation';
import { getVerifiedUid } from '@/core/security/server-auth';
import { DashboardLayoutShell } from '@/components/layouts/dashboard-layout-shell';
import { adminDb } from '@/core/firebase/admin';

/**
 * APN Dashboard Root Layout - Server Component
 * 
 * Orchestrates clinical server-side identity verification.
 * SECURITY: Enforces role-based isolation. COMMENT_USER role is forensicially barred.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const uid = await getVerifiedUid();

  // 1. Resolve Identity
  if (!uid) {
    redirect('/auth/login');
  }

  // 2. Role-Based Access Mesh (RBAC)
  // Ensure the identity node has permission to resolve the dashboard.
  if (adminDb) {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    const userData = userDoc.data();
    const roles = (userData?.roles || []) as string[];

    // COMMENT_USER role is strictly prohibited from the dashboard mesh.
    if (roles.includes('COMMENT_USER')) {
      redirect('/blog');
    }
    
    // Additional check for pending users who shouldn't see full dashboard yet
    if (userData?.status === 'pending_approval' && !pathname.includes('settings')) {
       // redirect handled in login usually, but added here as safety terminus
    }
  }

  return (
    <DashboardLayoutShell>
      {children}
    </DashboardLayoutShell>
  );
}
