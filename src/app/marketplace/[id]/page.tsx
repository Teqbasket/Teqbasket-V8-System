import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // These IDs exactly match the dynamic segment [id] expected by the router.
  // They also synchronize with the fixed technical IDs from the system seeder.
  return [
    { id: 'v8-core-engine' },
    { id: 'quantum-analytics' }
  ];
}

export default async function MarketplaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketplaceDetailClient id={id} />;
}
