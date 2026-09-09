
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { isValidAPNId } from '@/lib/id-generator';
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

export async function executeGlobalSearch(uid: string, query: string): Promise<{ success: boolean; results: SearchResult[]; error?: string }> {
  try {
    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== uid) throw new Error('Unauthenticated or Identity Mismatch');

    if (!adminDb) return { success: true, results: [] };

    const q = query.trim().toLowerCase();
    if (q.length < 2) return { success: true, results: [] };

    const results: SearchResult[] = [];
    const upperQuery = query.toUpperCase();

    // 1. Resolve Identity Profile for Isolation Mesh
    const userDoc = await adminDb.collection('users').doc(verifiedUid).get();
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
        if (!adminDb) return;
        const snap = await adminDb.collection('clients')
          .where('isDeleted', '==', false)
          .limit(20).get();
        
        snap.docs.forEach(doc => {
          const d = doc.data();
          if (d.displayId === upperQuery || d.company.toLowerCase().includes(q) || d.name.toLowerCase().includes(q)) {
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
        if (!adminDb) return;
        let baseQuery = adminDb.collection('projects').where('isDeleted', '==', false);
        
        // Client Isolation: Filter by clientId and exclude PLANNING status
        if (isClient) {
          baseQuery = baseQuery.where('clientId', '==', verifiedUid);
        }

        const snap = await baseQuery.limit(50).get();
        
        snap.docs.forEach(doc => {
          const d = doc.data();
          if (isClient && d.status === 'PLANNING') return; // Double protection

          if (d.displayId === upperQuery || d.title.toLowerCase().includes(q)) {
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

      // --- TASKS ---
      searchMesh.push((async () => {
        if (!adminDb) return;
        const snap = await adminDb.collection('tasks')
          .where('isDeleted', '==', false)
          .limit(50).get();
        
        for (const doc of snap.docs) {
          const d = doc.data();
          if (isClient) {
            const prjDoc = await adminDb.collection('projects').doc(d.projectId).get();
            const prj = prjDoc.data();
            if (prj?.clientId !== verifiedUid || prj?.status === 'PLANNING') continue;
          }

          if (d.displayId === upperQuery || d.title.toLowerCase().includes(q)) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'TASK',
              title: d.title,
              subtitle: `Priority: ${d.priority}`,
              url: `/dashboard/projects/${d.projectId}`,
              status: d.status
            });
          }
        }
      })());
    }

    // --- FINANCES (INVOICES) ---
    if (canReadFinance) {
      searchMesh.push((async () => {
        if (!adminDb) return;
        let baseQuery = adminDb.collection('invoices').where('isDeleted', '==', false);
        if (isClient) {
          baseQuery = baseQuery.where('clientId', '==', verifiedUid);
        }

        const snap = await baseQuery.limit(20).get();
        
        snap.docs.forEach(doc => {
          const d = doc.data();
          if (d.displayId === upperQuery) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'INVOICE',
              title: `Invoice ${d.displayId}`,
              subtitle: `Total: $${d.total.toLocaleString()}`,
              url: `/dashboard/finances/invoices/${doc.id}`,
              status: d.status
            });
          }
        });
      })());
    }

    // --- AGREEMENTS ---
    if (canReadDocs) {
      searchMesh.push((async () => {
        if (!adminDb) return;
        let baseQuery = adminDb.collection('agreements').where('isDeleted', '==', false);
        if (isClient) {
          baseQuery = baseQuery.where('clientId', '==', verifiedUid);
        }

        const snap = await baseQuery.limit(20).get();
        
        snap.docs.forEach(doc => {
          const d = doc.data();
          if (d.displayId === upperQuery || d.title.toLowerCase().includes(q)) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'AGREEMENT',
              title: d.title,
              subtitle: `Registry Node`,
              url: `/dashboard/agreements/${doc.id}`,
              status: d.status
            });
          }
        });
      })());
    }

    // --- BOOKINGS (Admin Only) ---
    if (!isClient) {
      searchMesh.push((async () => {
        if (!adminDb) return;
        const snap = await adminDb.collection('bookings')
          .where('isDeleted', '==', false)
          .limit(20).get();
        
        snap.docs.forEach(doc => {
          const d = doc.data();
          if (d.displayId === upperQuery || d.name?.toLowerCase().includes(q) || d.company?.toLowerCase().includes(q)) {
            results.push({
              id: doc.id,
              displayId: d.displayId,
              type: 'BOOKING',
              title: d.company || d.name,
              subtitle: `Service ID: ${d.serviceId || 'Discovery'}`,
              url: `/dashboard/bookings`,
              status: d.status
            });
          }
        });
      })());
    }

    await Promise.all(searchMesh);

    // Final Sort: IDs first, then by title
    const sorted = results.sort((a, b) => {
      if (a.displayId === upperQuery) return -1;
      if (b.displayId === upperQuery) return 1;
      return a.title.localeCompare(b.title);
    });

    return { success: true, results: sorted };

  } catch (error: any) {
    console.error('[SEARCH KERNEL] Execution Error:', error);
    return { success: false, results: [], error: error.message };
  }
}
