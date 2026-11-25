'use server';

import { adminDb } from '@/core/firebase/admin';
import { getVerifiedUid } from '@/core/security/server-auth';
import * as admin from 'firebase-admin';

/**
 * APN Presence Orchestration Kernel
 * 
 * Orchestrates clinical stabilization of "Online" status through heartbeats.
 * Decoupled from employment status to ensure high-fidelity connectivity telemetry.
 */

export async function recordHeartbeat() {
  try {
    const uid = await getVerifiedUid();
    if (!uid || !adminDb) return { success: false };

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    // We update the authoritative user document
    const userRef = adminDb.collection('users').doc(uid);
    
    await userRef.set({
      presence: {
        lastActive: timestamp,
        isOnline: true
      },
      updatedAt: timestamp
    }, { merge: true });

    // Synchronize with public staff mesh if it exists
    const staffRef = adminDb.collection('staff_members').doc(uid);
    const staffDoc = await staffRef.get();
    
    if (staffDoc.exists) {
      await staffRef.set({
        presence: {
          lastActive: timestamp,
          isOnline: true
        },
        updatedAt: timestamp
      }, { merge: true });
    }

    return { success: true };
  } catch (error) {
    console.error('[PRESENCE KERNEL] Heartbeat failure:', error);
    return { success: false };
  }
}

export async function setOfflineStatus(uid: string) {
  try {
    if (!adminDb || !uid) return;
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const batch = adminDb.batch();

    batch.set(adminDb.collection('users').doc(uid), {
      presence: { isOnline: false },
      updatedAt: timestamp
    }, { merge: true });

    const staffRef = adminDb.collection('staff_members').doc(uid);
    const staffDoc = await staffRef.get();
    if (staffDoc.exists) {
      batch.set(staffRef, {
        presence: { isOnline: false },
        updatedAt: timestamp
      }, { merge: true });
    }

    await batch.commit();
  } catch (e) {
    console.error('[PRESENCE KERNEL] Offline transition failure:', e);
  }
}
