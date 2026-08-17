/**
 * APN Global Currency & Exchange Mesh
 * 
 * Orchestrates clinical country-to-currency mapping and real-time 
 * capital conversion with intelligent registry fallbacks.
 */

export const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  'CA': 'CAD',
  'US': 'USD',
  'LK': 'LKR',
  'IN': 'INR',
  'GB': 'GBP',
  'DE': 'EUR',
  'FR': 'EUR',
  'IT': 'EUR',
  'ES': 'EUR',
};

/**
 * Reverse mapping for resolving manual overrides based on selected currency.
 */
export const CURRENCY_TO_COUNTRY_MAP: Record<string, string> = {
  'CAD': 'CA',
  'USD': 'US',
  'LKR': 'LK',
  'INR': 'IN',
  'GBP': 'GB',
  'EUR': 'DE',
};

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', label: 'US Dollar', symbol: '$' },
  { code: 'CAD', label: 'CA Dollar', symbol: '$' },
  { code: 'GBP', label: 'Pound Sterling', symbol: '£' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { code: 'LKR', label: 'Sri Lankan Rupee', symbol: 'Rs.' },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  'USD': '$',
  'CAD': '$',
  'GBP': '£',
  'EUR': '€',
  'INR': '₹',
  'LKR': 'Rs.',
};

export interface ExchangeRateData {
  rates: Record<string, number>;
  base: string;
  timestamp: number;
}

/**
 * Professional Rounding Mesh
 * Defines consistent rules for regional capital display.
 */
export function formatCurrencyValue(amount: number, currency: string): number {
  // 1. High-value whole-unit currencies
  if (['LKR', 'INR', 'JPY'].includes(currency)) {
    return Math.round(amount);
  }
  
  // 2. Standard 2-decimal currencies (Western Mesh)
  // We round to 2 decimals but enforce .00 if needed in the UI
  return Math.round(amount * 100) / 100;
}

/**
 * Forensicially converts a base value to target currency.
 * Consumed by components that have fetched rates from the internal gateway.
 */
export function convertWithRates(
  amount: number, 
  from: string, 
  to: string,
  rates: Record<string, number>
): { amount: number; currency: string; symbol: string } {
  if (from === to) {
    return { amount, currency: to, symbol: CURRENCY_SYMBOLS[to] || to };
  }

  // Use USD as the intermediate pivot if necessary, or calculate direct cross-rate
  // er-api.com returns rates relative to base.
  const rate = rates[to];
  
  if (!rate) {
    console.warn(`[CURRENCY MESH] Rate for ${to} not found in current payload.`);
    return { amount, currency: from, symbol: CURRENCY_SYMBOLS[from] || from };
  }

  const converted = amount * rate;
  
  return {
    amount: formatCurrencyValue(converted, to),
    currency: to,
    symbol: CURRENCY_SYMBOLS[to] || to
  };
}
