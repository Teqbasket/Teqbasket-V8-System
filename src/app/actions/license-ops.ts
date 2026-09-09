'use server';

import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getVerifiedUid } from '@/core/security/server-auth';
import { executeSyncMission } from '@/services/license-kernel';

/**
 * APN License Operational Actions
 * 
 * Orchestrates manual retry and management logic for purchase entitlements.
 */

export async function retryEntitlementSyncAction(entitlementId: string) {
  try {
    const uid = await getVerifiedUid();
    if (!uid) throw new Error('Unauthenticated');

    const isAuthorized = await verifyPermission(uid, APN_PERMISSIONS.FINANCE_READ);
    if (!isAuthorized) throw new Error('Unauthorized Access: License Management restricted.');

    const result = await executeSyncMission(entitlementId);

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
