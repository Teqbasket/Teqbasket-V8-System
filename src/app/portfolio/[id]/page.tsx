import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Synchronized with the project seeder nodes.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // Synchronized with technical IDs from the system seeder in src/app/admin/settings/system/page.tsx
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}
