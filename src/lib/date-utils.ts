
import { differenceInDays, startOfDay } from 'date-fns';

/**
 * APN Temporal Intelligence Utilities
 */

/**
 * Determines the current milestone state for a target date against a specific schedule.
 */
export function getDeadlineMilestone(
  targetDate: Date, 
  now: Date, 
  schedule: number[]
): number | 'OVERDUE' | null {
  const daysRemaining = differenceInDays(startOfDay(targetDate), startOfDay(now));
  
  if (daysRemaining < 0) return 'OVERDUE';
  if (schedule.includes(daysRemaining)) return daysRemaining;
  
  return null;
}
