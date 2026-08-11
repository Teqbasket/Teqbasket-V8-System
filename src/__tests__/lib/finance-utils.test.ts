
import { calculateInvoiceTotals, calculateProfit, calculateTrend } from '../../lib/finance-utils';

describe('APN Finance Intelligence Mesh', () => {
  describe('Invoice Totals', () => {
    test('should clinically calculate totals with 13% tax mesh', () => {
      const result = calculateInvoiceTotals(100, 13);
      expect(result.amount).toBe(100);
      expect(result.tax).toBe(13);
      expect(result.total).toBe(113);
    });

    test('should handle fractional stabilization values', () => {
      const result = calculateInvoiceTotals(1240.50, 8.5);
      expect(result.tax).toBe(105.44);
      expect(result.total).toBe(1345.94);
    });
  });

  describe('Trend Analysis', () => {
    test('should calculate positive revenue velocity', () => {
      const trend = calculateTrend(15000, 10000);
      expect(trend).toBe(50);
    });

    test('should handle regression trends', () => {
      const trend = calculateTrend(5000, 10000);
      expect(trend).toBe(-50);
    });

    test('should return 100% delta for zero-baseline growth', () => {
      expect(calculateTrend(100, 0)).toBe(100);
    });
  });
});
