'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Globe, Banknote } from 'lucide-react';
import { convertWithRates, CURRENCY_SYMBOLS, COUNTRY_CURRENCY_MAP } from '@/lib/currency-mesh';
import { cn } from '@/lib/utils';

/**
 * APN Dynamic Price Display Node
 * 
 * Orchestrates real-time capital conversion and geographic fallback.
 * Handshakes with the internal APN Finance API to protect secrets.
 * Supports exact Manual Country Pricing overrides with clinical fallback.
 */

interface PriceDisplayProps {
  basePrice: number;
  baseCurrency: string;
  pricingMode: 'AUTO_CONVERSION' | 'MANUAL_COUNTRY';
  countryPrices?: Record<string, string>;
  className?: string;
}

export function PriceDisplay({ 
  basePrice, 
  baseCurrency = 'USD', 
  pricingMode, 
  countryPrices = {},
  className 
}: PriceDisplayProps) {
  const [display, setDisplay] = useState({
    amount: basePrice,
    currency: baseCurrency,
    symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
    loading: true,
    isOverride: false
  });

  useEffect(() => {
    async function orchestratePrice() {
      try {
        // 1. Unified Geo Handshake
        const geoRes = await fetch('/api/geo');
        const geoData = await geoRes.json();
        const detectedCountry = geoData.country; // e.g. "CA", "US"
        const detectedCurrency = geoData.currency || 'USD';

        // 2. Logic Node: MANUAL OVERRIDE CHECK
        if (pricingMode === 'MANUAL_COUNTRY') {
          const overrideValue = countryPrices[detectedCountry];
          
          if (overrideValue) {
            const manualPrice = parseFloat(overrideValue);
            if (!isNaN(manualPrice)) {
              const mappedCurrency = COUNTRY_CURRENCY_MAP[detectedCountry] || 'USD';
              setDisplay({
                amount: manualPrice,
                currency: mappedCurrency,
                symbol: CURRENCY_SYMBOLS[mappedCurrency] || '$',
                loading: false,
                isOverride: true
              });
              return;
            }
          }
          
          // No override found for detected country: Terminate and trigger fallback
          throw new Error('COUNTRY_OVERRIDE_NOT_RESOLVED');
        }

        // 3. Logic Node: AUTO CONVERSION
        if (pricingMode === 'AUTO_CONVERSION') {
          // Handshake with internal Finance Gateway for exchange rates
          const rateRes = await fetch(`/api/finance/rates?base=${baseCurrency}`);
          const rateData = await rateRes.json();

          if (rateData.error) throw new Error(rateData.error);
          
          // Execute Conversion with clinical rounding rules
          const result = convertWithRates(basePrice, baseCurrency, detectedCurrency, rateData.rates);
          
          setDisplay({
            amount: result.amount,
            currency: result.currency,
            symbol: result.symbol,
            loading: false,
            isOverride: false
          });
          return;
        }

        // 4. Default Fallback
        throw new Error('NO_PROTOCOL_RESOLVED');

      } catch (e) {
        // CLINICAL FALLBACK: Stabilize on Base Node
        // This ensures the pricing card never breaks or displays malformed data.
        setDisplay({ 
          amount: basePrice, 
          currency: baseCurrency, 
          symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
          loading: false,
          isOverride: false
        });
      }
    }

    orchestratePrice();
  }, [basePrice, baseCurrency, pricingMode, JSON.stringify(countryPrices)]);

  return (
    <div className={cn("inline-flex items-baseline gap-2", className)}>
      {display.loading ? (
        <div className="flex items-center gap-2 text-muted-foreground animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-xl font-black uppercase tracking-tighter opacity-40">Syncing</span>
        </div>
      ) : (
        <>
          <span className="text-5xl font-black tracking-tighter text-gradient">
            {display.symbol}{display.amount.toLocaleString(undefined, { minimumFractionDigits: display.amount % 1 === 0 ? 0 : 2 })}
          </span>
          <div className="flex flex-col">
            <span className={cn(
              "text-[10px] font-black uppercase tracking-widest",
              display.isOverride ? "text-accent" : "text-primary/60"
            )}>
              {display.currency}
            </span>
            <div className="flex items-center gap-1 mt-0.5 opacity-40">
               {display.isOverride ? (
                 <Banknote className="w-2.5 h-2.5 text-accent" />
               ) : (
                 <Globe className="w-2.5 h-2.5 text-primary" />
               )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
