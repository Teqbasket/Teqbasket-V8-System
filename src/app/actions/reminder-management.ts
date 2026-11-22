'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import { calculateNextOccurrence, isSameOccurrence } from '@/lib/reminder-utils';
import * as admin from 'firebase-admin';
import { 
  format,
  isAfter, 
  isBefore
} from 'date-fns';
import type { Reminder, RecurrenceRule, NotificationChannel } from '@/types/domain';

/**
 * APN Reminder & Recurrence Kernel
 * Orchestrates clinical temporal dispatches with idempotent delivery safeguards.
 */

export async function stabilizeReminderNode(data: Partial<Reminder>, scope: 'INSTANCE' | 'SERIES' = 'SERIES') {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const docId = data.id || adminDb.collection('reminders').doc().id;
    const ref = adminDb.collection('reminders').doc(docId);

    const isNew = !data.id;
    
    // Process dates for Firestore
    const scheduledTime = data.scheduledTime instanceof Date 
      ? admin.firestore.Timestamp.fromDate(data.scheduledTime)
      : typeof data.scheduledTime === 'string' 
        ? admin.firestore.Timestamp.fromDate(new Date(data.scheduledTime))
        : data.scheduledTime;

    // --- IDENTITY MESH STABILIZATION ---
    // Ensure the creator and client are always in the participants array for unified querying.
    const participants = Array.from(new Set([
      actorUid,
      ...(data.participants || []),
      ...(data.clientId && data.clientId !== 'NONE' ? [data.clientId] : [])
    ]));

    const payload: any = {
      ...data,
      id: docId,
      userId: actorUid,
      status: data.status || 'PENDING',
      scheduledTime,
      nextOccurrence: scheduledTime,
      updatedAt: timestamp,
      isDeleted: false,
      participants,
      clientId: data.clientId === 'NONE' ? null : data.clientId,
      projectId: data.projectId === 'NONE' ? null : data.projectId,
      visibility: data.visibility || 'INTERNAL',
      isSeriesMaster: isNew ? (data.type === 'RECURRING') : data.isSeriesMaster,
      lastDispatchedAt: data.lastDispatchedAt || null,
      instanceIndex: data.instanceIndex || 0
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'REM');
      payload.createdAt = timestamp;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-temporal',
      action: isNew ? 'REMINDER_INITIALIZE' : `REMINDER_STABILIZE_${scope}`,
      resource: 'reminders',
      resourceId: docId,
      status: 'success',
      metadata: { title: data.title, type: data.type, visibility: payload.visibility }
    });

    return { success: true, id: docId };
  } catch (error: any) {
    console.error('[REMINDER KERNEL] Stabilization Failure:', error);
    return { success: false, error: error.message };
  }
}

/**
 * MISSION CRITICAL: Automatically initializes renewal milestones for a mission node.
 * Follows APN Guide: 30, 14, 7, 3, 1 day milestones.
 * Includes explicit collision prevention mesh.
 */
