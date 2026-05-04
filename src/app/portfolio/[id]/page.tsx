import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  const ids = ['global-ecommerce-hub', 'ai-support-neural-node'];
  return ids.map((id) => ({
    id: id,
  }));
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}