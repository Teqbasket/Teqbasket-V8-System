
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
 * Orchestrates high-precision time tracking and telemetry.
 */

export async function toggleTimer(uid: string, taskId: string, projectId: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_${taskId}_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    const entryDoc = await entryRef.get();

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();

    if (!entryDoc.exists) {
      // Initialize new daily entry
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);

      await entryRef.set({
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
        editHistory: [],
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });

      return { success: true, status: 'RUNNING' };
    }

    const data = entryDoc.data()!;
    if (data.status === 'RUNNING') {
      // Pause/Stop: Calculate diff
      const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
      const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const newTotal = (data.totalSeconds || 0) + diffSeconds;

      await entryRef.update({
        status: 'IDLE',
        activeStartTime: null,
        totalSeconds: newTotal,
        updatedAt: timestamp,
        isOvertime: newTotal > 28800 // > 8h
      });

      // Update Task summary
      const taskRef = adminDb.collection('tasks').doc(taskId);
      await taskRef.update({
        trackedHours: admin.firestore.FieldValue.increment(diffSeconds / 3600)
      });

      return { success: true, status: 'IDLE' };
    } else {
      // Resume/Start
      await entryRef.update({
        status: 'RUNNING',
        activeStartTime: timestamp,
        updatedAt: timestamp
      });

      return { success: true, status: 'RUNNING' };
    }
  } catch (error: any) {
    console.error('[TIME KERNEL] Toggle Error:', error);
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
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const auditEntry = {
      timestamp,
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
      updatedAt: timestamp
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
