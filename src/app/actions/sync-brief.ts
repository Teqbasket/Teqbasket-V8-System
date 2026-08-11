
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import * as admin from 'firebase-admin';

/**
 * APN Session Synchronization Highlights
 * Synthesizes meaningful registry deltas since the user's previous session terminus.
 */

const MEANINGFUL_ACTIONS = [
  'PROJECT_CREATE', 
  'PROJECT_ACTIVATE', 
  'PROJECT_COMPLETE_STABILIZED',
  'INVOICE_SETTLEMENT_SUCCESS', 
  'PAYMENT_VERIFY_SUCCESS', 
  'AGREEMENT_SIGN',
  'CLIENT_PROMOTE_ACTIVE', 
  'IDENTITY_VERIFY_APPROVED',
  'INFRASTRUCTURE_NODE_DOWN',
  'TECHNICAL_ARTIFACT_SHARED'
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

export async function getSyncHighlights(uid: string): Promise<{ success: boolean; highlights: SyncHighlight[]; error?: string }> {
  try {
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) throw new Error('Identity not resolved');

    const userData = userDoc.data()!;
    const previousLogin = userData.previousLogin ? (userData.previousLogin as admin.firestore.Timestamp).toDate() : new Date(Date.now() - 86400000); // Default to last 24h

    // 1. Query meaningful logs since previous login
    const logsSnap = await adminDb.collection('auditLogs')
      .where('createdAt', '>', admin.firestore.Timestamp.fromDate(previousLogin))
      .where('action', 'in', MEANINGFUL_ACTIONS)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    if (logsSnap.empty) return { success: true, highlights: [] };

    // 2. Filter by permissions Mesh
    const highlights: SyncHighlight[] = [];
    const isClient = userData.roles?.includes('CLIENT');

    for (const doc of logsSnap.docs) {
      const data = doc.data();
      
      // Client-Side Constriction: Only show highlights linked to their own identity
      if (isClient) {
        // Find if this resource is linked to the client
        // For project events, check if project.clientId === uid
        // For now, we strictly filter by resourceId match or internal knowledge
        // Simple prototype logic: If client, skip unless they own it (Handled by checking common link)
        const isResourceOwned = data.metadata?.clientId === uid || data.resourceId === uid;
        if (!isResourceOwned) continue;
      }

      // Admin Constriction: Verify permission to read specific resource
      const permissionMap: Record<string, any> = {
        projects: APN_PERMISSIONS.PROJECTS_READ,
        clients: APN_PERMISSIONS.CLIENTS_READ,
        invoices: APN_PERMISSIONS.FINANCE_READ,
        agreements: APN_PERMISSIONS.DOCUMENTS_READ,
        domains: APN_PERMISSIONS.DEVOPS_READ
      };

      const requiredPermission = permissionMap[data.resource];
      if (requiredPermission && !isClient) {
        const hasAccess = await verifyPermission(uid, requiredPermission);
        if (!hasAccess) continue;
      }

      highlights.push({
        id: doc.id,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        actorEmail: data.actorEmail,
        timestamp: data.createdAt.toDate(),
        summary: synthesizeSummary(data)
      });
    }

    return { success: true, highlights: highlights.slice(0, 5) }; // Top 5 meaningful events

  } catch (error: any) {
    console.error('[SYNC BRIEF] Failure:', error);
    return { success: false, highlights: [], error: error.message };
  }
}

function synthesizeSummary(data: any): string {
  const action = data.action;
  switch (action) {
    case 'PROJECT_CREATE': return `A new production mission "${data.metadata?.title || 'Unknown'}" was initialized.`;
    case 'PROJECT_COMPLETE_STABILIZED': return `Mission "${data.metadata?.displayId || 'Node'}" reached clinical stabilization.`;
    case 'INVOICE_SETTLEMENT_SUCCESS': return `Capital node ${data.metadata?.amount?.toLocaleString() || ''} USD verified for invoice.`;
    case 'INFRASTRUCTURE_NODE_DOWN': return `Infrastructure anomaly detected: Domain ${data.metadata?.domain} went offline.`;
    case 'AGREEMENT_SIGN': return `Strategic instrument signed and forensic signature recorded.`;
    default: return `${data.actorEmail} executed ${action.toLowerCase().replace(/_/g, ' ')} on ${data.resource}.`;
  }
}
