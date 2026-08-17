import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { COUNTRY_CURRENCY_MAP } from '@/lib/currency-mesh';

/**
 * APN Geolocation Handshake Node
 * 
 * Forensicially extracts visitor country from edge headers to 
 * drive the Global Pricing Mesh without requiring GPS permissions.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const headerList = await headers();
  
  // Resolve country from edge providers (Vercel/Cloudflare/Nginx)
  const country = 
    headerList.get('x-vercel-ip-country') || 
    headerList.get('cf-ipcountry') || 
    'US';

  const currency = COUNTRY_CURRENCY_MAP[country] || 'USD';

  return NextResponse.json({
    country,
    currency,
    timestamp: new Date().toISOString()
  }, {
    headers: {
      'Cache-Control': 'private, no-store, max-age=0, must-revalidate'
    }
  });
}
