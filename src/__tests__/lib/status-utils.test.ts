
import { isValidProjectTransition } from '../../lib/status-utils';

describe('APN Mission Lifecycle Guard', () => {
  test('should allow clinical progression path', () => {
    expect(isValidProjectTransition('PLANNING', 'APPROVED')).toBe(true);
    expect(isValidProjectTransition('ACTIVE', 'DEVELOPMENT')).toBe(true);
    expect(isValidProjectTransition('COMPLETED', 'ARCHIVED')).toBe(true);
  });

  test('should prohibit lifecycle regression', () => {
    expect(isValidProjectTransition('COMPLETED', 'PLANNING')).toBe(false);
    expect(isValidProjectTransition('ARCHIVED', 'ACTIVE')).toBe(false);
    expect(isValidProjectTransition('CANCELLED', 'ACTIVE')).toBe(false);
  });

  test('should allow self-transition (handshake identity)', () => {
    expect(isValidProjectTransition('ACTIVE', 'ACTIVE')).toBe(true);
  });
});