export async function initializeRenewalReminders(adminUid: string, projectId: string, channels: NotificationChannel[]) {
  try {
    if (!adminDb) throw new Error('Registry gateway offline.');

    const projectRef = adminDb.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    if (!projectDoc.exists) throw new Error('Project node not resolved.');
    const project = projectDoc.data()!;
    
    if (!project.targetDate) throw new Error('Temporal Anomaly: Target date missing for renewal calculation.');
    
    const targetDate = project.targetDate.toDate();
    const milestones = [30, 14, 7, 3, 1];
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    
    const batch = adminDb.batch();
    let createdCount = 0;

    for (const days of milestones) {
      const reminderDate = new Date(targetDate);
      reminderDate.setDate(reminderDate.getDate() - days);
      
      // Ensure we don't schedule in the past
      if (reminderDate < new Date()) continue;

      // DUPLICATE CHECK: Verify if this milestone node already exists for this project
      // We use a deterministic ID: REM_[PROJECT_ID]_[DAYS] to prevent redundancy
      const deterministicId = `REM_${projectId}_${days}`;
      const existingRef = adminDb.collection('reminders').doc(deterministicId);
      const existingDoc = await existingRef.get();
      
      if (existingDoc.exists && !existingDoc.data()?.isDeleted) {
        console.log(`[REMINDER KERNEL] Node ${deterministicId} already stabilized. Skipping.`);
        continue;
      }

      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial).replace('DOC', 'REM');

      batch.set(existingRef, {
        id: deterministicId,
        displayId,
        userId: adminUid,
        title: `Renewal: ${project.title} (${days}d)`,
        description: `Automatic milestone reminder for project ${project.displayId} reaching terminus in ${days} days.`,
        scheduledTime: admin.firestore.Timestamp.fromDate(reminderDate),
        nextOccurrence: admin.firestore.Timestamp.fromDate(reminderDate),
        status: 'PENDING',
        type: 'ONE_TIME',
        isSeriesMaster: false,
        channels: channels || ['IN_APP'],
        participants: project.team || [],
        clientId: project.clientId,
        projectId,
        visibility: 'INTERNAL',
        createdAt: timestamp,
        updatedAt: timestamp,
        isDeleted: false
      });
      
      createdCount++;
    }

    await batch.commit();

    await logAuditEvent({
      actorUid: adminUid,
      actorEmail: 'system-temporal',
      action: 'RENEWAL_REMINDERS_INITIALIZED',
      resource: 'reminders',
      resourceId: projectId,
      status: 'success',
      metadata: { count: createdCount, milestones }
    });

    return { success: true, count: createdCount };
  } catch (error: any) {
    console.error('[REMINDER KERNEL] Renewal Initialization Failure:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * High-Fidelity Dispatcher Mesh
 * Scans for due reminders and propagates dispatches across configured channels.
 * Enforces absolute idempotency via lastDispatchedAt tracking.
 */
export async function processDueReminders(adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_READ); 
    if (!isAuthorized) throw new Error('Unauthorized');

    const now = new Date();
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // 1. Query Mesh: All PENDING or SNOOZED nodes where nextOccurrence <= now
    const dueSnap = await adminDb.collection('reminders')
      .where('isDeleted', '==', false)
      .where('status', 'in', ['PENDING', 'SNOOZED'])
      .where('nextOccurrence', '<=', admin.firestore.Timestamp.fromDate(now))
      .get();

    if (dueSnap.empty) return { success: true, processedCount: 0 };

    let processedCount = 0;

    for (const doc of dueSnap.docs) {
      const reminder = doc.data() as Reminder;
      
      // Idempotency Check: Verify if we already dispatched for this specific instance/window
      const lastDispatch = reminder.lastDispatchedAt?.toDate();
      const nextOccurrence = reminder.nextOccurrence.toDate();

      // If lastDispatch exists and matches the current nextOccurrence window, skip
      if (lastDispatch && isSameOccurrence(lastDispatch, nextOccurrence)) {
        console.log(`[REMINDER DISPATCH] Skipping already processed node: ${reminder.displayId}`);
        continue;
      }

      // 2. Dispatch Multi-Channel Handshake
      const recipients = new Set<string>([reminder.userId, ...reminder.participants]);
      
      const payload = {
        title: reminder.title,
        description: reminder.description,
        time_label: format(nextOccurrence, 'HH:mm'),
        resource: 'reminders',
        resourceId: doc.id,
        severity: 'info'
      };

      for (const uid of recipients) {
        await dispatchNotification('REMINDER_ALERT', uid, payload);
      }

      // 3. Atomically Update Dispatch Metadata
      await doc.ref.update({
        lastDispatchedAt: timestamp,
        updatedAt: timestamp
      });

      processedCount++;
    }

    return { success: true, processedCount };
  } catch (error: any) {
    console.error('[REMINDER DISPATCH] Cycle Failure:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Transitions an occurrence to completion and automatically calculate the next node in the series.
 */
export async function completeReminderInstance(reminderId: string) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const ref = adminDb.collection('reminders').doc(reminderId);
    const doc = await ref.get();
    if (!doc.exists) throw new Error('Reminder node not resolved.');

    const data = doc.data() as Reminder;
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    if (data.type === 'ONE_TIME' || !data.recurrence) {
      await ref.update({
        status: 'COMPLETED',
        completedAt: timestamp,
        updatedAt: timestamp
      });
    } else {
      const nextDate = calculateNextOccurrence(data.nextOccurrence.toDate(), data.recurrence);
      
      const isEndReached = data.recurrence.endDate && isAfter(nextDate, data.recurrence.endDate.toDate());
      const isCountReached = data.recurrence.count && (data.instanceIndex || 0) + 1 >= data.recurrence.count;

      if (nextDate && !isEndReached && !isCountReached) {
        await ref.update({
          status: 'PENDING',
          instanceIndex: (data.instanceIndex || 0) + 1,
          nextOccurrence: admin.firestore.Timestamp.fromDate(nextDate),
          snoozedUntil: null,
          updatedAt: timestamp
        });
      } else {
        await ref.update({
          status: 'COMPLETED',
          completedAt: timestamp,
          updatedAt: timestamp
        });
      }
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function snoozeReminder(reminderId: string, minutes: number) {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    const snoozeDate = new Date(Date.now() + minutes * 60000);
    
    await adminDb.collection('reminders').doc(reminderId).update({
      status: 'SNOOZED',
      snoozedUntil: admin.firestore.Timestamp.fromDate(snoozeDate),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function purgeReminderNode(id: string, scope: 'INSTANCE' | 'SERIES' = 'INSTANCE') {
  try {
    const actorUid = await getVerifiedUid();
    if (!actorUid) throw new Error('Unauthenticated');

    if (scope === 'SERIES') {
      await adminDb.collection('reminders').doc(id).update({
        isDeleted: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } else {
      return completeReminderInstance(id);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
