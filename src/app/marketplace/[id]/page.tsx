import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Transitioned to SSR-fallback to support instant propagation of new assets.
 */

export async function generateStaticParams() {
  // Pre-render core marketplace assets
  return [
    { id: 'v8-core-engine' },
    { id: 'quantum-analytics' }
  ];
}

export default async function MarketplaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketplaceDetailClient id={id} />;
}
