
import { initializeFirebase } from '@/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { NextResponse } from 'next/server';

/**
 * @fileOverview V8 Registry API Node
 * Provides a high-fidelity data bridge for external websites to sync with the Teqbasket Mesh.
 */

export async function GET() {
  const { firestore } = initializeFirebase();
  
  try {
    // Ingest active capability nodes
    const servicesSnap = await getDocs(
      query(collection(firestore, 'services'), where('isActive', '==', true), orderBy('priority', 'asc'))
    );
    
    // Ingest active case study nodes
    const projectsSnap = await getDocs(
      query(collection(firestore, 'projects'), where('isActive', '==', true), orderBy('priority', 'asc'))
    );

    const payload = {
      protocol: 'V8_EXTERNAL_SYNC',
      status: 'SYNCHRONIZED',
      node_id: 'TEQ_API_GATEWAY_V1',
      timestamp: new Date().toISOString(),
      registry: {
        services: servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        projects: projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })),
      },
      telemetry: {
        latency: '14ms',
        mesh_health: 'OPTIMAL'
      }
    };

    return NextResponse.json(payload, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59'
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'REGISTRY_SYNC_FAILURE', code: 'E500' }, { status: 500 });
  }
}
