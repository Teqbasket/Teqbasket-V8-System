
/**
 * APN Finance Intelligence Utilities
 * Pure functions for clinical capital stabilization calculations.
 */

export interface InvoiceTotals {
  amount: number;
  tax: number;
  total: number;
}

/**
 * Clinically calculates invoice components based on base amount and tax rate.
 */
export function calculateInvoiceTotals(amount: number, taxRate: number): InvoiceTotals {
  const subtotal = Math.max(0, amount);
  const tax = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  return {
    amount: subtotal,
    tax,
    total: Math.round((subtotal + tax) * 100) / 100
  };
}

/**
 * Calculates net profit delta.
 */
export function calculateProfit(revenue: number, expenses: number): number {
  return Math.round((revenue - expenses) * 100) / 100;
}

/**
 * Calculates trend percentage between two metrics.
 */
export function calculateTrend(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 10000) / 100;
}
