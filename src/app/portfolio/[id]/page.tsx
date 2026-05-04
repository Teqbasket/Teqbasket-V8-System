import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export function generateStaticParams() {
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <PortfolioDetailClient id={params.id} />;
}