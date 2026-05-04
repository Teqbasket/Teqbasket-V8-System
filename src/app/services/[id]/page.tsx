import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export function generateStaticParams() {
  return [
    { id: 'v8-cloud-mesh' },
    { id: 'ai-neural-kernels' },
    { id: 'mobile-core' }
  ];
}

export default async function ServiceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <ServiceDetailClient id={params.id} />;
}