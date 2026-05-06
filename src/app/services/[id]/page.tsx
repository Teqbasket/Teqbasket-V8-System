import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Synchronized with the technical seeder nodes for static export.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  // These IDs must match the values seeded in src/app/admin/settings/system/page.tsx
  // and the FALLBACK_SERVICES in the catalog.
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
