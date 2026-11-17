'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import { format } from 'date-fns';

/**
 * APN Time Intelligence Kernel
 * Orchestrates high-precision time tracking and forensic telemetry.
 */

/**
 * Initializes or Resumes a task timer.
 * Automatically pauses any other active timer for the user.
 */
export async function startTimer(uid: string, taskId: string, projectId: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_${taskId}_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();

    // 1. Audit check: Pause any other running timers for this user
    const runningTimers = await adminDb.collection('timeEntries')
      .where('userId', '==', uid)
      .where('status', '==', 'RUNNING')
      .get();

    const batch = adminDb.batch();
    
    for (const doc of runningTimers.docs) {
      if (doc.id === entryId) continue;
      
      const data = doc.data();
      const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
      const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const newTotal = (data.totalSeconds || 0) + diffSeconds;
      
      // Close segment
      const segments = data.segments || [];
      if (segments.length > 0) {
        segments[segments.length - 1].endTime = timestamp;
        segments[segments.length - 1].durationSeconds = diffSeconds;
      }

      batch.update(doc.ref, {
        status: 'IDLE',
        activeStartTime: null,
        totalSeconds: newTotal,
        segments,
        updatedAt: timestamp
      });
    }

    // 2. Start/Resume Target Timer
    const entryDoc = await entryRef.get();
    const newSegment = { startTime: timestamp };

    if (!entryDoc.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);

      batch.set(entryRef, {
        id: entryId,
        displayId,
        userId: uid,
        taskId,
        projectId,
        date: today,
        totalSeconds: 0,
        status: 'RUNNING',
        activeStartTime: timestamp,
        isManual: false,
        isOvertime: false,
        segments: [newSegment],
        editHistory: [],
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    } else {
      const segments = entryDoc.data()?.segments || [];
      batch.update(entryRef, {
        status: 'RUNNING',
        activeStartTime: timestamp,
        segments: [...segments, newSegment],
        updatedAt: timestamp
      });
    }

    await batch.commit();
    return { success: true };
  } catch (error: any) {
    console.error('[TIME KERNEL] Start Error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Pauses an active task timer and stabilizes the audit segment.
 */
export async function pauseTimer(uid: string, taskId: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_${taskId}_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    const entryDoc = await entryRef.get();

    if (!entryDoc.exists || entryDoc.data()?.status !== 'RUNNING') {
      return { success: false, error: 'No active timer found to pause.' };
    }

    const data = entryDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();
    
    const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
    const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    const newTotal = (data.totalSeconds || 0) + diffSeconds;

    // Update last segment
    const segments = data.segments || [];
    if (segments.length > 0) {
      segments[segments.length - 1].endTime = timestamp;
      segments[segments.length - 1].durationSeconds = diffSeconds;
    }

    await entryRef.update({
      status: 'IDLE',
      activeStartTime: null,
      totalSeconds: newTotal,
      segments,
      updatedAt: timestamp,
      isOvertime: newTotal > 28800 // > 8h
    });

    // Update Task summary (Hours)
    const taskRef = adminDb.collection('tasks').doc(taskId);
    await taskRef.update({
      trackedHours: admin.firestore.FieldValue.increment(diffSeconds / 3600)
    });

    return { success: true, totalSeconds: newTotal };
  } catch (error: any) {
    console.error('[TIME KERNEL] Pause Error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateTimeManual(
  adminUid: string, 
  entryId: string, 
  newSeconds: number, 
  reason: string
) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.TASKS_TIME_MANUAL_CORRECTION);
    if (!isAuthorized) throw new Error('Unauthorized for manual time correction.');

    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    const entryDoc = await entryRef.get();

    if (!entryDoc.exists) throw new Error('Time entry node not found.');

    const oldData = entryDoc.data()!;
    const serverTimestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = admin.firestore.Timestamp.now();

    const auditEntry = {
      timestamp: now,
      actorUid: adminUid,
      oldSeconds: oldData.totalSeconds,
      newSeconds,
      reason
    };

    await entryRef.update({
      totalSeconds: newSeconds,
      isManual: true,
      isOvertime: newSeconds > 28800,
      editHistory: admin.firestore.FieldValue.arrayUnion(auditEntry),
      updatedAt: serverTimestamp
    });

    // Adjust Task total
    const diffHours = (newSeconds - oldData.totalSeconds) / 3600;
    await adminDb.collection('tasks').doc(oldData.taskId).update({
      trackedHours: admin.firestore.FieldValue.increment(diffHours)
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-admin',
      action: 'TIME_MANUAL_CORRECTION',
      resource: 'timeEntries',
      resourceId: entryId,
      status: 'success',
      metadata: { reason, oldSeconds: oldData.totalSeconds, newSeconds }
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
