import PortfolioDetailClient from "./portfolio-detail-client";

/**
 * @fileOverview Portfolio Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export function generateStaticParams() {
  // Return an empty array for static builds to satisfy Next.js requirement.
  // Dynamic behavior is handled via Client Side Rendering on static hosts.
  return [];
}

export default async function PortfolioDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <PortfolioDetailClient id={params.id} />;
}