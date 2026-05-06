import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Synchronized with the technical seeder nodes for static export.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // These IDs must match the values seeded in src/app/admin/settings/system/page.tsx
  // and the FALLBACK_PRODUCTS in the marketplace grid.
  return [
    { id: 'v8-core-engine' },
    { id: 'quantum-analytics' }
  ];
}

export default async function MarketplaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketplaceDetailClient id={id} />;
}
