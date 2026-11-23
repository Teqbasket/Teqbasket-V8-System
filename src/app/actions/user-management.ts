'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { sendEmail } from '@/services/mail';
import { stabilizeHREmployeeProfile } from '@/app/actions/hr-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import { getInviteLink } from '@/lib/portal-urls';
import { getLegalFooterHtml } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * User Management Actions - BRAND HARDENED v12.9
 * Handles team invitations, approval, and account settings with dynamic branding.
 * ENFORCED: Initial onboarding status set to 'pending_approval' to satisfy the security mesh.
 */

async function getActorEmail(uid: string) {
  try {
    if (!adminDb) return 'system-admin';
    const doc = await adminDb.collection('users').doc(uid).get();
    return doc.data()?.email || 'unknown-admin';
  } catch {
    return 'unknown-admin';
  }
}

/**
 * Verifies an invitation token and returns serialized data.
 * SECURITY: Enforces plain object return to prevent Next.js serialization crashes.
 */
export async function verifyInviteToken(token: string) {
  try {
    if (!adminDb) return { valid: false, error: 'Auth system offline.' };
    const doc = await adminDb.collection('invitations').doc(token).get();
    if (!doc.exists) return { valid: false, error: 'Token node not resolved.' };
    
    const data = doc.data()!;
    if (data.isDeleted) return { valid: false, error: 'Token node has been purged.' };
    if (data.status !== 'pending') return { valid: false, error: 'Token already used.' };
    
    // Resolve Expiry Node
    const expiresAt = data.expiresAt instanceof admin.firestore.Timestamp 
      ? data.expiresAt.toDate() 
      : new Date(data.expiresAt);

    if (expiresAt < new Date()) return { valid: false, error: 'Token expired.' };
    
    // --- CLINICAL SERIALIZATION MESH ---
    // Enforce plain object return for Next.js Server Action compatibility
    const serializedData = {
      ...data,
      expiresAt: expiresAt.toISOString(),
      createdAt: data.createdAt instanceof admin.firestore.Timestamp 
        ? data.createdAt.toDate().toISOString() 
        : (data.createdAt || null)
    };

    return { valid: true, data: serializedData };
  } catch (e: any) {
    console.error('[INVITE KERNEL] verifyInviteToken error:', e.message);
    return { valid: false, error: 'Verification anomaly detected in registry.' };
  }
}

