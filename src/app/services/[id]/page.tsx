import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Synchronized with the capability seeder nodes.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // Synchronized with technical IDs from the system seeder
  return [
    { id: 'v8-cloud-mesh' },
    { id: 'ai-neural-kernels' },
    { id: 'mobile-core' }
  ];
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceDetailClient id={id} />;
}
