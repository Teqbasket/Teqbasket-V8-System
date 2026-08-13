import { 
  addDays, 
  addWeeks, 
  addMonths, 
  addYears 
} from 'date-fns';
import type { RecurrenceRule } from '@/types/domain';

/**
 * APN Reminder Utilities
 * Clinical recurrence logic isolated from the server action mesh.
 */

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

/**
 * Idempotency Check Utility
 */
export function isSameOccurrence(d1: Date, d2: Date): boolean {
  // Simple heuristic: if dispatches are within 1 minute of the same occurrence window, they are duplicates
  return Math.abs(d1.getTime() - d2.getTime()) < 60000;
}
