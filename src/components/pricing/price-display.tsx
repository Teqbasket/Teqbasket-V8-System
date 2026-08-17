'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Globe } from 'lucide-react';
import { convertPrice } from '@/lib/currency-mesh';
import { cn } from '@/lib/utils';

/**
 * APN Dynamic Price Display Node
 * 
 * Orchestrates real-time capital conversion and geographic fallback.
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
    symbol: '$',
    loading: pricingMode === 'AUTO_CONVERSION'
  });

  useEffect(() => {
    async function orchestratePrice() {
      if (pricingMode === 'MANUAL_COUNTRY') {
        // Implementation for manual country pricing would resolve geo then check countryPrices ledger
        // For now, stabilizing on base as fallback
        setDisplay(prev => ({ ...prev, loading: false }));
        return;
      }

      if (pricingMode === 'AUTO_CONVERSION') {
        try {
          // 1. Handshake with Geo Node
          const geoRes = await fetch('/api/geo');
          const geoData = await geoRes.json();
          
          // 2. Execute Conversion
          const result = await convertPrice(basePrice, baseCurrency, geoData.currency);
          
          setDisplay({
            amount: result.amount,
            currency: result.currency,
            symbol: result.symbol,
            loading: false
          });
        } catch (e) {
          console.warn('[PRICE NODE] Conversion handshake timeout. Using registry base.');
          setDisplay(prev => ({ ...prev, loading: false }));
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
          <span className="text-xl font-black">SYNCING</span>
        </div>
      ) : (
        <>
          <span className="text-5xl font-black tracking-tighter text-gradient">
            {display.symbol}{display.amount.toLocaleString()}
          </span>
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">
              {display.currency}
            </span>
            {pricingMode === 'AUTO_CONVERSION' && (
              <Globe className="w-2.5 h-2.5 text-primary/30" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
