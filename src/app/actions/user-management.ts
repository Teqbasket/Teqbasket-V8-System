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
 * APN Privileged User Management Actions
 */

/**
 * Programmatic Bootstrap Node
 */
export async function bootstrapFirstAdmin(data: { email: string; name: string; password: string }) {
  try {
    if (!adminDb || !adminAuth) {
      throw new Error('Registry Gateway Offline: Firebase Admin credentials are not stabilized.');
    }

    // 1. Check for existing Super Admin
    let existingAdmin;
    try {
      existingAdmin = await adminDb.collection('users')
        .where('roles', 'array-contains', 'SUPER_ADMIN')
        .limit(1)
        .get();
    } catch (e: any) {
      console.error('[BOOTSTRAP KERNEL] Registry Access Failure:', e.message);
      if (e.code === 5 || e.message?.includes('NOT_FOUND')) {
        throw new Error('Registry Anomaly (Code 5): Firestore database not initialized in Firebase Console.');
      }
      throw new Error(`Registry Anomaly: ${e.message}`);
    }

    if (!existingAdmin.empty) {
      throw new Error('System already initialized. Master Node already stabilized.');
    }

    let uid: string;

    // 2. Resolve Auth Identity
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

    // 3. Assign Custom Claims
    await adminAuth.setCustomUserClaims(uid, { 
      admin: true, 
      superadmin: true,
      role: 'SUPER_ADMIN'
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    // 4. Atomic Stabilization (Set with Merge)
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
      designation: 'Master Admin',
      roles: ['SUPER_ADMIN'],
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
    }, { merge: true });

    await batch.commit();

    // 5. HR Initialization
    await stabilizeHREmployeeProfile(uid, {
      email: data.email,
      name: data.name,
      designation: 'Master Admin'
    });

    // 6. Audit
    await logAuditEvent({
      actorUid: uid,
      actorEmail: data.email,
      action: 'SYSTEM_BOOTSTRAP_COMPLETE',
      resource: 'global',
      resourceId: 'kernel',
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[BOOTSTRAP KERNEL] Failure:', error.message);
    return { success: false, error: error.message };
  }
}

export async function promoteExistingUserToAdmin(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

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
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function inviteTeamMember(adminUid: string, data: { email: string; name: string; designation: string; roles: string[] }) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Unauthenticated');
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized');
  
  try {
    // 1. Identity Normalization
    const cleanEmail = data.email.toLowerCase().trim();
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 48); // 48-hour clinical window

    // 2. Registry Stabilization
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

    // 3. Propagation Synthesis
    const inviteLink = getInviteLink(token);
    const legalFooter = await getLegalFooterHtml();

    const emailHtml = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase;">APN Business OS</h1>
          </div>
          <div style="padding: 40px;">
            <p style="color: #0DAFBE; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Personnel Identity Handshake</p>
            <h2 style="color: #082A52; font-size: 20px; font-weight: 800; margin: 0 0 24px 0;">Greetings, ${data.name}</h2>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 24px;">Your identity node has been initialized within the APN Business OS mesh as:</p>
            <div style="background-color: #F1F5F9; padding: 16px 24px; border-radius: 12px; border-left: 4px solid #0DAFBE; margin-bottom: 32px;">
              <p style="margin: 0; color: #082A52; font-weight: 700; font-size: 16px;">${data.designation}</p>
            </div>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 32px;">To synchronize your credentials and initialize your access terminal, please execute the secure handshake link below.</p>
            <a href="${inviteLink}" style="display: inline-block; background-color: #082A52; color: #FFFFFF; padding: 16px 32px; border-radius: 16px; font-weight: 800; text-decoration: none; text-transform: uppercase; font-size: 12px; letter-spacing: 0.1em;">Initialize Identity</a>
          </div>
          <div style="padding: 32px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center;">
            <p style="color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin: 0;">Security Node Notice</p>
            <p style="color: #94A3B8; font-size: 10px; line-height: 1.6; margin: 8px 0 0 0;">This invitation token will reach terminus in 48 hours for your protection. If you did not expect this invitation, please ignore this dispatch.</p>
            ${legalFooter}
          </div>
        </div>
        <p style="text-align: center; color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 24px;">© 2025 APN Global • Forensic Business OS</p>
      </div>
    `;

    try {
      await sendEmail(
        cleanEmail,
        'APN Business OS: Personnel Identity Handshake Required',
        `Greetings ${data.name},\n\nYour identity node has been initialized within the APN Business OS mesh as: ${data.designation}.\n\nTo synchronize your credentials and initialize your access terminal, please execute the following handshake link:\n\n${inviteLink}\n\nThis security token will reach terminus in 48 hours for your protection.`,
        emailHtml
      );
    } catch (emailError: any) {
      await adminDb.collection('invitations').doc(token).update({
        status: 'delivery_failed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      throw new Error(`Registry node stabilized, but email propagation failed: ${emailError.message}`);
    }

    // 4. Forensic Logging
    await logAuditEvent({
      actorUid: verifiedAdminUid,
      actorEmail: 'system-hr',
      action: 'TEAM_INVITE_SENT',
      resource: 'invitations',
      resourceId: token,
      status: 'success',
      metadata: { email: cleanEmail, designation: data.designation }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[USER OPS] Invitation Error:', error);
    return { success: false, error: error.message };
  }
}

export async function resendInvitation(adminUid: string, token: string) {
  const verifiedAdminUid = await getVerifiedUid();
  if (!verifiedAdminUid) throw new Error('Unauthenticated');
  const isAuthorized = await verifyPermission(verifiedAdminUid, APN_PERMISSIONS.USERS_CREATE);
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) throw new Error('Invitation node not resolved in registry.');
    
    const data = inviteDoc.data()!;
    if (data.status === 'stabilized') throw new Error('Identity already stabilized.');

    const inviteLink = getInviteLink(token);
    const legalFooter = await getLegalFooterHtml();

    const emailHtml = `
      <div style="background-color: #F8FAFC; padding: 40px; font-family: sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 24px; overflow: hidden; border: 1px solid #E2E8F0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
          <div style="background-color: #082A52; padding: 32px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.025em; text-transform: uppercase;">APN Business OS</h1>
          </div>
          <div style="padding: 40px;">
            <p style="color: #0DAFBE; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Identity Handshake Refresh</p>
            <h2 style="color: #082A52; font-size: 20px; font-weight: 800; margin: 0 0 24px 0;">Greetings, ${data.name}</h2>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 24px;">Your identity node activation link has been refreshed in the APN Business OS mesh.</p>
            <div style="background-color: #F1F5F9; padding: 16px 24px; border-radius: 12px; border-left: 4px solid #0DAFBE; margin-bottom: 32px;">
              <p style="margin: 0; color: #082A52; font-weight: 700; font-size: 16px;">${data.designation}</p>
            </div>
            <p style="color: #64748B; line-height: 1.6; margin-bottom: 32px;">To synchronize your credentials and initialize your access terminal, please execute the secure handshake link below.</p>
            <a href="${inviteLink}" style="display: inline-block; background-color: #082A52; color: #FFFFFF; padding: 16px 32px; border-radius: 16px; font-weight: 800; text-decoration: none; text-transform: uppercase; font-size: 12px; letter-spacing: 0.1em;">Initialize Identity</a>
          </div>
          <div style="padding: 32px; background-color: #F8FAFC; border-top: 1px solid #E2E8F0; text-align: center;">
            <p style="color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin: 0;">Security Node Notice</p>
            <p style="color: #94A3B8; font-size: 10px; line-height: 1.6; margin: 8px 0 0 0;">This invitation token has been refreshed and will reach terminus in 48 hours.</p>
            ${legalFooter}
          </div>
        </div>
        <p style="text-align: center; color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 24px;">© 2025 APN Global • Forensic Business OS</p>
      </div>
    `;

    try {
      await sendEmail(
        data.email,
        'APN Business OS: Personnel Identity Handshake Refresh',
        `Greetings ${data.name},\n\nYour activation link for the APN Business OS has been refreshed.\n\nLink: ${inviteLink}`,
        emailHtml
      );

      await inviteDoc.ref.update({
        status: 'pending',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      await logAuditEvent({
        actorUid: verifiedAdminUid,
        actorEmail: 'system-hr',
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
      return { success: false, error: `Email propagation failed: ${emailError.message}` };
    }
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function verifyInviteToken(token: string) {
  try {
    const inviteDoc = await adminDb.collection('invitations').doc(token).get();
    if (!inviteDoc.exists) return { valid: false, error: 'Invalid token.' };
    const data = inviteDoc.data()!;
    if (data.status === 'stabilized') return { valid: false, error: 'Token used.' };
    if (new Date() > data.expiresAt.toDate()) return { valid: false, error: 'Token expired.' };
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
    await adminDb.collection('invitations').doc(token).update({ status: 'stabilized' });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function approveStaffMember(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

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
      actorEmail: 'hr-command',
      action: 'IDENTITY_APPROVED',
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
    await adminDb.collection('users').doc(targetUid).update({ roles });
    await adminDb.collection('staff_members').doc(targetUid).update({ roles });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserPermissions(adminUid: string, targetUid: string, permissions: string[]) {
  try {
    await adminDb.collection('users').doc(targetUid).update({ permissions });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deactivateUserNode(adminUid: string, targetUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_UPDATE);
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.update(adminDb.collection('users').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'suspended', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: false, updatedAt: timestamp });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'hr-command',
      action: 'IDENTITY_DEACTIVATED',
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
    if (!isAuthorized) throw new Error('Unauthorized');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.update(adminDb.collection('users').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('staff_members').doc(targetUid), { status: 'active', updatedAt: timestamp });
    batch.update(adminDb.collection('hr_employees').doc(targetUid), { isActive: true, updatedAt: timestamp });

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'hr-command',
      action: 'IDENTITY_REACTIVATED',
      resource: 'users',
      resourceId: targetUid,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
