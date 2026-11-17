
import React from 'react';
import { adminDb } from '@/core/firebase/admin';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { Metadata } from 'next';
import { PortfolioHubClient } from '@/components/portfolio/portfolio-hub-client';
import * as admin from 'firebase-admin';

/**
 * APN Portfolio Registry - SERVER COMPONENTS v17.1
 * 
 * Orchestrates clinical discovery and dynamic SEO for the Portfolio Hub.
 * Hardened with robust deep serialization to prevent Timestamp -> {} conversion
 * which triggers "Image missing src" anomalies in Client Components.
 */

async function getPortfolioData() {
  if (!adminDb) return { config: null, nodes: [], projects: [] };

  try {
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
    // Ensures only plain primitive objects are passed across the network boundary.
    const serialize = (doc: admin.firestore.DocumentSnapshot) => {
      const data = doc.data();
      if (!data) return null;

      const clean: any = { id: doc.id, ...data };
      
      const walk = (obj: any) => {
        if (!obj || typeof obj !== 'object') return;
        
        Object.keys(obj).forEach(key => {
          const val = obj[key];
          
          // 1. Logic Node: Native Timestamp Conversion
          if (val instanceof admin.firestore.Timestamp) {
            obj[key] = val.toDate().toISOString();
          } 
          // 2. Logic Node: POJO Timestamp Recovery (Safeguard)
          else if (val && typeof val === 'object' && val._seconds !== undefined) {
            try {
               obj[key] = new Date((val._seconds * 1000) + (val._nanoseconds / 1000000)).toISOString();
            } catch (e) {
               obj[key] = new Date().toISOString();
            }
          }
          // 3. Logic Node: Recursive Deep Search
          else if (Array.isArray(val)) {
            val.forEach(item => walk(item));
          }
          else if (typeof val === 'object' && val !== null) {
            walk(val);
          }
        });
      };

      walk(clean);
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
      images: (typeof seoImage === 'string' && seoImage) ? [seoImage] : [],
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
