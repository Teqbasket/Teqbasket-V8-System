'use server';

import { adminDb, adminAuth } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS, ALL_APN_ROLES } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { checkRateLimit } from '@/lib/rate-limiter';
import { sendEmail } from '@/services/mail';
import { stabilizeHREmployeeProfile } from '@/app/actions/hr-management';
import { getVerifiedUid } from '@/core/security/server-auth';
import { env } from '@/core/config/env';
import { getInviteLink } from '@/lib/portal-urls';
import { getLegalFooterHtml } from '@/lib/legal-mesh';
import * as admin from 'firebase-admin';
import crypto from 'crypto';

/**
 * User Management Actions
 * Handles team invitations, approval, and account settings.
 */

async function getActorEmail(uid: string) {
  try {
    const doc = await adminDb.collection('users').doc(uid).get();
    return doc.data()?.email || 'unknown-admin';
  } catch {
    return 'unknown-admin';
  }
}

/**
 * Initial setup of the first Admin account.
 */
export async function bootstrapFirstAdmin(data: { email: string; name: string; password: string }) {
  try {
    if (!adminDb || !adminAuth) {
      throw new Error('System Offline: Credentials not set.');
    }

    // 1. Check for existing Super Admin
    let existingAdmin;
    try {
      existingAdmin = await adminDb.collection('users')
        .where('roles', 'array-contains', 'SUPER_ADMIN')
        .limit(1)
        .get();
    } catch (e: any) {
      console.error('[BOOTSTRAP] Database Error:', e.message);
      if (e.code === 5 || e.message?.includes('NOT_FOUND')) {
        throw new Error('Database Error: Firestore not set up.');
      }
      throw new Error(`Database Error: ${e.message}`);
    }

    if (!existingAdmin.empty) {
      throw new Error('System already setup. Admin account exists.');
    }

    let uid: string;

    // 2. Setup Auth Identity
    try {
      const existingAuth = await adminAuth.getUserByEmail(data.email);
      uid = existingAuth.uid;
      if (data.password) {
        await adminAuth.updateUser(uid, { password: data.password, displayName: data.name });
      }
    } catch (e: any) {
      if (e.code === 'auth/user-not-found' || e.message?.includes('not found')) {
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

    // 3. Set Custom Permissions
    await adminAuth.setCustomUserClaims(uid, { 
      admin: true, 
      superadmin: true,
      role: 'SUPER_ADMIN'
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    // 4. Save User Data
    batch.set(adminDb.collection('users').doc(uid), {
      uid,
      email: data.email,
      roles: ['SUPER_ADMIN'],
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    }, { merge: true });

    batch.set(adminDb.collection('staff_members').doc(uid), {
      uid,
      email: data.email,
      name: data.name,
      designation: 'Admin',
      roles: ['SUPER_ADMIN'],
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    }, { merge: true });

    await batch.commit();

    // 5. Initialize Profile
    await stabilizeHREmployeeProfile(uid, {
      email: data.email,
      name: data.name,
      designation: 'Admin'
    });

    // 6. Audit Log
    await logAuditEvent({
      actorUid: uid,
      actorEmail: data.email,
      action: 'SYSTEM_BOOTSTRAP',
      resource: 'global',
      resourceId: 'admin',
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[BOOTSTRAP] Error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function promoteExistingUserToAdmin(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);

    await adminAuth.setCustomUserClaims(targetUid, { admin: true, superadmin: true });
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.set(adminDb.collection('users').doc(targetUid), { 
      roles: admin.firestore.FieldValue.arrayUnion('SUPER_ADMIN'),
      updatedAt: timestamp 
    }, { merge: true });

    batch.set(adminDb.collection('staff_members').doc(targetUid), { 
      roles: admin.firestore.FieldValue.arrayUnion('SUPER_ADMIN'),
      updatedAt: timestamp 
    }, { merge: true });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_PROMOTE_ADMIN',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function inviteTeamMember(adminUid: string, data: { email: string; name: string; designation: string; roles: string[] }) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Not signed in.');
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Access denied.');

  const actorEmail = await getActorEmail(verifiedAdminUid);
  
  try {
    const cleanEmail = data.email.toLowerCase().trim();
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48);

    await adminDb.collection('invitations').doc(token).set({
      email: cleanEmail,
      name: data.name,
      designation: data.designation,
      roles: data.roles,
      token,
      expiresAt: admin.firestore.Timestamp.fromDate(expiry),
      status: 'pending',
      invitedBy: verifiedAdminUid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isDeleted: false,
    });

    const inviteLink = getInviteLink(token);
    const legalFooter = await getLegalFooterHtml();

    const emailHtml = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase;">APN Business OS</h1>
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

    try {
      await sendEmail(
        cleanEmail,
        'Join the team at APN WebWorks',
        `Hello ${data.name},\n\nYou have been invited to join APN as: ${data.designation}.\n\nSet up your account here:\n\n${inviteLink}`,
        emailHtml
      );
    } catch (emailError: any) {
      await adminDb.collection('invitations').doc(token).update({
        status: 'delivery_failed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      throw new Error(`Email failed to send: ${emailError.message}`);
    }

    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail,
      action: 'TEAM_INVITE_SENT',
      resource: 'invitations',
      resourceId: token,
      status: 'success',
      metadata: { email: cleanEmail, designation: data.designation }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[USER OPS] Error:', error);
    return { success: false, error: error.message };
  }
}

export async function resendInvitation(adminUid: string, token: string) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Not signed in.');
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Access denied.');

  const actorEmail = await getActorEmail(verifiedAdminUid);

  try {
    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) throw new Error('Invitation not found.');
    
    const data = inviteDoc.data()!;
    if (data.status === 'active') throw new Error('Account already active.');

    const inviteLink = getInviteLink(token);
    const legalFooter = await getLegalFooterHtml();

    const emailHtml = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase;">APN Business OS</h1>
          </div>
          <div style="padding: 40px;">
            <p style="color: #0DAFBE; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Invitation Refreshed</p>
            <h2 style="color: #082A52; font-size: 20px; font-weight: 800; margin: 0 0 24px 0;">Hello, ${data.name}</h2>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 24px;">Your invite link has been refreshed.</p>
            <a href="${inviteLink}" style="display: inline-block; background-color: #082A52; color: #FFFFFF; padding: 16px 32px; border-radius: 16px; font-weight: 800; text-decoration: none; text-transform: uppercase; font-size: 12px; letter-spacing: 0.1em;">Set Up My Account</a>
          </div>
          <div style="padding: 32px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center;">
             ${legalFooter}
          </div>
        </div>
      </div>
    `;

    try {
      await sendEmail(
        data.email,
        'Your invitation to APN WebWorks',
        `Hello ${data.name},\n\nYour invite link has been refreshed.\n\nLink: ${inviteLink}`,
        emailHtml
      );

      await inviteDoc.ref.update({
        status: 'pending',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      await logAuditEvent({
        actorUid: verifiedAdminUid,
        actorEmail,
        action: 'TEAM_INVITE_RESENT',
        resource: 'invitations',
        resourceId: token,
        status: 'success',
        metadata: { email: data.email }
      });

      return { success: true };
    } catch (emailError: any) {
      await inviteDoc.ref.update({
        status: 'delivery_failed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return { success: false, error: `Email failed to send: ${emailError.message}` };
    }
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function verifyInviteToken(token: string) {
  try {
    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) return { valid: false, error: 'Invalid link.' };
    const data = inviteDoc.data()!;
    if (data.status === 'active') return { valid: false, error: 'Link already used.' };
    if (new Date() > data.expiresAt.toDate()) return { valid: false, error: 'Link expired.' };
    return { valid: true, data };
  } catch (error: any) {
    return { valid: false, error: error.message };
  }
}

export async function finalizeOnboarding(token: string, password: string) {
  const inviteResult = await verifyInviteToken(token);
  if (!inviteResult.valid) throw new Error(inviteResult.error);
  const inviteData = inviteResult.data!;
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
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    });
    await adminDb.collection('invitations').doc(token).update({ status: 'active' });
    
    await logAuditEvent({
      actorUid: authUser.uid,
      actorEmail: inviteData.email,
      action: 'USER_ONBOARDING_COMPLETE',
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
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);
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
    
    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_APPROVED',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserRoles(adminUid: string, targetUid: string, roles: string[]) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);

    await adminDb.collection('users').doc(targetUid).update({ roles });
    await adminDb.collection('staff_members').doc(targetUid).update({ roles });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_ROLES_UPDATE',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      metadata: { roles }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserPermissions(adminUid: string, targetUid: string, permissions: string[]) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);

    await adminDb.collection('users').doc(targetUid).update({ permissions });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_PERMISSIONS_UPDATE',
      resource: 'users',
      resourceId: targetUid,
      status: 'success',
      metadata: { permissions }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deactivateUserNode(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.update(adminDb.collection('users').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: false, updatedAt: timestamp });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_DEACTIVATED',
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
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Access denied.');

    const actorEmail = await getActorEmail(adminUid);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: true, updatedAt: timestamp });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail,
      action: 'USER_REACTIVATED',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
