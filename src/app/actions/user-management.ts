'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sendEmail } from '@/services/mail';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * APN Privileged User Management Actions
 * Clinical orchestration of identity nodes and privilege escalation.
 */

export async function inviteTeamMember(
  adminUid: string,
  data: { email: string; name: string; designation: string; roles: string[] }
) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  try {
    // Rate limit: 20 invitations per hour per admin IP
    const rateLimit = await checkRateLimit('invite_member', 20, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Invitation threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    // High-entropy secure token for public-facing handshake
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48); // 48-hour clinical window

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 1. Create Invitation Registry Entry
    await adminDb.collection('invitations').doc(token).set({
      email: data.email,
      name: data.name,
      designation: data.designation,
      roles: data.roles,
      token,
      expiresAt: admin.firestore.Timestamp.fromDate(expiry),
      status: 'pending',
      invitedBy: adminUid,
      createdAt: timestamp,
      isDeleted: false,
    });

    // 2. Dispatch Branded Email
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/auth/accept-invite?token=${token}`;
    
    await sendEmail(
      data.email,
      'APN Business OS: Official Team Invitation',
      `Greetings ${data.name},\n\nYou have been invited to join the APN WebWorks Business OS as ${data.designation}.\n\nClick the link below to initialize your identity and access the registry:\n${inviteLink}\n\nThis invitation expires in 48 hours for your security. If you did not expect this, contact the Security Kernel.`
    );

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_INVITE_USER',
      resource: 'invitations',
      resourceId: token,
      status: 'success',
      metadata: { targetEmail: data.email }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[ADMIN OPS] Invite Error:', error);
    return { success: false, error: error.message };
  }
}

export async function verifyInviteToken(token: string) {
  try {
    // Brute force protection on token verification
    const rateLimit = await checkRateLimit('verify_token', 10, 60);
    if (!rateLimit.allowed) throw new Error('Security Protocol: Too many verification attempts.');

    if (!token || token.length < 32) return { valid: false, error: 'Malformed invitation node.' };

    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    
    if (!inviteDoc.exists) return { valid: false, error: 'Invalid invitation token.' };
    
    const data = inviteDoc.data()!;
    if (data.status !== 'pending') return { valid: false, error: 'Invitation has already been utilized.' };
    
    const expiresAt = (data.expiresAt as admin.firestore.Timestamp).toDate();
    if (new Date() > expiresAt) return { valid: false, error: 'Invitation has reached its temporal terminus (expired).' };

    return { valid: true, data };
  } catch (error: any) {
    return { valid: false, error: error.message || 'Security Kernel Handshake Timeout' };
  }
}

export async function finalizeOnboarding(token: string, password: string) {
  const inviteResult = await verifyInviteToken(token);
  if (!inviteResult.valid) throw new Error(inviteResult.error);

  const inviteData = inviteResult.data!;
  const isClient = inviteData.roles?.includes('CLIENT');

  try {
    // 1. Create Firebase Auth Node
    const authUser = await adminAuth.createUser({
      email: inviteData.email,
      displayName: inviteData.name,
      password: password,
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 2. Initialize Identity Mesh
    await adminDb.collection('users').doc(authUser.uid).set({
      uid: authUser.uid,
      email: inviteData.email,
      roles: inviteData.roles,
      permissions: [],
      status: 'active', // Clients are active immediately, staff pending approval
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

    // 3. Initialize Staff Registry only if NOT a client
    if (!isClient) {
      await adminDb.collection('staff_members').doc(authUser.uid).set({
        uid: authUser.uid,
        email: inviteData.email,
        name: inviteData.name,
        designation: inviteData.designation,
        roles: inviteData.roles,
        status: 'pending_approval',
        failedAttempts: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false,
      });

      // Staff status remains pending_approval
      await adminDb.collection('users').doc(authUser.uid).update({ status: 'pending_approval' });
    }

    // 4. Mark Invite as Stabilized (Invalidate Token)
    await adminDb.collection('invitations').doc(token).update({
      status: 'stabilized',
      stabilizedAt: timestamp,
      targetUid: authUser.uid
    });

    await logAuditEvent({
      actorUid: authUser.uid,
      actorEmail: inviteData.email,
      action: 'USER_ACCEPT_INVITE',
      resource: 'users',
      resourceId: authUser.uid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[AUTH OPS] Onboarding Error:', error);
    return { success: false, error: error.message };
  }
}

export async function approveStaffMember(adminUid: string, targetUid: string) {
  const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_APPROVE_USER',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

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
      password: crypto.randomBytes(16).toString('hex'), // Initial secure temp password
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
