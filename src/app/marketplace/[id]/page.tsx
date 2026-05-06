import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Synchronized with the technical seeder nodes.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // Synchronized with technical IDs from the system seeder in src/app/admin/settings/system/page.tsx
  return [
    { id: 'v8-core-engine' },
    { id: 'quantum-analytics' }
  ];
}

export default async function MarketplaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketplaceDetailClient id={id} />;
}
