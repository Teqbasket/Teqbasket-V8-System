
import { NextResponse } from 'next/server';
import { adminDb } from '@/core/firebase/admin';
import { recordScanTelemetry } from '@/app/actions/domain-management';
import { logAuditEvent } from '@/core/security/audit-kernel';

/**
 * APN Business OS - Infrastructure Monitoring Engine
 * Performs server-side HTTP/SSL handshakes to verify node health.
 * This route is clinically isolated from client-side network restrictions.
 */
export async function POST(request: Request) {
  try {
    const { domainId } = await request.json();
    if (!domainId) return NextResponse.json({ error: 'Target ID required' }, { status: 400 });

    const domainDoc = await adminDb.collection('domains').doc(domainId).get();
    if (!domainDoc.exists) return NextResponse.json({ error: 'Node not resolved' }, { status: 404 });

    const domainData = domainDoc.data()!;
    const url = domainData.productionUrl || `https://${domainData.domain}`;

    const startTime = Date.now();
    let status: 'UP' | 'DOWN' | 'DEGRADED' = 'UP';
    let responseCode = 0;
    let latency = 0;
    let sslValid = true;

    try {
      // 1. Clinical HTTP Handshake
      const response = await fetch(url, {
        method: 'HEAD',
        cache: 'no-store',
        headers: { 'User-Agent': 'APN-DevOps-Monitor/2.0' },
        next: { revalidate: 0 }
      });

      latency = Date.now() - startTime;
      responseCode = response.status;

      if (!response.ok) status = 'DEGRADED';
      
      // 2. SSL Integrity Check (Basic)
      // Since fetch handles TLS negotiation, we check protocol
      sslValid = url.startsWith('https');

    } catch (e: any) {
      status = 'DOWN';
      latency = Date.now() - startTime;
      console.warn(`[MONITOR] Handshake Failure for ${url}:`, e.message);
    }

    const telemetry = {
      status,
      lastResponseCode: responseCode,
      lastLatency: latency,
      sslValid,
      uptimeScore: status === 'UP' ? 100 : status === 'DEGRADED' ? 50 : 0
    };

    // 3. Stabilize results in registry
    await recordScanTelemetry(domainId, telemetry);

    // 4. Log Operational Anomaly if DOWN
    if (status === 'DOWN') {
      await logAuditEvent({
        actorUid: 'system-monitor',
        actorEmail: 'devops-monitor@apn.com',
        action: 'INFRASTRUCTURE_NODE_DOWN',
        resource: 'domains',
        resourceId: domainId,
        status: 'failure',
        metadata: { domain: domainData.domain, latency }
      });
    }

    return NextResponse.json({ success: true, telemetry });

  } catch (error: any) {
    console.error('[MONITOR ENGINE] Scan Error:', error);
    return NextResponse.json({ error: 'Internal Engine Failure' }, { status: 500 });
  }
}
