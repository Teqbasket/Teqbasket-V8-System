import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // These IDs match the fixed technical IDs initialized in the System Seeder.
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
