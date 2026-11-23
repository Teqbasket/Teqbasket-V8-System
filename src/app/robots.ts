import { MetadataRoute } from 'next';
import { getSEOConfiguration } from '@/app/actions/seo-management';

/**
 * APN Robots Registry Node
 * Forensicially defines search engine access boundaries.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const res = await getSEOConfiguration();
  const baseUrl = res.data?.canonicalBaseUrl || 'https://www.apnwebworks.ca';
  const isPublic = res.data?.robotsIndex ?? true;

  return {
    rules: [
      {
        userAgent: '*',
        allow: isPublic ? '/' : undefined,
        disallow: isPublic 
          ? ['/dashboard/', '/auth/', '/api/', '/admin/'] 
          : '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
