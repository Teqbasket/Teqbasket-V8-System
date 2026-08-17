'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * APN Global Currency Orchestration Context
 * Manages the selection and persistence of display currencies.
 */

interface CurrencyContextType {
  selectedCurrency: string;
  detectedCountry: string;
  setCurrency: (code: string) => void;
  isLoading: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [detectedCountry, setDetectedCountry] = useState<string>('US');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function initialize() {
      try {
        // 1. Check persistence layer
        const saved = localStorage.getItem('apn_selected_currency');
        
        // 2. Geolocation Handshake
        const res = await fetch('/api/geo');
        const data = await res.json();
        
        setDetectedCountry(data.country || 'US');
        
        if (saved) {
          setSelectedCurrency(saved);
        } else if (data.currency) {
          setSelectedCurrency(data.currency);
        }
      } catch (e) {
        console.warn('[CURRENCY CONTEXT] Initialization Handshake failed, using fallback.');
      } finally {
        setIsLoading(false);
      }
    }

    initialize();
  }, []);

  const setCurrency = (code: string) => {
    setSelectedCurrency(code);
    localStorage.setItem('apn_selected_currency', code);
  };

  return (
    <CurrencyContext.Provider value={{ selectedCurrency, detectedCountry, setCurrency, isLoading }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
}
