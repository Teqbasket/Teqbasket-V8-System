'use client';

import { useState, useEffect } from 'react';
import { convertWithRates, CURRENCY_SYMBOLS, CURRENCY_TO_COUNTRY_MAP } from '@/lib/currency-mesh';
import { useCurrency } from '@/components/currency-context';
import type { PricingMode } from '@/types/domain';

/**
 * APN Global Pricing Resolver Hook
 * 
 * The single clinical source of truth for price resolution across the ecosystem.
 * Responsive to global currency selection and package-specific pricing modes.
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
  const { selectedCurrency, detectedCountry, isLoading: contextLoading } = useCurrency();
  
  const [resolved, setResolved] = useState<ResolvedPrice>({
    amount: basePrice,
    currency: baseCurrency,
    symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
    mode: pricingMode,
    isFallback: false,
    isLoading: true,
  });

  useEffect(() => {
    if (contextLoading) return;

    async function resolve() {
      try {
        // 1. Logic Node: MANUAL COUNTRY PRICING
        if (pricingMode === 'MANUAL_COUNTRY') {
          // Determine the target country node to check for manual override
          // If the user hasn't manually selected a currency, we use detected country
          // If they HAVE, we find a country associated with that currency
          const hasManualSelection = localStorage.getItem('apn_selected_currency');
          const targetCountryCode = hasManualSelection 
            ? CURRENCY_TO_COUNTRY_MAP[selectedCurrency] 
            : detectedCountry;

          const overrideValue = countryPrices[targetCountryCode || ''];
          
          if (overrideValue) {
            const manualPrice = parseFloat(overrideValue);
            if (!isNaN(manualPrice)) {
              setResolved({
                amount: manualPrice,
                currency: selectedCurrency,
                symbol: CURRENCY_SYMBOLS[selectedCurrency] || '$',
                mode: 'MANUAL_COUNTRY',
                isFallback: false,
                isLoading: false
              });
              return;
            }
          }
          // No valid override resolved: Trigger Fallback Protocol
          throw new Error('OVERRIDE_NOT_RESOLVED');
        }

        // 2. Logic Node: AUTO CONVERSION
        if (pricingMode === 'AUTO_CONVERSION') {
          // If selection matches base, skip conversion fetch
          if (selectedCurrency === baseCurrency) {
            setResolved({
              amount: basePrice,
              currency: baseCurrency,
              symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
              mode: 'AUTO_CONVERSION',
              isFallback: false,
              isLoading: false
            });
            return;
          }

          const rateRes = await fetch(`/api/finance/rates?base=${baseCurrency}`);
          if (!rateRes.ok) throw new Error('RATES_GATEWAY_OFFLINE');
          const rateData = await rateRes.json();

          if (rateData.error) throw new Error(rateData.error);
          
          const result = convertWithRates(basePrice, baseCurrency, selectedCurrency, rateData.rates);
          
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
  }, [basePrice, baseCurrency, pricingMode, JSON.stringify(countryPrices), selectedCurrency, detectedCountry, contextLoading]);

  return resolved;
}
