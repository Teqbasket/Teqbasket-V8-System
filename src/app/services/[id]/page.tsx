import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Transitioned to SSR-fallback to support instant propagation of new nodes.
 */

export async function generateStaticParams() {
  // Pre-render core capability nodes for maximum performance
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
