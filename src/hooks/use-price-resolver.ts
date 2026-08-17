'use client';

import { useState, useEffect } from 'react';
import { convertWithRates, CURRENCY_SYMBOLS, COUNTRY_CURRENCY_MAP } from '@/lib/currency-mesh';
import type { PricingMode } from '@/types/domain';

/**
 * APN Global Pricing Resolver Hook
 * 
 * The single clinical source of truth for price resolution across the ecosystem.
 * Orchestrates geo-detection, exchange rates, and manual overrides into a 
 * standardized resolved price object.
 */

export interface ResolvedPrice {
  amount: number;
  currency: string;
  symbol: string;
  mode: PricingMode;
  isFallback: boolean;
  isLoading: boolean;
}

export function usePriceResolver(
  basePrice: number,
  baseCurrency: string = 'USD',
  pricingMode: PricingMode = 'AUTO_CONVERSION',
  countryPrices: Record<string, string> = {}
) {
  const [resolved, setResolved] = useState<ResolvedPrice>({
    amount: basePrice,
    currency: baseCurrency,
    symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
    mode: pricingMode,
    isFallback: false,
    isLoading: true,
  });

  useEffect(() => {
    async function resolve() {
      try {
        // 1. Unified Geo Handshake
        const geoRes = await fetch('/api/geo');
        if (!geoRes.ok) throw new Error('GEO_GATEWAY_OFFLINE');
        const geoData = await geoRes.json();
        
        const detectedCountry = geoData.country; // e.g. "CA"
        const targetCurrency = geoData.currency || 'USD';

        // 2. Logic Node: MANUAL OVERRIDE
        if (pricingMode === 'MANUAL_COUNTRY') {
          const overrideValue = countryPrices[detectedCountry];
          
          if (overrideValue) {
            const manualPrice = parseFloat(overrideValue);
            if (!isNaN(manualPrice)) {
              const mappedCurrency = COUNTRY_CURRENCY_MAP[detectedCountry] || 'USD';
              setResolved({
                amount: manualPrice,
                currency: mappedCurrency,
                symbol: CURRENCY_SYMBOLS[mappedCurrency] || '$',
                mode: 'MANUAL_COUNTRY',
                isFallback: false,
                isLoading: false
              });
              return;
            }
          }
          // No override: Trigger Fallback Protocol
          throw new Error('OVERRIDE_NOT_RESOLVED');
        }

        // 3. Logic Node: AUTO CONVERSION
        if (pricingMode === 'AUTO_CONVERSION') {
          const rateRes = await fetch(`/api/finance/rates?base=${baseCurrency}`);
          if (!rateRes.ok) throw new Error('RATES_GATEWAY_OFFLINE');
          const rateData = await rateRes.json();

          if (rateData.error) throw new Error(rateData.error);
          
          const result = convertWithRates(basePrice, baseCurrency, targetCurrency, rateData.rates);
          
          setResolved({
            amount: result.amount,
            currency: result.currency,
            symbol: result.symbol,
            mode: 'AUTO_CONVERSION',
            isFallback: false,
            isLoading: false
          });
          return;
        }

        throw new Error('NO_PROTOCOL_MATCH');

      } catch (e) {
        // CLINICAL FALLBACK: Stabilize on Base Registry Node
        setResolved({
          amount: basePrice,
          currency: baseCurrency,
          symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
          mode: pricingMode,
          isFallback: true,
          isLoading: false
        });
      }
    }

    resolve();
  }, [basePrice, baseCurrency, pricingMode, JSON.stringify(countryPrices)]);

  return resolved;
}
