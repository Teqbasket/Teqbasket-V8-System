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
 * 
 * Includes Simulation Mesh support for administrative previewing.
 */

export interface ResolvedPrice {
  amount: number;
  currency: string;
  symbol: string;
  mode: PricingMode;
  isFallback: boolean;
  isLoading: boolean;
}

export interface SimulationContext {
  simulateCountry?: string;
  simulateCurrency?: string;
}

export function usePriceResolver(
  basePrice: number,
  baseCurrency: string = 'USD',
  pricingMode: PricingMode = 'AUTO_CONVERSION',
  countryPrices: Record<string, string> = {},
  simulation?: SimulationContext
) {
  const { selectedCurrency, detectedCountry, isLoading: contextLoading } = useCurrency();
  
  const [resolved, setResolved] = useState<ResolvedPrice>({
    amount: isNaN(basePrice) ? 0 : basePrice,
    currency: baseCurrency,
    symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
    mode: pricingMode,
    isFallback: false,
    isLoading: true,
  });

  useEffect(() => {
    if (contextLoading && !simulation) return;

    async function resolve() {
      const fallbackAmount = isNaN(basePrice) ? 0 : basePrice;

      try {
        // Resolve target environment nodes
        const activeCurrency = simulation?.simulateCurrency || selectedCurrency;
        const activeCountry = simulation?.simulateCountry || detectedCountry;

        // 1. Logic Node: MANUAL COUNTRY PRICING
        if (pricingMode === 'MANUAL_COUNTRY') {
          // If simulating, we prioritize the simulated country node
          // Otherwise, we look up the country associated with the user's selected currency
          const targetCountryCode = simulation?.simulateCountry || 
            (localStorage.getItem('apn_selected_currency') ? CURRENCY_TO_COUNTRY_MAP[activeCurrency] : activeCountry);

          const overrideValue = countryPrices[targetCountryCode || ''];
          
          if (overrideValue) {
            const manualPrice = parseFloat(overrideValue);
            if (!isNaN(manualPrice)) {
              setResolved({
                amount: manualPrice,
                currency: activeCurrency,
                symbol: CURRENCY_SYMBOLS[activeCurrency] || '$',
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
          if (activeCurrency === baseCurrency) {
            setResolved({
              amount: fallbackAmount,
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
          
          const result = convertWithRates(fallbackAmount, baseCurrency, activeCurrency, rateData.rates);
          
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
        const activeCurrency = simulation?.simulateCurrency || selectedCurrency;
        setResolved({
          amount: fallbackAmount,
          currency: baseCurrency,
          symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
          mode: pricingMode,
          isFallback: true,
          isLoading: false
        });
      }
    }

    resolve();
  }, [
    basePrice, 
    baseCurrency, 
    pricingMode, 
    JSON.stringify(countryPrices), 
    selectedCurrency, 
    detectedCountry, 
    contextLoading,
    simulation?.simulateCountry,
    simulation?.simulateCurrency
  ]);

  return resolved;
}
