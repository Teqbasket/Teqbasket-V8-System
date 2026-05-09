import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Set to force-dynamic to support instant propagation and resolve build-time favicon data collection errors.
 */

export const dynamic = 'force-dynamic';

export default async function MarketplaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketplaceDetailClient id={id} />;
}
