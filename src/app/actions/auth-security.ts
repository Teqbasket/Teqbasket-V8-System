'use server';

import { adminAuth, adminDb } from '@/core/firebase/admin';
import { checkRateLimit } from '@/lib/rate-limiter';
import { getSecurityPolicy } from './security-policy';
import * as admin from 'firebase-admin';

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MINUTES = 30;

/**
 * APN Security System - Login Protection
 */

export async function checkAccountLock(email: string) {
  try {
    const rateLimit = await checkRateLimit('login_check', 10, 900);
    if (!rateLimit.allowed) {
      throw new Error(`Too many attempts. Try again in ${rateLimit.waitSeconds}s.`);
    }

    if (!adminDb) return { locked: false };

    // SEARCH MESH: Check authoritative users collection for lock status
    const userSnap = await adminDb.collection('users').where('email', '==', email.toLowerCase().trim()).limit(1).get();
    
    if (userSnap.empty) return { locked: false };

    const userData = userSnap.docs[0].data();
    
    // Check if status is suspended or locked
    if (userData.status === 'suspended') {
      return {
        locked: true,
        reason: userData.lockReason || 'This account has been suspended by an administrator.',
        until: userData.lockedUntil ? (userData.lockedUntil as admin.firestore.Timestamp).toDate().toISOString() : null
      };
    }

    if (!userData.lockedUntil) return { locked: false };

    const lockedUntil = (userData.lockedUntil as admin.firestore.Timestamp).toDate();
    const now = new Date();

    if (now < lockedUntil) {
      return { 
        locked: true, 
        reason: userData.lockReason || 'Too many failed attempts',
        until: lockedUntil.toISOString()
      };
    }

    // Auto-unlock if terminus reached
    await userSnap.docs[0].ref.update({
      failedAttempts: 0,
      lockedUntil: null,
      status: userData.status === 'suspended' ? 'active' : userData.status
    });

    return { locked: false };
  } catch (error: any) {
    console.error('[SECURITY] Lock Check Error:', error?.message || error);
    return { locked: false, error: error?.message || 'Lock check failed' };
  }
}

