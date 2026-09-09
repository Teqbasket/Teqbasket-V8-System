import React from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPortalByHostname, PORTALS } from '@/core/config/portals';
import { env } from '@/core/config/env';
import { getVerifiedUid } from '@/core/security/server-auth';
import { verifyPermission } from '@/core/security/server-permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { adminDb } from '@/core/firebase/admin';
import { DashboardLayoutShell } from '@/components/layouts/dashboard-layout-shell';

/**
 * APN Dashboard Root Layout - Server Component
 * 
 * Orchestrates clinical server-side permission auditing tied to the active portal hostname.
 * Ensures that hostname selection is strictly tied to verified identity rights.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const hostname = headerList.get('host');
  const uid = await getVerifiedUid();

  // 1. Resolve Identity
  if (!uid) {
    redirect('/auth/login');
  }

  // 2. Resolve Active Portal from Host Node
  const portal = getPortalByHostname(hostname, env.NEXT_PUBLIC_ROOT_DOMAIN);

  if (!portal || portal.key === 'ROOT') {
    /**
     * UNKNOWN HOST OR APEX ACCESS:
     * Accessing the dashboard mesh via an unrecognized host or directly through the apex 
     * without a rewrite is permitted if they are authenticated, but we prefer specific 
     * portal subdomains for staff.
     */
    if (!portal) {
      /**
       * STABILIZATION REDIRECT:
       * During development (localhost), we avoid hardcoded production URLs 
       * to prevent unauthorized cross-domain navigation.
       */
      const isProd = process.env.NODE_ENV === 'production';
      const rootUrl = isProd 
        ? `https://${env.NEXT_PUBLIC_ROOT_DOMAIN}/dashboard`
        : '/dashboard';
        
      redirect(rootUrl);
    }
  }

  // 3. Clinical Permission Audit
  if (portal && portal.requiredPermission) {
    const isAuthorized = await verifyPermission(uid, portal.requiredPermission);

    if (!isAuthorized) {
      // Resolve Email for Forensic Audit
      if (adminDb) {
        try {
          const userDoc = await adminDb.collection('users').doc(uid).get();
          const email = userDoc.data()?.email || 'unknown-identity';

          // Forensic Security Audit Entry
          await logAuditEvent({
            actorUid: uid,
            actorEmail: email,
            action: 'PORTAL_ACCESS_DENIED',
            resource: 'portal',
            resourceId: portal.key,
            status: 'failure',
            metadata: { 
              hostname, 
              requiredPermission: portal.requiredPermission,
              attemptedPortal: portal.label 
            }
          });
        } catch (e) {
          console.warn('[SECURITY] Audit logging failed.');
        }
      }

      /**
       * AUTHORIZATION Terminus:
       * Reject access and redirect to the general hub.
       */
      redirect('/dashboard');
    }
  }

  return (
    <DashboardLayoutShell>
      {children}
    </DashboardLayoutShell>
  );
}
