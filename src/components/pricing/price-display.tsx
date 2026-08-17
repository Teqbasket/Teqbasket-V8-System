'use client';

import React from 'react';
import { Loader2, Globe, Banknote, ShieldCheck } from 'lucide-react';
import { usePriceResolver } from '@/hooks/use-price-resolver';
import { cn } from '@/lib/utils';
import type { PricingMode } from '@/types/domain';

/**
 * APN Dynamic Price Display Node
 * 
 * Reuses the centralized usePriceResolver hook to decide and render the final capital node.
 * Implements clinical visual feedback for the synchronization phase.
 */

interface PriceDisplayProps {
  basePrice: number;
  baseCurrency: string;
  pricingMode: PricingMode;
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
  const resolved = usePriceResolver(basePrice, baseCurrency, pricingMode, countryPrices);

  return (
    <div className={cn("inline-flex items-baseline gap-2", className)}>
      {resolved.isLoading ? (
        <div className="flex items-center gap-3 text-muted-foreground/60 animate-pulse">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-xl font-black uppercase tracking-widest opacity-40">Syncing</span>
        </div>
      ) : (
        <>
          <span className="text-5xl font-black tracking-tighter text-gradient">
            {resolved.symbol}{resolved.amount.toLocaleString(undefined, { 
              minimumFractionDigits: resolved.amount % 1 === 0 ? 0 : 2 
            })}
          </span>
          <div className="flex flex-col">
            <span className={cn(
              "text-[10px] font-black uppercase tracking-widest",
              resolved.mode === 'MANUAL_COUNTRY' && !resolved.isFallback ? "text-accent" : "text-primary/60"
            )}>
              {resolved.currency}
            </span>
            <div className="flex items-center gap-1 mt-0.5 opacity-40">
               {resolved.isFallback ? (
                 <ShieldCheck className="w-2.5 h-2.5 text-primary" title="Fallback Mesh Active" />
               ) : resolved.mode === 'MANUAL_COUNTRY' ? (
                 <Banknote className="w-2.5 h-2.5 text-accent" title="Manual Country Price" />
               ) : (
                 <Globe className="w-2.5 h-2.5 text-primary" title="Automated Conversion" />
               )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
