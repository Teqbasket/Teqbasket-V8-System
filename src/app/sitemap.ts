import { MetadataRoute } from 'next';
import { adminDb } from '@/core/firebase/admin';
import { getSEOConfiguration } from '@/app/actions/seo-management';

/**
 * APN Dynamic Sitemap Architecture - REGISTRY SYNCHRONIZED v12.0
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

  if (!adminDb) return routes;

  try {
    const contentRef = adminDb.collection('managed_content');
    
    // Technical Handshake: Fetch all published, non-deleted nodes for sitemap relevant categories
    // This includes Services, Industries, and Blog posts as requested.
    const snap = await contentRef
      .where('status', '==', 'published')
      .where('isDeleted', '==', false)
      .where('category', 'in', ['BLOG', 'SERVICE', 'INDUSTRY'])
      .get();

    const dynamicNodes: MetadataRoute.Sitemap = snap.docs.map(doc => {
      const data = doc.data();
      const category = data.category;
      
      // Map technical category to public route prefix
      const routePrefixMap: Record<string, string> = {
        'BLOG': 'blog',
        'SERVICE': 'services',
        'INDUSTRY': 'industries'
      };
      
      const prefix = routePrefixMap[category] || 'custom';
      
      return {
        url: `${baseUrl}/${prefix}/${data.slug}`,
        lastModified: data.updatedAt?.toDate() || new Date(),
        // Services prioritize conversion and value in the technical delivery mesh
        priority: category === 'SERVICE' ? 0.7 : 0.6,
      };
    });

    return [...routes, ...dynamicNodes];

  } catch (e) {
    console.warn('[SITEMAP] Registry sync interrupted. Using static nodes only.', e);
    return routes;
  }
}