export async function bootstrapFirstAdmin(data: { email: string; name: string; password: string }) {
  try {
    if (!adminDb || !adminAuth) {
        throw new Error('System Offline: Credentials not set. Please add FIREBASE_ADMIN_PRIVATE_KEY and FIREBASE_ADMIN_CLIENT_EMAIL to your environment secrets in the console.');
    }

    let existingAdmin = await adminDb.collection('users').where('roles', 'array-contains', 'SUPER_ADMIN').limit(1).get();
    if (!existingAdmin.empty) throw new Error('System already setup. Admin account exists.');

    let uid: string;
    try {
      const existingAuth = await adminAuth.getUserByEmail(data.email);
      uid = existingAuth.uid;
      await adminAuth.updateUser(uid, { password: data.password, displayName: data.name });
    } catch (e: any) {
      const authUser = await adminAuth.createUser({
        email: data.email,
        displayName: data.name,
        password: data.password,
        emailVerified: true
      });
      uid = authUser.uid;
    }

    // Set Custom Claims for high-performance rules resolution
    await adminAuth.setCustomUserClaims(uid, { admin: true, superadmin: true, role: 'SUPER_ADMIN' });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    // 1. Identity Mesh
    batch.set(adminDb.collection('users').doc(uid), {
      uid, email: data.email, displayName: data.name, roles: ['SUPER_ADMIN'],
      status: 'active', createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
    }, { merge: true });

    // 2. Public Staff Registry (Sanitized)
    batch.set(adminDb.collection('staff_members').doc(uid), {
      uid, name: data.name, designation: 'System Administrator',
      category: 'leadership', isPublic: true, displayOrder: 0,
      roles: ['SUPER_ADMIN'], status: 'active',
      socialMesh: {}, bio: 'The definitive master node for the APN mesh.',
      createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
    }, { merge: true });

    await batch.commit();

    // 3. Private HR Master Node (Complete Data)
    await stabilizeHREmployeeProfile(uid, {
      email: data.email,
      name: data.name,
      designation: 'System Administrator'
    });

    await logAuditEvent({
      actorUid: uid, actorEmail: data.email, action: 'SYSTEM_BOOTSTRAP',
      resource: 'global', resourceId: 'admin', status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function inviteTeamMember(adminUid: string, data: { email: string; name: string; designation: string; roles: string[] }) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Unauthenticated: Access session missing or expired.');
  
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Authorization Refused: Your identity node lacks USERS_CREATE privileges.');

  const actorEmail = await getActorEmail(verifiedAdminUid);
  
  try {
    if (!adminDb) throw new Error('Database connection unavailable.');

    const cleanEmail = data.email.toLowerCase().trim();
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48);

    // Normalize roles for consistent propagation
    const normalizedRoles = data.roles.map(r => r.toUpperCase().trim().replace(/\s+/g, '_'));

    await adminDb.collection('invitations').doc(token).set({
      email: cleanEmail,
      name: data.name,
      designation: data.designation,
      roles: normalizedRoles,
      token,
      expiresAt: admin.firestore.Timestamp.fromDate(expiry),
      status: 'pending',
      invitedBy: verifiedAdminUid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isDeleted: false,
    });

    const inviteLink = getInviteLink(token);
    const legalFooter = await getLegalFooterHtml();

    // Resolve Dynamic Branding Logo for Email Node
    const brandingDoc = await adminDb.collection('managed_content').doc('branding-configuration').get();
    const branding = brandingDoc.data();
    const logoUrl = branding?.logoPrimary || null;

    const emailHtml = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            ${logoUrl ? `<img src="${logoUrl}" height="40" alt="APN" style="max-height: 40px; width: auto;" />` : '<h1 style="color: #FFFFFF; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase;">APN Business OS</h1>'}
          </div>
          <div style="padding: 40px;">
            <p style="color: #0DAFBE; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Team Invitation</p>
            <h2 style="color: #082A52; font-size: 20px; font-weight: 800; margin: 0 0 24px 0;">Hello, ${data.name}</h2>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 24px;">You have been invited to join the APN team as:</p>
            <div style="background-color: #F1F5F9; padding: 16px 24px; border-radius: 12px; border-left: 4px solid #0DAFBE; margin-bottom: 32px;">
              <p style="margin: 0; color: #082A52; font-weight: 700; font-size: 16px;">${data.designation}</p>
            </div>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 32px;">To set up your account, click the link below.</p>
            <a href="${inviteLink}" style="display: inline-block; background-color: #082A52; color: #FFFFFF; padding: 16px 32px; border-radius: 16px; font-weight: 800; text-decoration: none; text-transform: uppercase; font-size: 12px; letter-spacing: 0.1em;">Set Up My Account</a>
          </div>
          <div style="padding: 32px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center;">
            <p style="color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin: 0;">Security Notice</p>
            <p style="color: #94A3B8; font-size: 10px; line-height: 1.6; margin: 8px 0 0 0;">This link will expire in 48 hours. If you didn't expect this, please ignore it.</p>
            ${legalFooter}
          </div>
        </div>
      </div>
    `;

    await sendEmail(cleanEmail, 'Join the team at APN WebWorks', `Hello ${data.name},\n\nYou have been invited to join APN as: ${data.designation}.\n\nSet up your account here: ${inviteLink}`, emailHtml);

    await logAuditEvent({
      actorUid: verifiedAdminUid, actorEmail, action: 'TEAM_INVITE_SENT',
      resource: 'invitations', resourceId: token, status: 'success', metadata: { email: cleanEmail, designation: data.designation }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateInvitation(token: string, data: { name: string; designation: string; roles: string[] }) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Unauthenticated');
  
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  const actorEmail = await getActorEmail(verifiedAdminUid);

  try {
    await adminDb.collection('invitations').doc(token).update({
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: verifiedAdminUid, 
      actorEmail, 
      action: 'TEAM_INVITE_UPDATE',
      resource: 'invitations', 
      resourceId: token, 
      status: 'success', 
      metadata: { ...data }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeInvitation(token: string) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Unauthenticated');
  
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  const actorEmail = await getActorEmail(verifiedAdminUid);

  try {
    await adminDb.collection('invitations').doc(token).update({
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await logAuditEvent({
      actorUid: verifiedAdminUid, 
      actorEmail, 
      action: 'TEAM_INVITE_PURGE',
      resource: 'invitations', 
      resourceId: token, 
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function finalizeOnboarding(token: string, password: string) {
  try {
    if (!adminDb || !adminAuth) throw new Error('Database offline.');

    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) throw new Error('Invalid token.');
    const inviteData = inviteDoc.data()!;
    
    const authUser = await adminAuth.createUser({
      email: inviteData.email,
      displayName: inviteData.name,
      password: password,
    });
    
    const uid = authUser.uid;

    // Set Custom Claims
    const primaryRole = (inviteData.roles?.[0] || 'EMPLOYEE').toUpperCase();
    await adminAuth.setCustomUserClaims(uid, { role: primaryRole });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    // 1. Identity Mesh
    // SECURITY HARDENED: status set to 'pending_approval' to enforce administrative review phase.
    batch.set(adminDb.collection('users').doc(uid), {
      uid, email: inviteData.email, displayName: inviteData.name, roles: inviteData.roles,
      status: 'pending_approval', createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
    }, { merge: true });

    // 2. Public Staff Registry (Sanitized)
    batch.set(adminDb.collection('staff_members').doc(uid), {
      uid, name: inviteData.name, designation: inviteData.designation || 'Team Member',
      category: 'core-team', isPublic: true, roles: inviteData.roles,
      status: 'pending_approval', socialMesh: {}, bio: '',
      createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
      displayOrder: 0,
    }, { merge: true });

    batch.update(adminDb.collection('invitations').doc(token), { status: 'active' });
    await batch.commit();

    // 3. Private HR Master Node
    await stabilizeHREmployeeProfile(uid, {
      email: inviteData.email,
      name: inviteData.name,
      designation: inviteData.designation
    });
    
    await logAuditEvent({
      actorUid: uid, actorEmail: inviteData.email, action: 'USER_ONBOARDING_COMPLETE',
      resource: 'users', resourceId: uid, status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function approveStaffMember(adminUid: string, targetUid: string) {
  try {
    if (!adminDb) throw new Error('Database offline.');
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized access attempt: Registry approval refused.');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();
    
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { 
      contractStatus: 'ACTIVE', 
      onboardingStatus: 'COMPLETED',
      updatedAt: timestamp 
    });
    
    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserRoles(adminUid: string, targetUid: string, roles: string[]) {
  try {
    if (!adminDb || !adminAuth) throw new Error('Database offline.');
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized access attempt: Role modification refused.');
    
    // Normalize roles for consistent propagation
    const normalizedRoles = roles.map(r => r.toUpperCase().trim().replace(/\s+/g, '_'));

    await adminDb.collection('users').doc(targetUid).update({ roles: normalizedRoles });
    await adminDb.collection('staff_members').doc(targetUid).update({ roles: normalizedRoles });
    
    // Synchronize Custom Claims
    const primaryRole = normalizedRoles?.[0] || 'EMPLOYEE';
    await adminAuth.setCustomUserClaims(targetUid, { role: primaryRole });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserPermissions(adminUid: string, targetUid: string, permissions: string[]) {
  try {
    if (!adminDb) throw new Error('Database offline.');
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized access attempt: Permission override refused.');
    await adminDb.collection('users').doc(targetUid).update({ permissions });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deactivateUserNode(adminUid: string, targetUid: string) {
  try {
    if (!adminDb) throw new Error('Database offline.');
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized access attempt: Deactivation refused.');
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: false, updatedAt: timestamp });
    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function reactivateUserNode(adminUid: string, targetUid: string) {
  try {
    if (!adminDb) throw new Error('Database offline.');
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized access attempt: Reactivation refused.');
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();
    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: true, updatedAt: timestamp });
    await batch.commit();
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
