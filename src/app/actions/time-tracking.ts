'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { generateAPNId } from '@/lib/id-generator';
import * as admin from 'firebase-admin';
import { format, startOfWeek, addWeeks, addMonths } from 'date-fns';
import { headers } from 'next/headers';
import type { TimeEntry, TimeEntryType, TimerStatus, TimesheetStatus } from '@/types/domain';

/**
 * APN Time Intelligence Kernel - STABILIZED v3.1
 * Orchestrates high-precision time tracking, attendance, and weekly adjudication.
 * FIXED: Replaced serverTimestamp with static Timestamp for array nodes to satisfy registry constraints.
 */

async function getClientMetadata() {
  const headerList = await headers();
  return {
    ip: headerList.get('x-forwarded-for')?.split(',')[0] || 'unknown',
    userAgent: headerList.get('user-agent') || 'unknown'
  };
}

/**
 * ATTENDANCE: Clock In Protocol
 */
export async function clockInNode(uid: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_ATTENDANCE_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const nowTimestamp = admin.firestore.Timestamp.now();
    const meta = await getClientMetadata();

    const entryDoc = await entryRef.get();
    if (entryDoc.exists && entryDoc.data()?.status === 'RUNNING') {
       return { success: true, message: 'Already clocked in.' };
    }

    // NOTE: serverTimestamp is prohibited in arrays. We use nowTimestamp for segments.
    const segment = { startTime: nowTimestamp, ...meta };

    if (!entryDoc.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('INC', serial).replace('INC', 'ATT');

      await entryRef.set({
        id: entryId,
        displayId,
        userId: uid,
        type: 'ATTENDANCE' as TimeEntryType,
        date: today,
        totalSeconds: 0,
        status: 'RUNNING' as TimerStatus,
        activeStartTime: timestamp,
        isManual: false,
        isOvertime: false,
        segments: [segment],
        editHistory: [],
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
    } else {
      const segments = entryDoc.data()?.segments || [];
      await entryRef.update({
        status: 'RUNNING',
        activeStartTime: timestamp,
        segments: [...segments, segment],
        updatedAt: timestamp
      });
    }

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'personnel-node',
      action: 'CLOCK_IN',
      resource: 'timeEntries',
      resourceId: entryId,
      status: 'success',
      metadata: { ...meta }
    });

    return { success: true };
  } catch (error: any) {
    console.error('[TIME KERNEL] Clock In Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * ATTENDANCE: Clock Out Protocol
 */
export async function clockOutNode(uid: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_ATTENDANCE_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    const entryDoc = await entryRef.get();

    if (!entryDoc.exists || entryDoc.data()?.status !== 'RUNNING') {
      throw new Error('No active attendance session found.');
    }

    const data = entryDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();
    const nowTimestamp = admin.firestore.Timestamp.now();
    
    const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
    const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    const newTotal = (data.totalSeconds || 0) + diffSeconds;

    const segments = data.segments || [];
    if (segments.length > 0) {
      segments[segments.length - 1].endTime = nowTimestamp;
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

    await logAuditEvent({
      actorUid: uid,
      actorEmail: 'personnel-node',
      action: 'CLOCK_OUT',
      resource: 'timeEntries',
      resourceId: entryId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[TIME KERNEL] Clock Out Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * TASK: Start/Resume Timer
 */
export async function startTimer(uid: string, taskId: string, projectId: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_TASK_${taskId}_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const nowTimestamp = admin.firestore.Timestamp.now();

    // 1. Pause any other running TASK timers for this user
    const runningTimers = await adminDb.collection('timeEntries')
      .where('userId', '==', uid)
      .where('type', '==', 'TASK')
      .where('status', '==', 'RUNNING')
      .get();

    const batch = adminDb.batch();
    
    for (const doc of runningTimers.docs) {
      if (doc.id === entryId) continue;
      
      const data = doc.data();
      const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
      const diffSeconds = Math.floor((Date.now() - startTime.getTime()) / 1000);
      const newTotal = (data.totalSeconds || 0) + diffSeconds;
      
      const segments = data.segments || [];
      if (segments.length > 0) {
        segments[segments.length - 1].endTime = nowTimestamp;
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
    const newSegment = { startTime: nowTimestamp };

    if (!entryDoc.exists) {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('INC', serial).replace('INC', 'TSK');

      batch.set(entryRef, {
        id: entryId,
        displayId,
        userId: uid,
        taskId,
        projectId,
        type: 'TASK',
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
    console.error('[TIME KERNEL] Start Timer Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * TASK: Pause Timer
 */
export async function pauseTimer(uid: string, taskId: string) {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entryId = `${uid}_TASK_${taskId}_${today}`;
    const entryRef = adminDb.collection('timeEntries').doc(entryId);
    const entryDoc = await entryRef.get();

    if (!entryDoc.exists || entryDoc.data()?.status !== 'RUNNING') {
      return { success: false, error: 'No active timer found.' };
    }

    const data = entryDoc.data()!;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const now = new Date();
    const nowTimestamp = admin.firestore.Timestamp.now();
    
    const startTime = (data.activeStartTime as admin.firestore.Timestamp).toDate();
    const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    const newTotal = (data.totalSeconds || 0) + diffSeconds;

    const segments = data.segments || [];
    if (segments.length > 0) {
      segments[segments.length - 1].endTime = nowTimestamp;
      segments[segments.length - 1].durationSeconds = diffSeconds;
    }

    await entryRef.update({
      status: 'IDLE',
      activeStartTime: null,
      totalSeconds: newTotal,
      segments,
      updatedAt: timestamp
    });

    // Sync total to Task Node
    const taskRef = adminDb.collection('tasks').doc(taskId);
    await taskRef.update({
      trackedHours: admin.firestore.FieldValue.increment(diffSeconds / 3600)
    });

    return { success: true, totalSeconds: newTotal };
  } catch (error: any) {
    console.error('[TIME KERNEL] Pause Timer Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * TIMESHEETS: Submit Weekly Registry
 */
export async function submitTimesheet(uid: string, weekStartDate: string) {
  try {
    const timesheetId = `${uid}_${weekStartDate}`;
    const tsRef = adminDb.collection('timesheets').doc(timesheetId);
    
    const userDoc = await adminDb.collection('users').doc(uid).get();
    const userName = userDoc.data()?.displayName || 'Unknown';

    // 1. Calculate Aggregate Totals from Registry
    const entriesSnap = await adminDb.collection('timeEntries')
      .where('userId', '==', uid)
      .where('date', '>=', weekStartDate)
      .where('date', '<=', format(addWeeks(new Date(weekStartDate), 1), 'yyyy-MM-dd')) // accurate week window
      .get();

    let totalSec = 0;
    let taskSec = 0;
    
    entriesSnap.docs.forEach(doc => {
      const d = doc.data();
      if (d.type === 'ATTENDANCE') totalSec += d.totalSeconds;
      if (d.type === 'TASK') taskSec += d.totalSeconds;
    });

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const serial = Math.floor(Math.random() * 1000000);
    const displayId = generateAPNId('DOC', serial).replace('DOC', 'TSH');

    await tsRef.set({
      id: timesheetId,
      displayId,
      userId: uid,
      userName,
      weekStartDate,
      status: 'SUBMITTED' as TimesheetStatus,
      totalSeconds: totalSec,
      totalTaskSeconds: taskSec,
      totalBreakSeconds: 0,
      submittedAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: false
    });

    await logAuditEvent({
      actorUid: uid,
      actorEmail: userDoc.data()?.email,
      action: 'TIMESHEET_SUBMIT',
      resource: 'timesheets',
      resourceId: timesheetId,
      status: 'success'
    });

    return { success: true };
  } catch (error: any) {
    console.error('[TIME KERNEL] Timesheet Submission Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * TIMESHEETS: Adjudicate (Approve/Reject)
 */
export async function adjudicateTimesheet(adminUid: string, timesheetId: string, status: TimesheetStatus, note: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.FINANCE_APPROVE);
    if (!isAuthorized) throw new Error('Unauthorized.');

    const tsRef = adminDb.collection('timesheets').doc(timesheetId);
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    await tsRef.update({
      status,
      reviewNote: note,
      reviewedBy: adminUid,
      reviewedAt: timestamp,
      updatedAt: timestamp
    });

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'finance-officer',
      action: `TIMESHEET_${status}`,
      resource: 'timesheets',
      resourceId: timesheetId,
      status: 'success',
      metadata: { note }
    });

    return { success: true };
  } catch (error: any) {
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

    // Adjust Task total if it was a task entry
    if (oldData.type === 'TASK' && oldData.taskId) {
      const diffHours = (newSeconds - oldData.totalSeconds) / 3600;
      await adminDb.collection('tasks').doc(oldData.taskId).update({
        trackedHours: admin.firestore.FieldValue.increment(diffHours)
      });
    }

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
