import MarketplaceDetailClient from "./marketplace-detail-client";

/**
 * @fileOverview Marketplace Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export function generateStaticParams() {
  // Return an empty array for static builds to satisfy Next.js requirement.
  // Dynamic behavior is handled via Client Side Rendering on static hosts.
  return [];
}

export default async function MarketplaceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <MarketplaceDetailClient id={params.id} />;
}