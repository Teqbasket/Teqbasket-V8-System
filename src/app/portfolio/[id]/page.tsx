import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Transitioned to SSR-fallback to support instant propagation of new case studies.
 */

export async function generateStaticParams() {
  // Pre-render core portfolio entries
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}
