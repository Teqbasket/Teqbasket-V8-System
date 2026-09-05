import 'server-only';
import { adminDb } from '@/core/firebase/admin';
import { env } from '@/core/config/env';

/**
 * APN Server-Side Legal Discovery Mesh - COMPLIANCE HARDENED
 * 
 * Forensicially resolves published legal instruments for system-wide propagation.
 * ENFORCEMENT: Never retrieves Draft/Unpublished nodes for external dispatches.
 */

export async function getPublishedLegalNodes() {
  if (!adminDb) return [];
  try {
    const snap = await adminDb.collection('managed_content')
      .where('category', '==', 'LEGAL')
      .where('status', '==', 'published') // STRICT: Published Only
      .where('isDeleted', '==', false)
      .orderBy('displayOrder', 'asc')
      .get();
    
    return snap.docs.map(doc => ({
      title: doc.data().title,
      slug: doc.data().slug
    }));
  } catch (e) {
    console.warn('[LEGAL MESH] Failed to fetch legal nodes for email footer.');
    return [];
  }
}

/**
 * Verifies that the required baseline legal instruments are published.
 * Blocks publication of other nodes if compliance baseline is not stabilized.
 */
export async function verifyLegalReadiness(): Promise<{ ready: boolean; missing: string[] }> {
  if (!adminDb) return { ready: true, missing: [] };
  
  // Authoritative Baseline: These slugs must exist in 'published' status
  const requiredSlugs = ['privacy-policy', 'terms-of-service'];
  
  const nodes = await getPublishedLegalNodes();
  const publishedSlugs = nodes.map(n => n.slug);
  
  const missing = requiredSlugs.filter(slug => !publishedSlugs.includes(slug));
  
  return {
    ready: missing.length === 0,
    missing
  };
}

export async function getLegalFooterHtml() {
  const nodes = await getPublishedLegalNodes();
  if (nodes.length === 0) return '';
  
  const rootUrl = `https://${env.NEXT_PUBLIC_ROOT_DOMAIN || 'apnwebworks.ca'}`;
  const links = nodes.map(n => 
    `<a href="${rootUrl}/legal/${n.slug}" style="color: #64748B; text-decoration: underline; margin: 0 10px; font-size: 10px; font-family: sans-serif;">${n.title}</a>`
  ).join('');

  return `
    <div style="margin-top: 40px; padding-top: 24px; border-top: 1px solid #E2E8F0; text-align: center;">
      <p style="color: #94A3B8; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 12px 0;">Legal & Compliance Mesh</p>
      <div style="line-height: 1.5;">${links}</div>
    </div>
  `;
}

export async function getLegalFooterText() {
  const nodes = await getPublishedLegalNodes();
  if (nodes.length === 0) return '';
  
  const rootUrl = `https://${env.NEXT_PUBLIC_ROOT_DOMAIN || 'apnwebworks.ca'}`;
  const links = nodes.map(n => `${n.title}: ${rootUrl}/legal/${n.slug}`).join('\n');

  return `\n\n---\nLEGAL & COMPLIANCE:\n${links}`;
}
