import React from 'react';
import { adminDb } from '@/core/firebase/admin';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { Metadata } from 'next';
import { PortfolioHubClient } from '@/components/portfolio/portfolio-hub-client';

/**
 * APN Portfolio Registry - SERVER COMPONENTS v16.1
 * 
 * Orchestrates clinical discovery and dynamic SEO for the Portfolio Hub.
 * Hybrid mesh: Server-side data fetching for SEO + Client-side interaction.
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

  return {
    config: configDoc.exists ? configDoc.data() : null,
    nodes: nodesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })),
    projects: projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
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
