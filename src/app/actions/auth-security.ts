'use server';

import { adminAuth, adminDb } from '@/core/firebase/admin';
import { checkRateLimit } from '@/lib/rate-limiter';
import * as admin from 'firebase-admin';

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATION_MINUTES = 30;

/**
 * APN Security Kernel - Auth Hardening
 */

export async function checkAccountLock(email: string) {
  try {
    // 1. IP-Based Rate Limiting (10 attempts per 15 mins)
    const rateLimit = await checkRateLimit('login_check', 10, 900);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Too many attempts. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const userSnap = await adminDb.collection('staff_members').where('email', '==', email).limit(1).get();
    
    if (userSnap.empty) return { locked: false };

    const userData = userSnap.docs[0].data();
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

    // Lock expired, reset failed attempts
    await userSnap.docs[0].ref.update({
      failedAttempts: 0,
      lockedUntil: null
    });

    return { locked: false };
  } catch (error: any) {
    console.error('[SECURITY KERNEL] Lock Check Error:', error);
    return { locked: false, error: error.message };
  }
}

export async function reportAuthFailure(email: string, metadata: { ip?: string; userAgent?: string }) {
  try {
    const userSnap = await adminDb.collection('staff_members').where('email', '==', email).limit(1).get();
    
    if (userSnap.empty) {
      // PROACTIVE BRUTE FORCE DETECTION: Record failure for non-existent identity node
      await adminDb.collection('securityEvents').add({
        type: 'AUTH_FAILURE_UNKNOWN_USER',
        email,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        reason: 'Attempt to authenticate on non-existent identity node',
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
      updateData.lockReason = 'Automated lockout: Brute force prevention';

      // Log Security Event
      await adminDb.collection('securityEvents').add({
        type: 'ACCOUNT_LOCKED',
        uid: userDoc.id,
        email,
        reason: updateData.lockReason,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        ...metadata
      });
    }

    await userDoc.ref.update(updateData);

    // Audit Log
    await adminDb.collection('auditLogs').add({
      uid: userDoc.id,
      action: 'LOGIN_FAILED',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      metadata: { attempts: newAttempts, ...metadata }
    });

  } catch (error) {
    console.error('[SECURITY KERNEL] Auth Failure Reporting Error:', error);
  }
}

export async function reportAuthSuccess(uid: string) {
  try {
    const staffRef = adminDb.collection('staff_members').doc(uid);
    const userRef = adminDb.collection('users').doc(uid);
    
    const [staffDoc, userDoc] = await Promise.all([staffRef.get(), userRef.get()]);
    
    const previousLogin = userDoc.exists ? userDoc.data()?.lastLogin : null;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const batch = adminDb.batch();

    // 1. Update Identity Mesh - Use set with merge to avoid crashing on new users
    batch.set(userRef, {
      previousLogin,
      lastLogin: timestamp,
      updatedAt: timestamp
    }, { merge: true });

    // 2. Update Staff Registry - Use set with merge if it doesn't exist yet (to support console-created users)
    if (staffDoc.exists) {
      batch.update(staffRef, {
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: timestamp,
        updatedAt: timestamp
      });
    } else {
      // Create minimal staff record if missing during success reporting
      batch.set(staffRef, {
        uid,
        failedAttempts: 0,
        lastLogin: timestamp,
        updatedAt: timestamp,
        isDeleted: false,
        status: 'active'
      }, { merge: true });
    }
    
    await batch.commit();

    // 3. Audit Log
    await adminDb.collection('auditLogs').add({
      uid,
      action: 'LOGIN_SUCCESS',
      timestamp: timestamp,
      resource: 'users',
      resourceId: uid,
      status: 'success'
    });
  } catch (error) {
    console.error('[SECURITY KERNEL] Auth Success Reporting Error:', error);
  }
}

export async function requestPasswordResetLink(email: string) {
  try {
    // Rate limit: 3 requests per 1 hour per IP
    const rateLimit = await checkRateLimit('password_reset', 3, 3600);
    if (!rateLimit.allowed) {
      throw new Error(`Security Protocol: Password reset attempts restricted. Try again in ${rateLimit.waitSeconds}s.`);
    }

    const link = await adminAuth.generatePasswordResetLink(email);
    
    // In production, you would email this link via sendEmail
    // For this Business OS node, we log it for audit (and future email dispatcher integration)
    console.log(`[SECURITY KERNEL] Password Reset Link for ${email}: ${link}`);
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
