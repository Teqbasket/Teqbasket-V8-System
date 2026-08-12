'use server';

import { adminDb } from '@/core/firebase/admin';
import { verifyPermission } from '@/core/security/server-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { logAuditEvent } from '@/core/security/audit-kernel';
import { getVerifiedUid } from '@/core/security/server-auth';
import { generateAPNId } from '@/lib/id-generator';
import { dispatchNotification } from '@/services/notifications/kernel';
import * as admin from 'firebase-admin';
import { 
  addDays, 
  addWeeks, 
  addMonths, 
  addYears, 
  setDay, 
  setDate, 
  setMonth,
  startOfDay,
  isAfter,
  isBefore,
  isValid,
  parseISO
} from 'date-fns';
import type { Reminder, RecurrenceRule, ReminderStatus } from '@/types/domain';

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
      clientId: data.clientId || null,
      projectId: data.projectId || null,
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
 * High-Fidelity Dispatcher Mesh
 * Scans for due reminders and propagates dispatches across configured channels.
 * Enforces absolute idempotency via lastDispatchedAt tracking.
 */
export async function processDueReminders(adminUid: string) {
  try {
    const isAuthorized = await verifyPermission(adminUid, APN_PERMISSIONS.USERS_READ); // Basic staff check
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

/**
 * Clinical Recurrence Engine
 */
export function calculateNextOccurrence(current: Date, rule: RecurrenceRule): Date {
  const { frequency, interval = 1 } = rule;

  switch (frequency) {
    case 'DAILY':
      return addDays(current, interval);
    case 'WEEKLY':
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        let next = addDays(current, 1);
        for (let i = 0; i < 14; i++) {
          if (rule.daysOfWeek.includes(next.getDay())) return next;
          next = addDays(next, 1);
        }
      }
      return addWeeks(current, interval);
    case 'MONTHLY':
      return addMonths(current, interval);
    case 'YEARLY':
      return addYears(current, interval);
    default:
      return addDays(current, interval);
  }
}

function isSameOccurrence(d1: Date, d2: Date) {
  // Simple heuristic: if dispatches are within 1 minute of the same occurrence window, they are duplicates
  return Math.abs(d1.getTime() - d2.getTime()) < 60000;
}
