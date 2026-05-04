import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export function generateStaticParams() {
  // Return an empty array for static builds to satisfy Next.js requirement.
  // Dynamic behavior is handled via Client Side Rendering on static hosts.
  return [];
}

export default async function ServiceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <ServiceDetailClient id={params.id} />;
}