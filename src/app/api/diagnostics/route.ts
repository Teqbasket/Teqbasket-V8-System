import { NextResponse } from 'next/server';
import { adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';

/**
 * APN Business OS - Ecosystem Diagnostics Node
 * Performs clinical forensic handshakes to verify deployment integrity.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, any> = {};

  try {
    if (!adminDb) {
      throw new Error('Registry Gateway Offline: adminDb is not initialized.');
    }

    // 1. Registry Handshake (Firestore)
    // We attempt a simple read to verify the database exists
    const dbStart = Date.now();
    let dbStatus = 'UNKNOWN';
    let dbError = null;

    try {
      // Query a non-existent document in a standard collection
      // Code 5 NOT_FOUND here means the database instance itself is missing
      await adminDb.collection('_health_check').doc('ping').get();
      dbStatus = 'STABILIZED';
    } catch (e: any) {
      dbStatus = 'ERROR';
      dbError = {
        code: e.code,
        message: e.message,
        details: e.details || 'No gRPC details provided'
      };
      console.error('[DIAGNOSTICS] Firestore Handshake Failed:', dbError);
    }

    checks.registry = {
      status: dbStatus,
      latency: `${Date.now() - dbStart}ms`,
      node: 'FIRESTORE_PRIMARY',
      error: dbError,
      targetProject: env.FIREBASE_ADMIN_PROJECT_ID || env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    };

    // 2. Secret Registry Audit (Environment Kernel)
    checks.secrets = {
      encryption: !!env.ENCRYPTION_SECRET,
      stripe: !!env.STRIPE_SECRET_KEY,
      mail: !!env.SMTP_PASS,
      admin: !!env.FIREBASE_ADMIN_PRIVATE_KEY,
      clientEmail: !!env.FIREBASE_ADMIN_CLIENT_EMAIL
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
      status: dbStatus === 'STABILIZED' ? 'healthy' : 'degraded',
      latency: `${totalLatency}ms`,
      checks
    }, { 
      status: dbStatus === 'STABILIZED' ? 200 : 503,
      headers: {
        'Cache-Control': 'private, no-store, max-age=0, must-revalidate'
      }
    });

  } catch (error: any) {
    console.error('[DIAGNOSTICS] Critical Mesh Failure:', error);
    return NextResponse.json({
      status: 'critical',
      error: error.message,
      checks
    }, { status: 500 });
  }
}
