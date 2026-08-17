'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Globe } from 'lucide-react';
import { convertWithRates, CURRENCY_SYMBOLS } from '@/lib/currency-mesh';
import { cn } from '@/lib/utils';

/**
 * APN Dynamic Price Display Node
 * 
 * Orchestrates real-time capital conversion and geographic fallback.
 * Handshakes with the internal APN Finance API to protect secrets.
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
    loading: pricingMode === 'AUTO_CONVERSION'
  });

  useEffect(() => {
    async function orchestratePrice() {
      // Logic node for manual overrides
      if (pricingMode === 'MANUAL_COUNTRY') {
        // Future expansion: Resolve geo and check countryPrices ledger
        setDisplay(prev => ({ ...prev, loading: false }));
        return;
      }

      // Logic node for automated orchestration
      if (pricingMode === 'AUTO_CONVERSION') {
        try {
          // 1. Handshake with Geo Node to resolve visitor currency
          const geoRes = await fetch('/api/geo');
          const geoData = await geoRes.json();
          const targetCurrency = geoData.currency || 'USD';

          // 2. Handshake with internal Finance Gateway for exchange rates
          const rateRes = await fetch(`/api/finance/rates?base=${baseCurrency}`);
          const rateData = await rateRes.json();

          if (rateData.error) throw new Error(rateData.error);
          
          // 3. Execute Conversion with clinical rounding rules
          const result = convertWithRates(basePrice, baseCurrency, targetCurrency, rateData.rates);
          
          setDisplay({
            amount: result.amount,
            currency: result.currency,
            symbol: result.symbol,
            loading: false
          });
        } catch (e) {
          console.warn('[PRICE NODE] Conversion handshake timeout. Stabilizing on registry base.');
          setDisplay(prev => ({ 
            ...prev, 
            amount: basePrice, 
            currency: baseCurrency, 
            symbol: CURRENCY_SYMBOLS[baseCurrency] || '$',
            loading: false 
          }));
        }
      }
    }

    orchestratePrice();
  }, [basePrice, baseCurrency, pricingMode]);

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
            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">
              {display.currency}
            </span>
            {pricingMode === 'AUTO_CONVERSION' && (
              <Globe className="w-2.5 h-2.5 text-primary/30 mt-0.5" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
