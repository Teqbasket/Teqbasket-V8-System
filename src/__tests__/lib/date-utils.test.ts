
import { getDeadlineMilestone } from '../../lib/date-utils';
import { addDays, subDays } from 'date-fns';

describe('APN Temporal Intelligence Mesh', () => {
  const schedule = [30, 14, 7, 3, 1, 0];
  const now = new Date('2025-01-01T12:00:00Z');

  test('should detect OVERDUE terminus nodes', () => {
    const target = subDays(now, 1);
    expect(getDeadlineMilestone(target, now, schedule)).toBe('OVERDUE');
  });

  test('should detect exact milestone handshakes', () => {
    const target = addDays(now, 7);
    expect(getDeadlineMilestone(target, now, schedule)).toBe(7);
  });

  test('should ignore non-milestone temporal dates', () => {
    const target = addDays(now, 5);
    expect(getDeadlineMilestone(target, now, schedule)).toBeNull();
  });

  test('should detect immediate due date (0 days)', () => {
    const target = now;
    expect(getDeadlineMilestone(target, now, schedule)).toBe(0);
  });
});
