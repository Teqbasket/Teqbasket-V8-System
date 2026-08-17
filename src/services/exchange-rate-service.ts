import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';
import type { ExchangeRateData } from '@/lib/currency-mesh';

/**
 * APN Exchange Rate Intelligence Service
 * 
 * Orchestrates clinical server-side fetching and Firestore caching of global rates.
 * Implements a fail-safe fallback to the last valid registry node.
 */

const CACHE_COLLECTION = 'exchange_rates';
const CACHE_DOC_ID = 'latest_sync';
const CACHE_DURATION_MS = 3600000; // 1 Hour Stabilization

/**
 * Synchronizes with the configured exchange rate provider.
 */
export async function getStabilizedRates(base: string = 'USD'): Promise<ExchangeRateData | null> {
  const now = Date.now();
  
  try {
    // 1. Handshake with Registry Cache
    const cacheRef = adminDb.collection(CACHE_COLLECTION).doc(CACHE_DOC_ID);
    const cacheDoc = await cacheRef.get();
    
    if (cacheDoc.exists) {
      const cacheData = cacheDoc.data() as ExchangeRateData & { expiresAt: number };
      // If cache is fresh and base matches, propagate immediately
      if (cacheData.expiresAt > now && cacheData.base === base) {
        return {
          rates: cacheData.rates,
          base: cacheData.base,
          timestamp: cacheData.timestamp
        };
      }
    }

    // 2. Cache expired or missing: Execute Provider Handshake
    // In a high-fidelity environment, the provider URL and key are resolved from env
    const providerUrl = `https://open.er-api.com/v6/latest/${base}`;
    
    console.log(`[EXCHANGE SERVICE] Refreshing rates from provider: ${base}`);
    
    const response = await fetch(providerUrl, {
      next: { revalidate: 3600 } // Parallel Next.js fetch cache
    });

    if (!response.ok) throw new Error(`Provider Handshake Error: ${response.status}`);
    
    const data = await response.json();
    
    if (data.result === 'success') {
      const ratePayload: ExchangeRateData = {
        rates: data.rates,
        base: data.base_code,
        timestamp: data.time_last_update_unix
      };

      // 3. Stabilize in Registry for future fail-safe recovery
      await cacheRef.set({
        ...ratePayload,
        expiresAt: now + CACHE_DURATION_MS,
        updatedAt: new Date()
      });

      return ratePayload;
    }

    throw new Error('Provider returned unsuccessful result.');

  } catch (error: any) {
    console.error('[EXCHANGE SERVICE] Propagation Failure:', error.message);
    
    // 4. FAIL-SAFE RECOVERY: Attempt to load last successful registry node
    const fallbackDoc = await adminDb.collection(CACHE_COLLECTION).doc(CACHE_DOC_ID).get();
    if (fallbackDoc.exists) {
      console.warn('[EXCHANGE SERVICE] Fail-safe active: Using last successful registry node.');
      const d = fallbackDoc.data()!;
      return {
        rates: d.rates,
        base: d.base,
        timestamp: d.timestamp
      };
    }

    return null;
  }
}
