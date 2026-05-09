import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Set to force-dynamic to resolve build-time page data collection failures on dynamic segments.
 */

export const dynamic = 'force-dynamic';

export default async function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PortfolioDetailClient id={id} />;
}
