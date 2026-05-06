import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing exact generateStaticParams.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // Synchronized with technical IDs from the system seeder in src/app/admin/settings/system/page.tsx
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
