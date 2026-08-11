'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Privileged User Management Actions
 */

export async function updateUserRoles(
  adminUid: string, 
  targetUid: string, 
  roles: string[]
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  try {
    const userRef = adminDb.collection('users').doc(targetUid);
    const userDoc = await userRef.get();
    const oldRoles = userDoc.exists ? userDoc.data()?.roles : [];

    await userRef.update({
      roles,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // High-Fidelity Audit
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin', // Ideally get from a lookup if needed
      action: 'ADMIN_UPDATE_ROLES',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      payload: {
        before: { roles: oldRoles },
        after: { roles }
      }
    });

    return { success: true };
  } catch (error: any) {
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UPDATE_ROLES',
      resource: 'users',
      resourceId: targetUid,
      status: 'failure',
      metadata: { error: error.message }
    });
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
    const userRef = adminDb.collection('users').doc(targetUid);
    const userDoc = await userRef.get();
    const oldPerms = userDoc.exists ? userDoc.data()?.permissions : [];

    await userRef.update({
      permissions,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UPDATE_PERMISSION_OVERRIDES',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      payload: {
        before: { permissions: oldPerms },
        after: { permissions }
      }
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

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_CREATE_PERMISSION_GROUP',
      resource: 'permissionGroups',
      resourceId: groupRef.id,
      status: 'success',
      payload: { after: { name, permissions } }
    });

    return { success: true, id: groupRef.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