export async function reportAuthFailure(email: string, metadata: { ip?: string; userAgent?: string }) {
  try {
    if (!adminDb) return;

    const userSnap = await adminDb.collection('users').where('email', '==', email.toLowerCase().trim()).limit(1).get();
    
    if (userSnap.empty) {
      await adminDb.collection('securityEvents').add({
        type: 'AUTH_FAILURE_UNKNOWN_USER',
        email,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        reason: 'Attempt to sign in on non-existent account',
        ...metadata
      });
      return;
    }

    const userDoc = userSnap.docs[0];
    const userData = userDoc.data();
    const newAttempts = (userData.failedAttempts || 0) + 1;

    let updateData: any = {
      failedAttempts: newAttempts,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (newAttempts >= LOCKOUT_THRESHOLD) {
      const lockUntil = new Date();
      lockUntil.setMinutes(lockUntil.getMinutes() + LOCKOUT_DURATION_MINUTES);
      
      updateData.lockedUntil = admin.firestore.Timestamp.fromDate(lockUntil);
      updateData.lockReason = 'Automated lockout: Too many failed tries';
      updateData.status = 'suspended';

      await adminDb.collection('securityEvents').add({
        type: 'ACCOUNT_LOCKED',
        uid: userDoc.id,
        email,
        reason: updateData.lockReason,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        ...metadata
      });
    }

    await userDoc.ref.set(updateData, { merge: true });

    await adminDb.collection('auditLogs').add({
      uid: userDoc.id,
      action: 'LOGIN_FAILED',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      metadata: { attempts: newAttempts, ...metadata }
    });

  } catch (error: any) {
    console.error('[SECURITY] Auth Failure Error:', error?.message || error);
  }
}

/**
 * FINALIZES IDENTITY HANDSHAKE
 * Hardened to assign COMMENT_USER role and dispatch one-time welcome email.
 * UPDATED: Enforce OTP verification for Client identities.
 */
export async function reportAuthSuccess(uid: string) {
  try {
    if (!uid) return { success: false, error: "Missing UID" };
    
    if (!adminDb || !adminAuth) {
      return { success: true, mfaEnabled: false, mfaEnforced: false, requireVerification: false, roles: [], status: 'unknown' };
    }

    const policyRes = await getSecurityPolicy();
    const policy = policyRes.data;

    const userRef = adminDb.collection('users').doc(uid);
    const staffRef = adminDb.collection('staff_members').doc(uid);
    
    const [userDoc, staffDoc] = await Promise.all([
      userRef.get(),
      staffRef.get()
    ]);

    const userData = userDoc.exists ? userDoc.data() : null;
    const currentStatus = userData?.status || 'active';
    
    let roles = (userData?.roles && Array.isArray(userData.roles) && userData.roles.length > 0) 
      ? userData.roles 
      : [];

    if (roles.length === 0) {
      if (staffDoc.exists) {
        roles = staffDoc.data()?.roles || ['EMPLOYEE'];
      } else {
        roles = ['COMMENT_USER'];
        await adminAuth.setCustomUserClaims(uid, { role: 'COMMENT_USER' });
      }
    }
      
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    const userUpdate: any = {
      uid,
      roles,
      previousLogin: userData?.lastLogin || null,
      lastLogin: timestamp,
      updatedAt: timestamp,
      isDeleted: false,
      failedAttempts: 0,
      lockedUntil: null
    };

    if (!userData?.email) {
      try {
        const authUser = await adminAuth.getUser(uid);
        userUpdate.email = authUser.email;
        userUpdate.displayName = authUser.displayName;
        if (!userData?.photoURL) userUpdate.photoURL = authUser.photoURL;
      } catch (e) {}
    }

    batch.set(userRef, userUpdate, { merge: true });

    if (staffDoc.exists || roles.some((r: string) => !['CLIENT', 'COMMENT_USER'].includes(r))) {
      batch.set(staffRef, {
        uid,
        roles,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      }, { merge: true });
    }
    
    await batch.commit();

    await adminDb.collection('auditLogs').add({
      uid,
      action: 'LOGIN_SUCCESS',
      timestamp: timestamp,
      resource: 'users',
      resourceId: uid,
      status: 'success'
    });

    // --- WELCOME PROTOCOL: One-time Dispatch ---
    if (!userData?.lastLogin && roles.includes('COMMENT_USER')) {
      const recipientEmail = userUpdate.email || userData?.email;
      const recipientName = userUpdate.displayName || userData?.displayName || 'Community Member';
      
      if (recipientEmail) {
        try {
          const { sendEmail } = await import('@/services/mail');
          const { getLegalFooterText } = await import('@/lib/legal-mesh');
          const legalFooter = await getLegalFooterText();
          
          await sendEmail(
            recipientEmail,
            'Welcome to the APN Community',
            `Greetings ${recipientName},\n\nWelcome to the APN WebWorks community mesh. Your identity node has been successfully stabilized.\n\nYou can now participate in our technical discovery discussions and contribute insights to our blog community.\n\nRegistry Status: ACTIVE\nRole: COMMENT_USER\n\nWe look forward to your contributions.${legalFooter}`
          );
        } catch (e: any) {
          console.warn('[WELCOME EMAIL] Propagation failed:', e.message);
        }
      }
    }

    // --- VERIFICATION HANDSHAKE ---
    // ENFORCEMENT: Force OTP verification for all CLIENT identities until email node is confirmed.
    const requireVerification = policy?.requireIdentityVerification || (roles.includes('CLIENT') && !userData?.emailVerified);

    return { 
      success: true, 
      mfaEnabled: userData?.mfaEnabled || false, 
      mfaEnforced: policy?.mfaEnforced || false,
      requireVerification,
      roles,
      status: currentStatus 
    };
  } catch (error: any) {
    console.error('[SECURITY] Auth Success Error:', error.message);
    return { 
      success: false, 
      mfaEnabled: false, 
      mfaEnforced: false, 
      requireVerification: false, 
      roles: [], 
      error: error.message,
      status: 'error'
    };
  }
}

export async function requestPasswordResetLink(email: string) {
  try {
    const rateLimit = await checkRateLimit('password_reset', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Password reset restricted. Try again in ${rateLimit.waitSeconds}s.`);
    }

    if (!adminAuth) throw new Error('Auth system offline.');
    const link = await adminAuth.generatePasswordResetLink(email);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to generate reset link' };
  }
}
