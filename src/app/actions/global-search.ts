'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Global Search Kernel
 * Orchestrates clinical cross-registry queries with identity-based data constriction.
 */

export type SearchResultType = 'CLIENT' | 'PROJECT' | 'TASK' | 'INVOICE' | 'AGREEMENT' | 'BOOKING' | 'DOMAIN';

export interface SearchResult {
  id: string;
  displayId: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  url: string;
  status?: string;
}

export async function executeGlobalSearch(uid: string, queryText: string): Promise<{ success: boolean; results: SearchResult[]; error?: string }> {
  try {
    if (!adminDb) {
      console.warn('[SEARCH KERNEL] Database offline. Returning empty results.');
      return { success: true, results: [] };
    }

    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== uid) throw new Error('Unauthenticated or Identity Mismatch');

    const q = queryText.trim().toLowerCase();
    if (q.length < 2) return { success: true, results: [] };

    const results: SearchResult[] = [];
    const upperQuery = queryText.toUpperCase();

    // 1. Resolve Identity Profile for Isolation Mesh
    const userDoc = await adminDb.collection('users').doc(verifiedUid).get();
    if (!userDoc.exists) return { success: true, results: [] };
    const profile = userDoc.data();
    const isClient = profile?.roles?.includes('CLIENT');

    // 2. Resolve Permissions Mesh
    const [canReadClients, canReadProjects, canReadFinance, canReadDevOps, canReadDocs] = await Promise.all([
      verifyPermission(verifiedUid, APN_PERMISSIONS.CLIENTS_READ),
      verifyPermission(verifiedUid, APN_PERMISSIONS.PROJECTS_READ),
      verifyPermission(verifiedUid, APN_PERMISSIONS.FINANCE_READ),
      verifyPermission(verifiedUid, APN_PERMISSIONS.DEVOPS_READ),
      verifyPermission(verifiedUid, APN_PERMISSIONS.DOCUMENTS_READ)
    ]);

    const searchMesh: Promise<void>[] = [];

    // --- CLIENTS ---
    if (canReadClients && !isClient) {
      searchMesh.push((async () => {
        const snap = await adminDb!.collection('clients')
          .where('isDeleted', '==', false)
          .limit(20).get().catch(() => ({ docs: [] }));
        
        snap.docs.forEach((doc: any) => {
          const d = doc.data();
          if (d.displayId === upperQuery || d.company?.toLowerCase().includes(q) || d.name?.toLowerCase().includes(q)) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'CLIENT',
              title: d.company,
              subtitle: `Liaison: ${d.name}`,
              url: `/dashboard/crm/${doc.id}`,
              status: d.status
            });
          }
        });
      })());
    }

    // --- PROJECTS ---
    if (canReadProjects) {
      searchMesh.push((async () => {
        let baseQuery: any = adminDb!.collection('projects').where('isDeleted', '==', false);
        if (isClient) {
          baseQuery = baseQuery.where('clientId', '==', verifiedUid);
        }

        const snap = await baseQuery.limit(50).get().catch(() => ({ docs: [] }));
        
        snap.docs.forEach((doc: any) => {
          const d = doc.data();
          if (isClient && d.status === 'PLANNING') return;

          if (d.displayId === upperQuery || d.title?.toLowerCase().includes(q)) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'PROJECT',
              title: d.title,
              subtitle: d.description?.substring(0, 60) + '...',
              url: `/dashboard/projects/${doc.id}`,
              status: d.status
            });
          }
        });
      })());
    }

    await Promise.all(searchMesh);

    return { success: true, results: results.sort((a, b) => a.title.localeCompare(b.title)) };

  } catch (error: any) {
    console.error('[SEARCH KERNEL] Execution Error:', error);
    return { success: false, results: [], error: error.message };
  }
}
