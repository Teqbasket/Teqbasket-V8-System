'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Session Synchronization Highlights
 * 
 * Performance Optimized: Resolves project metadata in a single batch query (O(1) instead of O(N)).
 */

const MEANINGFUL_ACTIONS = [
  'PROJECT_CREATE', 
  'PROJECT_ACTIVATE', 
  'PROJECT_STABILIZED',
  'PAYMENT_RECEIVED', 
  'AGREEMENT_SIGN'
];

export interface SyncHighlight {
  id: string;
  action: string;
  resource: string;
  resourceId: string;
  actorEmail: string;
  timestamp: Date;
  summary: string;
}

export async function getSyncHighlights(uid: string): Promise<{ success: boolean; highlights: SyncHighlight[] }> {
  try {
    if (!adminDb) return { success: true, highlights: [] };

    const verifiedUid = await getVerifiedUid();
    if (!verifiedUid || verifiedUid !== uid) throw new Error('Unauthorized');

    const userDoc = await adminDb.collection('users').doc(verifiedUid).get();
    if (!userDoc.exists) throw new Error('Identity not resolved');

    const userData = userDoc.data()!;
    const previousLogin = userData.previousLogin 
      ? (userData.previousLogin as admin.firestore.Timestamp).toDate() 
      : new Date(Date.now() - 86400000);

    const logsSnap = await adminDb.collection('auditLogs')
      .where('createdAt', '>', admin.firestore.Timestamp.fromDate(previousLogin))
      .where('action', 'in', MEANINGFUL_ACTIONS)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get()
      .catch(() => ({ docs: [] }));

    const rawLogs = logsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    
    // --- PERFORMANCE OPTIMIZATION: BATCH RESOLUTION ---
    // Identify all projects that need to be forensicially verified for ownership
    const projectIds = Array.from(new Set(
      rawLogs
        .filter((l: any) => l.resource === 'projects')
        .map((l: any) => l.resourceId)
    ));

    const projectsMap = new Map();
    if (projectIds.length > 0) {
      const projectsSnap = await adminDb.collection('projects')
        .where(admin.firestore.FieldPath.documentId(), 'in', projectIds)
        .get();
      projectsSnap.docs.forEach(d => projectsMap.set(d.id, d.data()));
    }

    const highlights: SyncHighlight[] = [];
    const isClient = userData.roles?.includes('CLIENT');

    for (const data of rawLogs) {
      if (isClient) {
        if (data.resource === 'projects') {
          const prjData = projectsMap.get(data.resourceId);
          if (!prjData || prjData.clientId !== verifiedUid || prjData.status === 'PLANNING') {
            continue;
          }
        } else if (data.metadata?.clientId !== verifiedUid && data.resourceId !== verifiedUid) {
          continue;
        }
      }

      highlights.push({
        id: data.id,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        actorEmail: data.actorEmail,
        timestamp: data.createdAt?.toDate() || new Date(),
        summary: synthesizeSummary(data)
      });
    }

    return { success: true, highlights: highlights.slice(0, 5) };
  } catch (error) {
    console.warn('[SYNC BRIEF] Registry sync interrupted.');
    return { success: false, highlights: [] };
  }
}

function synthesizeSummary(data: any): string {
  switch (data.action) {
    case 'PROJECT_CREATE': return `A new production mission "${data.metadata?.title || 'Unknown'}" was initialized.`;
    case 'PROJECT_STABILIZED': return `Mission reached clinical stabilization.`;
    case 'PAYMENT_RECEIVED': return `Capital node settlement verified.`;
    case 'AGREEMENT_SIGN': return `Strategic instrument signed and forensic signature recorded.`;
    default: return `Operational update synchronized for ${data.resource}.`;
  }
}
