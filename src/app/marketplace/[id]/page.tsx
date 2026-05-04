import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export function generateStaticParams() {
  return [
    { id: 'v8-core-engine' },
    { id: 'quantum-analytics' }
  ];
}

export default async function MarketplaceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <MarketplaceDetailClient id={params.id} />;
}