
import React from 'react';
import { adminDb } from '@/core/firebase/admin';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { Metadata } from 'next';
import { PortfolioHubClient } from '@/components/portfolio/portfolio-hub-client';
import * as admin from 'firebase-admin';

/**
 * APN Portfolio Registry - SERVER COMPONENTS v17.0
 * 
 * Orchestrates clinical discovery and dynamic SEO for the Portfolio Hub.
 * Hardened with robust error handling for registry-driven queries to prevent 
 * FAILED_PRECONDITION (missing index) anomalies from crashing the viewport.
 */

async function getPortfolioData() {
  if (!adminDb) return { config: null, nodes: [], projects: [] };

  try {
    // --- REGISTRY DISCOVERY MESH ---
    // Execute all queries in parallel, but handle individual rejections to prevent complete failure.
    // Errors are logged forensicially on the server for administrative review.
    const [configDoc, nodesSnap, projectsSnap] = await Promise.all([
      adminDb.collection('managed_content').doc('portfolio-configuration').get()
        .catch(e => {
          console.error('[PORTFOLIO] Configuration Registry Error:', e.message);
          return { exists: false, data: () => null } as any;
        }),
      adminDb.collection('managed_content')
        .where('category', '==', 'PORTFOLIO')
        .where('isDeleted', '==', false)
        .where('status', '==', 'published')
        .orderBy('displayOrder', 'asc')
        .get()
        .catch(e => {
          // This node is sensitive to the FAILED_PRECONDITION index anomaly
          console.error('[PORTFOLIO] Nodes Registry Error (Index Required):', e.message);
          return { docs: [] } as any;
        }),
      adminDb.collection('projects')
        .where('isDeleted', '==', false)
        .orderBy('createdAt', 'desc')
        .get()
        .catch(e => {
          console.error('[PORTFOLIO] Projects Registry Error:', e.message);
          return { docs: [] } as any;
        })
    ]);

    // CLINICAL SERIALIZATION MESH:
    // We must ensure only plain objects are passed to the client.
    // Firestore Timestamps must be converted to strings to prevent RSC hydration errors.
    const serialize = (doc: admin.firestore.DocumentSnapshot) => {
      const data = doc.data();
      if (!data) return null;

      const clean: any = { id: doc.id, ...data };
      
      // Deeply traverse and convert Timestamps
      const walk = (obj: any) => {
        if (!obj || typeof obj !== 'object') return;
        
        Object.keys(obj).forEach(key => {
          const val = obj[key];
          if (val instanceof admin.firestore.Timestamp) {
            obj[key] = val.toDate().toISOString();
          } else if (val && typeof val === 'object' && (val.constructor?.name === 'Timestamp' || val._seconds !== undefined)) {
            // Fallback for hidden or POJO-converted Timestamp instances
            try {
               obj[key] = new Date((val._seconds * 1000) + (val._nanoseconds / 1000000)).toISOString();
            } catch (e) {
               obj[key] = new Date().toISOString();
            }
          } else if (typeof val === 'object' && val !== null) {
            walk(val);
          }
        });
      };

      walk(clean);
      // Final force serialization check to remove any remaining function references
      return JSON.parse(JSON.stringify(clean));
    };

    return {
      config: configDoc.exists ? serialize(configDoc) : null,
      nodes: nodesSnap.docs.map(serialize).filter(Boolean),
      projects: projectsSnap.docs.map(serialize).filter(Boolean)
    };
  } catch (error: any) {
    console.error('[PORTFOLIO] Critical Mesh Failure:', error.message);
    return { config: null, nodes: [], projects: [] };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { config } = await getPortfolioData();
  
  const seoTitle = config?.seo?.title || "Our Portfolio | APN WebWorks";
  const seoDesc = config?.seo?.description || "A gallery of successful digital solutions built for our partners.";
  const seoImage = config?.seo?.ogImage || config?.portfolioHero?.bgImage;

  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      images: seoImage ? [seoImage] : [],
      type: 'website',
    },
    alternates: {
      canonical: config?.seo?.canonicalUrl || '/portfolio',
    }
  };
}

export default async function PortfolioPage() {
  const data = await getPortfolioData();

  return (
    <PublicLayoutShell>
      <PortfolioHubClient 
        initialConfig={data.config} 
        initialNodes={data.nodes} 
        initialProjects={data.projects} 
      />
    </PublicLayoutShell>
  );
}
