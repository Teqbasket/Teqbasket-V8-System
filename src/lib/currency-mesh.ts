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

let rateCache: { data: ExchangeRateData; expiry: number } | null = null;
const CACHE_DURATION = 3600000; // 1 Hour

/**
 * Synchronizes with the global exchange rate mesh.
 */
export async function getExchangeRates(base: string = 'USD'): Promise<ExchangeRateData | null> {
  const now = Date.now();
  if (rateCache && rateCache.expiry > now && rateCache.data.base === base) {
    return rateCache.data;
  }

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    const data = await response.json();
    
    if (data.result === 'success') {
      rateCache = {
        data: {
          rates: data.rates,
          base: data.base_code,
          timestamp: data.time_last_update_unix
        },
        expiry: now + CACHE_DURATION
      };
      return rateCache.data;
    }
    return null;
  } catch (error) {
    console.error('[CURRENCY MESH] Rate Sync Failure:', error);
    return null;
  }
}

/**
 * Forensicially converts a base value to target currency.
 */
export async function convertPrice(
  amount: number, 
  from: string, 
  to: string
): Promise<{ amount: number; currency: string; symbol: string }> {
  if (from === to) {
    return { amount, currency: to, symbol: CURRENCY_SYMBOLS[to] || to };
  }

  const rates = await getExchangeRates(from);
  if (!rates || !rates.rates[to]) {
    return { amount, currency: from, symbol: CURRENCY_SYMBOLS[from] || from };
  }

  const converted = amount * rates.rates[to];
  return {
    amount: Math.round(converted), // Registry standard: Whole units or rounded decimals
    currency: to,
    symbol: CURRENCY_SYMBOLS[to] || to
  };
}
