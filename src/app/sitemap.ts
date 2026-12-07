import { MetadataRoute } from 'next';
import { adminDb } from '@/core/firebase/admin';
import { getSEOConfiguration } from '@/app/actions/seo-management';

/**
 * APN Dynamic Sitemap Architecture - REGISTRY SYNCHRONIZED v16.2
 * Forensicially resolves all public discovery nodes from the registry.
 * Hardened to enforce high-fidelity absolute URLs with protocol.
 * UPDATED: Injected VACANCY category for SEO discovery.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await getSEOConfiguration();
  const rawUrl = res.data?.canonicalBaseUrl || 'https://www.apnwebworks.ca';
  
  // Ensure the base URL has a secure protocol prefix
  const baseUrl = rawUrl.startsWith('http') ? rawUrl.replace(/\/+$/, '') : `https://${rawUrl.replace(/\/+$/, '')}`;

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
    '/careers',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  if (!adminDb) return routes;

  try {
    const contentRef = adminDb.collection('managed_content');
    
    // Technical Handshake: Fetch all published, non-deleted nodes
    const snap = await contentRef
      .where('status', '==', 'published')
      .where('isDeleted', '==', false)
      .where('category', 'in', ['BLOG', 'SERVICE', 'INDUSTRY', 'SYSTEM', 'TECHNOLOGY', 'SOLUTION', 'CUSTOM', 'PORTFOLIO', 'VACANCY'])
      .get();

    const dynamicNodes: MetadataRoute.Sitemap = snap.docs.map(doc => {
      const data = doc.data();
      const category = data.category;
      
      const routePrefixMap: Record<string, string> = {
        'BLOG': 'blog',
        'SERVICE': 'services',
        'INDUSTRY': 'industries',
        'SYSTEM': 'systems',
        'TECHNOLOGY': 'tech-stack',
        'SOLUTION': 'solutions',
        'CUSTOM': 'custom',
        'PORTFOLIO': 'portfolio',
        'VACANCY': 'careers'
      };
      
      const prefix = routePrefixMap[category] || 'custom';
      
      return {
        url: `${baseUrl}/${prefix}/${data.slug}`,
        lastModified: data.updatedAt?.toDate() || new Date(),
        priority: ['SERVICE', 'SOLUTION', 'SYSTEM', 'VACANCY'].includes(category) ? 0.7 : 0.6,
      };
    });

    return [...routes, ...dynamicNodes];

  } catch (e) {
    console.warn('[SITEMAP] Registry sync interrupted. Using static nodes only.', e);
    return routes;
  }
}
