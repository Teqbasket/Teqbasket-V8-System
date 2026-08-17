import { NextResponse } from 'next/server';
import { getStabilizedRates } from '@/services/exchange-rate-service';

/**
 * APN Finance Gateway - Exchange Rate Node
 * 
 * Clinical server-side proxy for exchange rates.
 * Protects secrets and enforces centralized caching.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const base = searchParams.get('base') || 'USD';

    const data = await getStabilizedRates(base);

    if (!data) {
      return NextResponse.json({ error: 'Registry Synchronization Failure' }, { status: 503 });
    }

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate'
      }
    });

  } catch (error: any) {
    console.error('[FINANCE API] Rate Node Failure:', error.message);
    return NextResponse.json({ error: 'Internal Engine Anomaly' }, { status: 500 });
  }
}
