
'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import * as admin from 'firebase-admin';

/**
 * APN Privileged User Management Actions
 */

export async function updateUserRoles(
  adminUid: string, 
  targetUid: string, 
  roles: string[]
) {
  // 1. Verify Super Admin Authority
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  try {
    await adminDb.collection('users').doc(targetUid).update({
      roles,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 2. Log Administrative Audit
    await adminDb.collection('auditLogs').add({
      uid: adminUid,
      targetUid,
      action: 'ADMIN_UPDATE_ROLES',
      metadata: { roles },
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserPermissions(
  adminUid: string, 
  targetUid: string, 
  permissions: string[]
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    await adminDb.collection('users').doc(targetUid).update({
      permissions,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await adminDb.collection('auditLogs').add({
      uid: adminUid,
      targetUid,
      action: 'ADMIN_UPDATE_PERMISSION_OVERRIDES',
      metadata: { permissions },
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createPermissionGroup(
  adminUid: string,
  name: string,
  permissions: string[]
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const groupRef = adminDb.collection('permissionGroups').doc();
    await groupRef.set({
      name,
      permissions,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true, id: groupRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
