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
  isBefore
} from 'date-fns';
import type { Reminder, RecurrenceRule, ReminderStatus } from '@/types/domain';

/**
 * APN Reminder & Recurrence Kernel
 * Orchestrates clinical temporal dispatches with idempotent delivery safeguards.
 */

export async function stabilizeReminderNode(data: Partial<Reminder>) {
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
      : data.scheduledTime;

    const payload = {
      ...data,
      id: docId,
      userId: actorUid,
      status: data.status || 'PENDING',
      scheduledTime,
      nextOccurrence: scheduledTime,
      updatedAt: timestamp,
      isDeleted: false,
      participants: data.participants || [],
      clientId: data.clientId || null,
      projectId: data.projectId || null,
      visibility: data.visibility || 'INTERNAL',
      isSeriesMaster: isNew ? (data.type === 'RECURRING') : data.isSeriesMaster
    };

    if (isNew) {
      const serial = Math.floor(Math.random() * 1000000);
      (payload as any).displayId = generateAPNId('DOC', serial).replace('DOC', 'REM');
      (payload as any).createdAt = timestamp;
      (payload as any).instanceIndex = 0;
      await ref.set(payload);
    } else {
      await ref.update(payload);
    }

    await logAuditEvent({
      actorUid: actorUid,
      actorEmail: 'system-temporal',
      action: isNew ? 'REMINDER_INITIALIZE' : 'REMINDER_STABILIZE',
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
 * Transition an occurrence to completion and optionally generate the next node.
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
      // Recurring Logic: Stabilize current and calculate next
      const nextDate = calculateNextOccurrence(data.nextOccurrence.toDate(), data.recurrence);
      
      if (nextDate && (!data.recurrence.endDate || isBefore(nextDate, data.recurrence.endDate.toDate()))) {
        await ref.update({
          status: 'PENDING',
          instanceIndex: (data.instanceIndex || 0) + 1,
          nextOccurrence: admin.firestore.Timestamp.fromDate(nextDate),
          lastDispatchedAt: null, // Reset for next cycle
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

/**
 * Temporarily isolates a reminder node with a temporal offset.
 */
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

/**
 * Purges an entire series or a specific occurrence.
 */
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
      // Cancellation logic for instance usually implies skipping to next or deleting if one-time
      return completeReminderInstance(id);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Clinical Recurrence Engine
 * Calculates the next valid temporal coordinate based on frequency rules.
 */
function calculateNextOccurrence(current: Date, rule: RecurrenceRule): Date | null {
  const { frequency, interval = 1 } = rule;

  switch (frequency) {
    case 'DAILY':
      return addDays(current, interval);
    case 'WEEKLY':
      return addWeeks(current, interval);
    case 'MONTHLY':
      // Timezone-safe month addition. Handles 31st of Jan -> 28/29th of Feb correctly.
      return addMonths(current, interval);
    case 'YEARLY':
      return addYears(current, interval);
    case 'CUSTOM':
      // Placeholder for custom logic: e.g. specific days of week
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        // Simple logic: add 1 day until we hit a day in the array
        let next = addDays(current, 1);
        for (let i = 0; i < 7; i++) {
          if (rule.daysOfWeek.includes(next.getDay())) return next;
          next = addDays(next, 1);
        }
      }
      return addDays(current, 1);
    default:
      return null;
  }
}
