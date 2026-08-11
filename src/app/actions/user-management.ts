'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import * as admin from 'firebase-admin';

/**
 * APN Privileged User Management Actions
 * Clinical orchestration of identity nodes and privilege escalation.
 */

export async function createUserNode(
  adminUid: string,
  data: { email: string; name: string; designation: string; roles: string[] }
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  try {
    // 1. Create in Firebase Auth
    const authUser = await adminAuth.createUser({
      email: data.email,
      displayName: data.name,
      password: Math.random().toString(36).slice(-12), // Initial temp password
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 2. Initialize Identity Mesh (users)
    await adminDb.collection('users').doc(authUser.uid).set({
      uid: authUser.uid,
      email: data.email,
      roles: data.roles,
      permissions: [],
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

    // 3. Initialize Staff Registry (profile)
    await adminDb.collection('staff_members').doc(authUser.uid).set({
      uid: authUser.uid,
      email: data.email,
      name: data.name,
      designation: data.designation,
      roles: data.roles,
      status: 'active',
      failedAttempts: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_CREATE_USER',
      resource: 'users',
      resourceId: authUser.uid,
      status: 'success',
      payload: { after: data }
    });

    return { success: true, uid: authUser.uid };
  } catch (error: any) {
    console.error('[ADMIN OPS] Create User Error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateUserRoles(
  adminUid: string, 
  targetUid: string, 
  roles: string[]
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const userRef = adminDb.collection('users').doc(targetUid);
    const staffRef = adminDb.collection('staff_members').doc(targetUid);
    
    const oldUser = await userRef.get();
    const oldRoles = oldUser.exists ? oldUser.data()?.roles : [];

    const batch = adminDb.batch();
    batch.update(userRef, { roles, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    batch.update(staffRef, { roles, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_UPDATE_ROLES',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      payload: { before: { roles: oldRoles }, after: { roles } }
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
    const userRef = adminDb.collection('users').doc(targetUid);
    const oldUser = await userRef.get();
    const oldPerms = oldUser.exists ? oldUser.data()?.permissions : [];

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
      payload: { before: { permissions: oldPerms }, after: { permissions } }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deactivateUserNode(adminUid: string, targetUid: string) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_LOCK);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'suspended', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'suspended', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_DEACTIVATE_USER',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reactivateUserNode(adminUid: string, targetUid: string) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UNLOCK);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_REACTIVATE_USER',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
