
import React from 'react';
import { adminDb } from '@/core/firebase/admin';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { Metadata } from 'next';
import { PortfolioHubClient } from '@/components/portfolio/portfolio-hub-client';
import * as admin from 'firebase-admin';

/**
 * APN Portfolio Registry - SERVER COMPONENTS v16.3
 * 
 * Orchestrates clinical discovery and dynamic SEO for the Portfolio Hub.
 * Optimized with explicit serialization mesh to prevent hydration responses errors.
 */

async function getPortfolioData() {
  if (!adminDb) return { config: null, nodes: [], projects: [] };

  const [configDoc, nodesSnap, projectsSnap] = await Promise.all([
    adminDb.collection('managed_content').doc('portfolio-configuration').get(),
    adminDb.collection('managed_content')
      .where('category', '==', 'PORTFOLIO')
      .where('isDeleted', '==', false)
      .where('status', '==', 'published')
      .orderBy('displayOrder', 'asc')
      .get(),
    adminDb.collection('projects').where('isDeleted', '==', false).get()
  ]);

  // CLINICAL SERIALIZATION MESH:
  // We must ensure only plain objects are passed to the client.
  // Firestore Timestamps must be converted to strings.
  const serialize = (doc: any) => {
    const data = doc.data();
    const clean: any = { id: doc.id, ...data };
    
    // Deeply traverse and convert Timestamps
    Object.keys(clean).forEach(key => {
      if (clean[key] instanceof admin.firestore.Timestamp) {
        clean[key] = clean[key].toDate().toISOString();
      } else if (clean[key] && typeof clean[key] === 'object' && clean[key] !== null) {
        Object.keys(clean[key]).forEach(subKey => {
          if (clean[key][subKey] instanceof admin.firestore.Timestamp) {
            clean[key][subKey] = clean[key][subKey].toDate().toISOString();
          }
        });
      }
    });
    
    return JSON.parse(JSON.stringify(clean));
  };

  return {
    config: configDoc.exists ? JSON.parse(JSON.stringify(configDoc.data())) : null,
    nodes: nodesSnap.docs.map(serialize),
    projects: projectsSnap.docs.map(serialize)
  };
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
