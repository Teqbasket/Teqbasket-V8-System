import { NextResponse } from 'next/server';
import { adminDb } from '@/core/firebase/admin';
import { recordScanTelemetry } from '@/app/actions/domain-management';
import { logAuditEvent } from '@/core/security/audit-kernel';

/**
 * APN Business OS - Infrastructure Monitoring Engine
 * Performs server-side HTTP/SSL handshakes to verify node health.
 * RECALIBRATED: Follows redirects, handles TLS, and enforces timeouts.
 */
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { domainId } = await request.json();
    if (!domainId) return NextResponse.json({ error: 'Target ID required' }, { status: 400 });

    if (!adminDb) return NextResponse.json({ error: 'Registry gateway offline' }, { status: 503 });

    const domainDoc = await adminDb.collection('domains').doc(domainId).get();
    if (!domainDoc.exists) return NextResponse.json({ error: 'Node not resolved' }, { status: 404 });

    const domainData = domainDoc.data()!;
    let url = domainData.productionUrl || `https://${domainData.domain}`;

    // Ensure protocol mesh
    if (!url.startsWith('http')) {
      url = `https://${url}`;
    }

    const startTime = Date.now();
    let status: 'UP' | 'DOWN' | 'REACHABLE' = 'UP';
    let responseCode = 0;
    let latency = 0;
    let sslValid = url.startsWith('https');
    let errorMessage = '';

    // Initialize Timeout Guard (10s terminus)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      // 1. Clinical HTTP Handshake
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: { 
          'User-Agent': 'APN-DevOps-Monitor/2.0 (Forensic; +https://apnwebworks.ca/)',
          'Accept': '*/*'
        },
        signal: controller.signal,
        redirect: 'follow', // Follow redirects as requested
      });

      clearTimeout(timeoutId);
      latency = Date.now() - startTime;
      responseCode = response.status;

      // 2. Logic Node: Decision Matrix
      if (responseCode >= 200 && responseCode <= 399) {
        status = 'UP';
      } else if (responseCode >= 400 && responseCode <= 499) {
        // User Requirement: 4xx is REACHABLE with a warning
        status = 'REACHABLE';
        errorMessage = `Node reachable but client error returned (HTTP ${responseCode}).`;
      } else {
        // 5xx is DOWN
        status = 'DOWN';
        errorMessage = `Server error node returned (HTTP ${responseCode}).`;
      }

    } catch (e: any) {
      clearTimeout(timeoutId);
      latency = Date.now() - startTime;
      status = 'DOWN';
      
      if (e.name === 'AbortError') {
        errorMessage = 'Registry terminus reached (Timeout 10s).';
      } else if (e.message?.includes('ENOTFOUND') || e.message?.includes('dns')) {
        errorMessage = 'DNS resolution mesh failure.';
      } else if (e.message?.includes('ECONNREFUSED')) {
        errorMessage = 'Remote node refused connection.';
      } else if (e.message?.includes('TLS') || e.message?.includes('certificate')) {
        errorMessage = 'SSL/TLS handshake rejected.';
        sslValid = false;
      } else {
        errorMessage = e.message || 'Infrastructure communication failure.';
      }
    }

    const telemetry = {
      status,
      lastResponseCode: responseCode,
      lastLatency: latency,
      lastError: errorMessage || null,
      sslValid,
      uptimeScore: status === 'UP' ? 100 : status === 'REACHABLE' ? 50 : 0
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
        metadata: { domain: domainData.domain, latency, error: errorMessage }
      });
    }

    return NextResponse.json({ success: true, telemetry });

  } catch (error: any) {
    console.error('[MONITOR ENGINE] Scan Error:', error);
    return NextResponse.json({ error: 'Internal Engine Failure' }, { status: 500 });
  }
}
