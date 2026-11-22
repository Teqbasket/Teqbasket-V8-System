'use client';

import React from 'react';
import { 
  Globe, 
  ChevronDown, 
  Check, 
  Loader2 
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useCurrency } from '@/components/currency-context';
import { SUPPORTED_CURRENCIES } from '@/lib/currency-mesh';
import { cn } from '@/lib/utils';

/**
 * APN Global Currency Selector
 * Provides a clinical interface for identity-level capital display overrides.
 */

export function CurrencySelector({ className }: { className?: string }) {
  const { selectedCurrency, setCurrency, isLoading } = useCurrency();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button 
          className={cn(
            "flex items-center gap-2 px-4 h-10 rounded-xl bg-secondary/30 dark:bg-white/5 border border-border/50 dark:border-white/10 hover:bg-secondary/50 dark:hover:bg-white/10 transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 group",
            className
          )}
          aria-label="Select display currency"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          ) : (
            <Globe className="w-3.5 h-3.5 text-muted-foreground dark:text-white/60 group-hover:text-primary transition-colors" />
          )}
          <span className="text-[10px] font-black uppercase tracking-widest text-foreground dark:text-white/80">
            {selectedCurrency}
          </span>
          <ChevronDown className="w-3 h-3 text-muted-foreground dark:text-white/40 group-hover:text-primary transition-all" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl border-border/40">
        <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] px-3 py-2 opacity-60">
          Regional Currency Mesh
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-border/20" />
        <div className="space-y-1 mt-1">
          {SUPPORTED_CURRENCIES.map((curr) => (
            <DropdownMenuItem 
              key={curr.code}
              onClick={() => setCurrency(curr.code)}
              className={cn(
                "rounded-xl px-3 py-2.5 font-bold text-xs gap-3 transition-all",
                selectedCurrency === curr.code ? "bg-primary/10 text-primary" : "hover:bg-secondary"
              )}
            >
              <div className="w-5 h-5 flex items-center justify-center bg-background/50 border border-border/40 rounded-lg text-[10px] font-black">
                {curr.symbol}
              </div>
              <div className="flex-1 flex justify-between items-center">
                <span>{curr.label}</span>
                <span className="text-[9px] font-black opacity-40">{curr.code}</span>
              </div>
              {selectedCurrency === curr.code && <Check className="w-3.5 h-3.5" />}
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
