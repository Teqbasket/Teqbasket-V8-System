
import 'server-only';
/**
 * APN Authoritative Pricing Service
 * 
 * The single clinical source of truth for server-side price resolution.
 * Decoupled from shared UI utilities to prevent server-only leaks to the client.
 */
import { getStabilizedRates } from '@/services/exchange-rate-service';
import { CURRENCY_TO_COUNTRY_MAP, convertWithRates } from '@/lib/currency-mesh';
import type { ManagedContentNode, PricingMode } from '@/types/domain';

/**
 * AUTHORITATIVE SERVER-SIDE PRICE RESOLVER
 * 
 * Zero-Trust Decision Engine. Does not rely on client inputs.
 * Mirror logic of usePriceResolver but executes within the secure server runtime.
 */
export async function resolvePackagePriceServer(
  packageNode: ManagedContentNode,
  targetCurrency: string,
  detectedCountry: string = 'US'
): Promise<{ amount: number; currency: string; isFallback: boolean }> {
  const meta = packageNode.metadata || {};
  const basePrice = parseFloat(meta.basePrice?.toString() || '0');
  const baseCurrency = meta.baseCurrency || 'USD';
  const pricingMode = (meta.pricingMode || 'AUTO_CONVERSION') as PricingMode;
  const countryPrices = (meta.countryPrices || {}) as Record<string, string>;

  try {
    // 1. Logic Node: MANUAL COUNTRY PRICING
    if (pricingMode === 'MANUAL_COUNTRY') {
      const targetCountryCode = CURRENCY_TO_COUNTRY_MAP[targetCurrency] || detectedCountry;
      const overrideValue = countryPrices[targetCountryCode];
      
      if (overrideValue) {
        const manualPrice = parseFloat(overrideValue);
        if (!isNaN(manualPrice)) {
          return { amount: manualPrice, currency: targetCurrency, isFallback: false };
        }
      }
      // Fail Safe to Base Registry
      return { amount: basePrice, currency: baseCurrency, isFallback: true };
    }

    // 2. Logic Node: AUTO CONVERSION
    if (pricingMode === 'AUTO_CONVERSION') {
      if (targetCurrency === baseCurrency) {
        return { amount: basePrice, currency: baseCurrency, isFallback: false };
      }

      const rates = await getStabilizedRates(baseCurrency);
      if (!rates) throw new Error('RATES_GATEWAY_OFFLINE');
      
      const result = convertWithRates(basePrice, baseCurrency, targetCurrency, rates.rates);
      return { amount: result.amount, currency: result.currency, isFallback: false };
    }

    return { amount: basePrice, currency: baseCurrency, isFallback: true };
  } catch (error) {
    console.error('[PRICING SERVICE] Server Resolution Failure:', error);
    return { amount: basePrice, currency: baseCurrency, isFallback: true };
  }
}
