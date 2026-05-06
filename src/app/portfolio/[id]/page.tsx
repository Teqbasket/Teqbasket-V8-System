import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Synchronized with the technical seeder nodes for static export.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // These IDs must match the values seeded in src/app/admin/settings/system/page.tsx
  // and the FALLBACK_PROJECTS in the portfolio grid.
  return [
    { id: 'global-ecommerce-hub' },
    { id: 'ai-support-neural-node' }
  ];
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}
