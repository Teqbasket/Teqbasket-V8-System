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

    const payload: any = {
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
      payload.displayId = generateAPNId('DOC', serial).replace('DOC', 'REM');
      payload.createdAt = timestamp;
      payload.instanceIndex = 0;
      await ref.set(payload);
    } else {
      // If editing an instance of a series but not the master, we could fork it
      // For this implementation, we support editing the Master Series or a standalone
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
 * Transition an occurrence to completion and automatically calculate the next node in the series.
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
      // Recurring Logic: Stabilize current and calculate next valid temporal coordinate
      const nextDate = calculateNextOccurrence(data.nextOccurrence.toDate(), data.recurrence);
      
      const isEndReached = data.recurrence.endDate && isAfter(nextDate, data.recurrence.endDate.toDate());
      const isCountReached = data.recurrence.count && (data.instanceIndex || 0) + 1 >= data.recurrence.count;

      if (nextDate && !isEndReached && !isCountReached) {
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
      // Cancellation logic for an instance in a recurring series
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
 * Enforces timezone-safe addition for months and years.
 */
export function calculateNextOccurrence(current: Date, rule: RecurrenceRule): Date {
  const { frequency, interval = 1 } = rule;

  switch (frequency) {
    case 'DAILY':
      return addDays(current, interval);
    case 'WEEKLY':
      // If daysOfWeek are specified, find the next day in the set
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        let next = addDays(current, 1);
        // Look up to 14 days ahead to find the next match in the set
        for (let i = 0; i < 14; i++) {
          if (rule.daysOfWeek.includes(next.getDay())) return next;
          next = addDays(next, 1);
        }
      }
      return addWeeks(current, interval);
    case 'MONTHLY':
      // Timezone-safe month addition. date-fns handles 31st of Jan -> 28/29th of Feb correctly.
      return addMonths(current, interval);
    case 'YEARLY':
      return addYears(current, interval);
    case 'CUSTOM':
      // Custom usually follows day-of-week logic similar to Weekly but with specific intervals
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        let next = addDays(current, 1);
        for (let i = 0; i < 31; i++) {
          if (rule.daysOfWeek.includes(next.getDay())) return next;
          next = addDays(next, 1);
        }
      }
      return addDays(current, interval);
    default:
      return addDays(current, interval);
  }
}
