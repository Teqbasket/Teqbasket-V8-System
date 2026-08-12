'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sendEmail } from '@/services/mail';
import { stabilizeHREmployeeProfile } from '@/app/actions/hr-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * APN Privileged User Management Actions
 * Clinical orchestration of identity nodes and privilege escalation.
 */

/**
 * Programmatic Bootstrap Node
 * Only accessible if zero administrators exist in the registry.
 * This establishes the master SUPER_ADMIN node.
 */
export async function bootstrapFirstAdmin(data: { email: string; name: string; password: string }) {
  try {
    // 1. Forensic Integrity Check: Verify Admin Services are initialized
    if (!adminDb || !adminAuth) {
      throw new Error('Registry Gateway Offline: Firebase Admin credentials are not stabilized in this environment.');
    }

    // 2. Lockout Check: Only allow if no SUPER_ADMIN exists in the registry
    const existingAdmin = await adminDb.collection('users')
      .where('roles', 'array-contains', 'SUPER_ADMIN')
      .limit(1)
      .get();

    if (!existingAdmin.empty) {
      throw new Error('System already initialized. Master Node already stabilized in registry.');
    }

    let uid: string;

    // 3. Resolve or Create Auth Identity
    try {
      const existingAuth = await adminAuth.getUserByEmail(data.email);
      uid = existingAuth.uid;
      
      // Update password if provided for existing user
      if (data.password) {
        await adminAuth.updateUser(uid, { password: data.password, displayName: data.name });
      }
    } catch (e: any) {
      // Handle both string and numeric codes for cross-environment robustness
      // Status 5 is NOT_FOUND in gRPC
      if (e.code === 'auth/user-not-found' || e.code === 5 || e.message?.includes('not found')) {
        const authUser = await adminAuth.createUser({
          email: data.email,
          displayName: data.name,
          password: data.password,
          emailVerified: true
        });
        uid = authUser.uid;
      } else {
        throw e;
      }
    }

    if (!uid) throw new Error('Identity stabilization failed: No UID resolved.');

    // 4. Assign Highly Restricted Super Admin Custom Claims
    await adminAuth.setCustomUserClaims(uid, { 
      admin: true, 
      superadmin: true,
      role: 'SUPER_ADMIN'
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    // 5. Stabilize Identity Mesh (users) - Use SET with MERGE to prevent 5 NOT_FOUND
    const userRef = adminDb.collection('users').doc(uid);
    batch.set(userRef, {
      uid,
      email: data.email,
      roles: ['SUPER_ADMIN'],
      permissions: [],
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    }, { merge: true });

    // 6. Stabilize Staff Registry (staff_members) - Use SET with MERGE to prevent 5 NOT_FOUND
    const staffRef = adminDb.collection('staff_members').doc(uid);
    batch.set(staffRef, {
      uid,
      email: data.email,
      name: data.name,
      designation: 'Master Admin',
      roles: ['SUPER_ADMIN'],
      status: 'active',
      failedAttempts: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    }, { merge: true });

    await batch.commit();

    // 7. Automatic HR Stabilization
    // This function now uses set/merge to prevent NOT_FOUND
    await stabilizeHREmployeeProfile(uid, {
      email: data.email,
      name: data.name,
      designation: 'Master Admin'
    });

    // 8. Forensic Logging
    await logAuditEvent({
      actorUid: uid,
      actorEmail: data.email,
      action: 'SYSTEM_BOOTSTRAP_COMPLETE',
      resource: 'global',
      resourceId: 'kernel',
      status: 'success',
      metadata: { method: 'DIRECT_BOOTSTRAP', claims: 'SUPER_ADMIN' }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[BOOTSTRAP KERNEL] Failure:', error.message);
    // Explicitly identify which registry path might be failing
    return { 
      success: false, 
      error: `Bootstrap Anomaly (Code ${error.code || 'UNKNOWN'}): ${error.message}` 
    };
  }
}

/**
 * Clinical Promotion Utility
 * Upgrades an existing user to SUPER_ADMIN.
 */
export async function promoteExistingUserToAdmin(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized Access Attempt: Role Escalation');

    await adminAuth.setCustomUserClaims(targetUid, { admin: true, superadmin: true });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    const userRef = adminDb.collection('users').doc(targetUid);
    const staffRef = adminDb.collection('staff_members').doc(targetUid);

    batch.set(userRef, { 
      roles: admin.firestore.FieldValue.arrayUnion('SUPER_ADMIN'),
      updatedAt: timestamp 
    }, { merge: true });

    batch.set(staffRef, { 
      roles: admin.firestore.FieldValue.arrayUnion('SUPER_ADMIN'),
      updatedAt: timestamp 
    }, { merge: true });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_PROMOTION',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      metadata: { role: 'SUPER_ADMIN' }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function inviteTeamMember(
  adminUid: string,
  data: { email: string; name: string; designation: string; roles: string[] }
) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  try {
    const rateLimit = await checkRateLimit('invite_member', 20, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Invitation threshold reached. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48);

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection('invitations').doc(token).set({
      email: data.email,
      name: data.name,
      designation: data.description || data.designation,
      roles: data.roles,
      token,
      expiresAt: admin.firestore.Timestamp.fromDate(expiry),
      status: 'pending',
      invitedBy: verifiedAdminUid,
      createdAt: timestamp,
      isDeleted: false,
    });

    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/auth/accept-invite?token=${token}`;
    
    await sendEmail(
      data.email,
      'APN Business OS: Official Team Invitation',
      `Greetings ${data.name},\n\nYou have been invited to join the APN WebWorks Business OS as ${data.designation}.\n\nClick the link below to initialize your identity and access the registry:\n${inviteLink}\n\nThis invitation expires in 48 hours for your security.`
    );

    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_INVITE_USER',
      resource: 'invitations',
      resourceId: token,
      status: 'success',
      metadata: { targetEmail: data.email }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function verifyInviteToken(token: string) {
  try {
    const rateLimit = await checkRateLimit('verify_token', 10, 60);
    if (!rateLimit.allowed) throw new Error('Security Protocol: Too many verification attempts.');

    if (!token || token.length < 32) return { valid: false, error: 'Malformed invitation node.' };

    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) return { valid: false, error: 'Invalid invitation token.' };
    
    const data = inviteDoc.data()!;
    if (data.status !== 'pending') return { valid: false, error: 'Invitation utilized.' };
    
    const expiresAt = (data.expiresAt as admin.firestore.Timestamp).toDate();
    if (new Date() > expiresAt) return { valid: false, error: 'Invitation expired.' };

    return { valid: true, data };
  } catch (error: any) {
    return { valid: false, error: error.message };
  }
}

export async function finalizeOnboarding(token: string, password: string) {
  const inviteResult = await verifyInviteToken(token);
  if (!inviteResult.valid) throw new Error(inviteResult.error);

  const inviteData = inviteResult.data!;
  const isClient = inviteData.roles?.includes('CLIENT');

  try {
    const authUser = await adminAuth.createUser({
      email: inviteData.email,
      displayName: inviteData.name,
      password: password,
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await adminDb.collection('users').doc(authUser.uid).set({
      uid: authUser.uid,
      email: inviteData.email,
      roles: inviteData.roles,
      permissions: [],
      status: isClient ? 'active' : 'pending_approval',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });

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

      // --- AUTOMATIC HR STABILIZATION ---
      await stabilizeHREmployeeProfile(authUser.uid, inviteData);
    }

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
    return { success: false, error: error.message };
  }
}

export async function approveStaffMember(adminUid: string, targetUid: string) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    
    // Check for HR Profile and finalize onboarding state
    const hrRef = adminDb.collection('hr_employees').doc(targetUid);
    const hrDoc = await hrRef.get();
    if (hrDoc.exists) {
      batch.set(hrRef, { onboardingStatus: 'COMPLETED', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    
    await batch.commit();

    await logAuditEvent({
      actorUid: verifiedAdminUid,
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
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized Access Attempt');

  const isClient = data.roles.includes('CLIENT');

  try {
    const authUser = await adminAuth.createUser({
      email: data.email,
      displayName: data.name,
      password: crypto.randomBytes(16).toString('hex'),
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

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

    if (!isClient) {
      await adminDb.collection('staff_members').doc(authUser.uid).set({
        uid: authUser.uid,
        email: data.email,
        name: data.name,
        designation: data.description,
        roles: data.roles,
        status: 'active',
        failedAttempts: 0,
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false,
      });

      // --- AUTOMATIC HR STABILIZATION ---
      await stabilizeHREmployeeProfile(authUser.uid, data);
    }

    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail: 'system-admin',
      action: 'ADMIN_CREATE_USER',
      resource: 'users',
      resourceId: authUser.uid,
      status: 'success',
      payload: { after: data }
    });

    return { success: true, uid: authUser.uid };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserRoles(
  adminUid: string, 
  targetUid: string, 
  roles: string[]
) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const userRef = adminDb.collection('users').doc(targetUid);
    const staffRef = adminDb.collection('staff_members').doc(targetUid);
    const hrRef = adminDb.collection('hr_employees').doc(targetUid);
    
    const oldUser = await userRef.get();
    const oldRoles = oldUser.exists ? oldUser.data()?.roles : [];

    const batch = adminDb.batch();
    batch.set(userRef, { roles, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    batch.set(staffRef, { roles, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    
    const hrDoc = await hrRef.get();
    if (hrDoc.exists) {
      batch.set(hrRef, { role: roles[0] || 'AGENT', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    
    await batch.commit();

    await logAuditEvent({
      actorUid: verifiedAdminUid,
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
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_UPDATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const userRef = adminDb.collection('users').doc(targetUid);
    const oldUser = await userRef.get();
    const oldPerms = oldUser.exists ? oldUser.data()?.permissions : [];

    await userRef.set({
      permissions,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    await logAuditEvent({
      actorUid: verifiedAdminUid,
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
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_LOCK);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.set(adminDb.collection('users').doc(targetUid), { status: 'suspended', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    batch.set(adminDb.collection('staff_members').doc(targetUid), { status: 'suspended', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    
    const hrRef = adminDb.collection('hr_employees').doc(targetUid);
    const hrDoc = await hrRef.get();
    if (hrDoc.exists) {
      batch.set(hrRef, { contractStatus: 'TERMINATED', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    
    await batch.commit();

    await logAuditEvent({
      actorUid: verifiedAdminUid,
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
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid || verifiedAdminUid !== adminUid) throw new Error('Unauthenticated');

  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_UNLOCK);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const batch = adminDb.batch();
    batch.set(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    batch.set(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    
    const hrRef = adminDb.collection('hr_employees').doc(targetUid);
    const hrDoc = await hrRef.get();
    if (hrDoc.exists) {
      batch.set(hrRef, { contractStatus: 'ACTIVE', updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    
    await batch.commit();

    await logAuditEvent({
      actorUid: verifiedAdminUid,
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
