import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Satisfies "output: export" requirement by providing generateStaticParams.
 * Uses known seeded IDs to ensure pre-rendered availability.
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  const ids = ['v8-cloud-mesh', 'ai-neural-kernels', 'mobile-core'];
  return ids.map((id) => ({
    id: id,
  }));
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceDetailClient id={id} />;
}