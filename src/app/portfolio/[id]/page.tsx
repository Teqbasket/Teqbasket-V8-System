import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export async function generateStaticParams() {
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}