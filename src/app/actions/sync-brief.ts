'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Session Synchronization Highlights
 * 
 * Hardened for restricted workstation environments.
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

    const highlights: SyncHighlight[] = [];
    const isClient = userData.roles?.includes('CLIENT');

    for (const doc of logsSnap.docs) {
      const data = doc.data();
      
      if (isClient) {
        if (data.resource === 'projects') {
          const prjDoc = await adminDb.collection('projects').doc(data.resourceId).get();
          if (!prjDoc.exists || prjDoc.data()?.clientId !== verifiedUid || prjDoc.data()?.status === 'PLANNING') {
            continue;
          }
        } else if (data.metadata?.clientId !== verifiedUid && data.resourceId !== verifiedUid) {
          continue;
        }
      }

      highlights.push({
        id: doc.id,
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
