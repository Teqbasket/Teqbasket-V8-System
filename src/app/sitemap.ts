import { MetadataRoute } from 'next';
import { adminDb } from '@/core/firebase/admin';
import { getSEOConfiguration } from '@/app/actions/seo-management';

/**
 * APN Dynamic Sitemap Architecture - REGISTRY SYNCHRONIZED v16.0
 * Forensicially resolves all public discovery nodes from the registry.
 * Strictly filters for published and non-deleted assets.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await getSEOConfiguration();
  const baseUrl = res.data?.canonicalBaseUrl || 'https://www.apnwebworks.ca';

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
    '/solutions',
    '/systems',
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
    const snap = await contentRef
      .where('status', '==', 'published')
      .where('isDeleted', '==', false)
      .where('category', 'in', ['BLOG', 'SERVICE', 'INDUSTRY', 'SYSTEM', 'TECHNOLOGY', 'SOLUTION', 'CUSTOM', 'PORTFOLIO'])
      .get();

    const dynamicNodes: MetadataRoute.Sitemap = snap.docs.map(doc => {
      const data = doc.data();
      const category = data.category;
      
      // Map technical category to public route prefix
      const routePrefixMap: Record<string, string> = {
        'BLOG': 'blog',
        'SERVICE': 'services',
        'INDUSTRY': 'industries',
        'SYSTEM': 'systems',
        'TECHNOLOGY': 'tech-stack',
        'SOLUTION': 'solutions',
        'CUSTOM': 'custom'
      };
      
      const prefix = routePrefixMap[category] || 'custom';
      
      // Special Handling for Portfolio Showcase Nodes
      // Since portfolio detail sub-pages aren't standard, we point to the slug node if it exists
      return {
        url: `${baseUrl}/${prefix}/${data.slug}`,
        lastModified: data.updatedAt?.toDate() || new Date(),
        // Priority mesh based on technical value
        priority: ['SERVICE', 'SOLUTION', 'SYSTEM'].includes(category) ? 0.7 : 0.6,
      };
    });

    return [...routes, ...dynamicNodes];

  } catch (e) {
    console.warn('[SITEMAP] Registry sync interrupted. Using static nodes only.', e);
    return routes;
  }
}
