
import { generateAPNId, isValidAPNId } from '../../lib/id-generator';

describe('APN ID Generator Kernel', () => {
  test('should generate high-precision ID format', () => {
    const year = new Date().getFullYear();
    const id = generateAPNId('PRJ', 412);
    expect(id).toBe(`APN-PRJ-${year}-000412`);
  });

  test('should satisfy valid ID regex pattern', () => {
    const id = generateAPNId('INV', 1);
    expect(isValidAPNId(id)).toBe(true);
  });

  test('should reject malformed registry IDs', () => {
    expect(isValidAPNId('APN-PRJ-2025-001')).toBe(false);
    expect(isValidAPNId('APN-XXX-2025-000001')).toBe(false);
    expect(isValidAPNId('PRJ-2025-000001')).toBe(false);
  });
});
