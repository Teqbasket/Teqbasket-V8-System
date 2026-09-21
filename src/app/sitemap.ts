
import { MetadataRoute } from 'next';
import { adminDb } from '@/core/firebase/admin';
import { getSEOConfiguration } from '@/app/actions/seo-management';

/**
 * APN Dynamic Sitemap Architecture
 * Forensicially resolves all public discovery nodes from the registry.
 * Strictly filters for published and non-deleted assets.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await getSEOConfiguration();
  const baseUrl = res.data?.canonicalBaseUrl || 'https://apnwebworks.ca';

  // 1. Static Command Nodes
  const routes = [
    '',
    '/about',
    '/team',
    '/services',
    '/industries',
    '/pricing',
    '/portfolio',
    '/blog',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // 2. Dynamic Registry Discovery
  if (!adminDb) return routes;

  try {
    const [blogs, services, industries, projects] = await Promise.all([
      adminDb.collection('managed_content').where('category', '==', 'BLOG').where('status', '==', 'published').where('isDeleted', '==', false).get(),
      adminDb.collection('managed_content').where('category', '==', 'SERVICE').where('status', '==', 'published').where('isDeleted', '==', false).get(),
      adminDb.collection('managed_content').where('category', '==', 'INDUSTRY').where('status', '==', 'published').where('isDeleted', '==', false).get(),
      adminDb.collection('projects').where('status', '==', 'PUBLISHED').where('isDeleted', '==', false).get(),
    ]);

    const dynamicNodes: MetadataRoute.Sitemap = [];

    blogs.docs.forEach(doc => {
      dynamicNodes.push({
        url: `${baseUrl}/blog/${doc.data().slug}`,
        lastModified: doc.data().updatedAt?.toDate() || new Date(),
        priority: 0.6,
      });
    });

    services.docs.forEach(doc => {
      dynamicNodes.push({
        url: `${baseUrl}/services/${doc.data().slug}`,
        lastModified: doc.data().updatedAt?.toDate() || new Date(),
        priority: 0.7,
      });
    });

    industries.docs.forEach(doc => {
      dynamicNodes.push({
        url: `${baseUrl}/industries/${doc.data().slug}`,
        lastModified: doc.data().updatedAt?.toDate() || new Date(),
        priority: 0.6,
      });
    });

    return [...routes, ...dynamicNodes];

  } catch (e) {
    console.warn('[SITEMAP] Registry sync interrupted. Using static nodes only.');
    return routes;
  }
}
