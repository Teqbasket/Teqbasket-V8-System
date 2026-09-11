'use server';

import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getVerifiedUid } from '@/core/security/server-auth';
import { executeSyncMission } from '@/services/license-kernel';
import { logAuditEvent } from '@/core/security/audit-kernel';

/**
 * APN License Operational Actions
 * 
 * Orchestrates manual retry and reconciliation logic for purchase entitlements.
 */

export async function retryEntitlementSyncAction(entitlementId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.FINANCE_READ);
    if (!isAuthorized) throw new Error('Unauthorized Access: License Management restricted.');

    // Execute Technical Mission
    const result = await executeSyncMission(entitlementId);

    // Forensic Audit: Record who initiated the manual retry
    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'staff-officer', // In production, resolve real email from UID
      action: 'LICENSE_SYNC_RETRY',
      resource: 'purchase_entitlements',
      resourceId: entitlementId,
      status: result.success ? 'success' : 'failure',
      metadata: { error: result.error || null }
    });

    if (result.success) {
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error: any) {
    console.error('[LICENSE OPS] Retry Error:', error.message);
    return { success: false, error: error.message };
  }
}
