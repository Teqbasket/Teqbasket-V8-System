import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // Synchronized with technical IDs from the system seeder to ensure build parity.
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  return <PortfolioDetailClient id={id} />;
}
