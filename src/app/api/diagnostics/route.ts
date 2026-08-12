
import { NextResponse } from 'next/server';
import { adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Ecosystem Diagnostics Node
 * Performs clinical forensic handshakes to verify deployment integrity.
 */
export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, any> = {};

  try {
    // 1. Registry Handshake (Firestore)
    const dbStart = Date.now();
    await adminDb.collection('auditLogs').limit(1).get();
    checks.registry = {
      status: 'STABILIZED',
      latency: `${Date.now() - dbStart}ms`,
      node: 'FIRESTORE_PRIMARY'
    };

    // 2. Secret Registry Audit (Environment Kernel)
    checks.secrets = {
      encryption: !!env.ENCRYPTION_SECRET,
      stripe: !!env.STRIPE_SECRET_KEY,
      mail: !!env.SMTP_PASS,
      admin: !!env.FIREBASE_ADMIN_PRIVATE_KEY
    };

    // 3. Infrastructure Mesh
    checks.infrastructure = {
      runtime: 'Node.js 20.x',
      framework: 'Next.js 15.5',
      edge: 'Firebase App Hosting',
      timestamp: new Date().toISOString()
    };

    const totalLatency = Date.now() - startTime;

    return NextResponse.json({
      status: 'healthy',
      latency: `${totalLatency}ms`,
      checks
    }, { status: 200 });

  } catch (error: any) {
    console.error('[DIAGNOSTICS] Critical Mesh Failure:', error);
    return NextResponse.json({
      status: 'degraded',
      error: error.message,
      checks
    }, { status: 503 });
  }
}
