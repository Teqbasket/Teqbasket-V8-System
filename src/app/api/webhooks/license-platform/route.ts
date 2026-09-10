import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { env } from '@/core/config/env';
import { handlePlatformCallback } from '@/services/license-kernel';

/**
 * APN Business OS - License Platform Webhook Receiver
 * 
 * Orchestrates secure server-to-server callbacks from the APN License Platform.
 * Features: HMAC verification, Replay Protection, and Registry Handshake.
 */
export async function POST(request: Request) {
  const body = await request.text();
  const headerList = await headers();
  const signature = headerList.get('x-apn-signature');
  const timestamp = headerList.get('x-apn-timestamp');

  if (!env.APN_LICENSE_PLATFORM_WEBHOOK_SECRET) {
    console.error('[LICENSE WEBHOOK] Configuration Anomaly: Secret missing from registry.');
    return NextResponse.json({ error: 'Webhook Mesh Offline' }, { status: 503 });
  }

  // 1. Signature Verification
  // We verify the body signed with the platform secret to ensure authenticity.
  const hmac = crypto.createHmac('sha256', env.APN_LICENSE_PLATFORM_WEBHOOK_SECRET);
  const digest = hmac.update(`${timestamp}.${body}`).digest('hex');

  if (digest !== signature) {
    console.warn('[LICENSE WEBHOOK] Security Handshake Rejected: Invalid Signature.');
    return NextResponse.json({ error: 'Unauthorized Handshake' }, { status: 401 });
  }

  // 2. Replay Protection
  // Reject dispatches older than 5 minutes to prevent network injection.
  const eventTime = parseInt(timestamp || '0', 10);
  if (Math.abs(Date.now() - eventTime) > 300000) {
    console.warn('[LICENSE WEBHOOK] Security Handshake Rejected: Temporal Anomaly.');
    return NextResponse.json({ error: 'Temporal Anomaly Detected (Replay)' }, { status: 401 });
  }

  try {
    const payload = JSON.parse(body);
    
    // Validate core identifying node presence
    if (!payload.businessOsReferenceId) {
      return NextResponse.json({ error: 'Identity Mesh Violation: Missing Reference ID' }, { status: 400 });
    }

    // 3. Execution Phase
    await handlePlatformCallback(payload);
    
    return NextResponse.json({ 
      success: true, 
      handshake: 'STABILIZED' 
    });

  } catch (error: any) {
    console.error('[LICENSE WEBHOOK] Critical Processing Failure:', error.message);
    return NextResponse.json({ 
      error: 'Internal Synchronization Failure',
      details: error.message 
    }, { status: 500 });
  }
}
