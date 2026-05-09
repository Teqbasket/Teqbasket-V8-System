import ServiceDetailClient from "./service-detail-client";

/**
 * @fileOverview Service Detail Server Component
 * Synchronized with the technical seeder nodes.
 * Set to force-dynamic to enable Server Actions and prevent build conflicts with static asset requests.
 */

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceDetailClient id={id} />;
}
