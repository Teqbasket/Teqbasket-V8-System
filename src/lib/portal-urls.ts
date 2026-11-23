import { env } from '@/core/config/env';
import { PORTALS, PortalType } from '@/core/config/portals';

/**
 * APN Business OS - Portal URL Intelligence
 * 
 * Orchestrates absolute and relative URL resolution. 
 * Standardized on path-based routing while providing full HTTPS prefixes for email dispatches.
 */

const CANONICAL_DOMAIN = 'www.apnwebworks.ca';

/**
 * Returns the canonical production URL prefix.
 * Guaranteed to use HTTPS and the configured root domain.
 * This is the authoritative node for external communications (Emails/SMS).
 */
export function getProductionPrefix(): string {
  const domain = env.NEXT_PUBLIC_ROOT_DOMAIN || CANONICAL_DOMAIN;
  return `https://${domain}`;
}

/**
 * Returns the authoritative domain prefix for the current environment.
 */
export function getDomainPrefix(): string {
  const isProd = process.env.NODE_ENV === 'production';
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN || CANONICAL_DOMAIN;
  
  // Force Production prefix if we are in a non-local context (e.g. server actions sending emails)
  // or if explicitly on the production domain.
  if (isProd) {
    return `https://${rootDomain}`;
  }
  
  return `http://localhost:3000`;
}

export function getAbsolutePortalUrl(type: PortalType, path: string = '/'): string {
  const prefix = getDomainPrefix();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  return `${prefix}${cleanPath}`;
}

/**
 * Personal Identity Propagation Node
 */
export function getPersonalPortalUrl(employeeId: string, internalUid: string, path: string = '/'): string {
  return `/dashboard/hr/${internalUid}${path === '/' ? '' : path}`;
}

/**
 * Validates that a redirect URL is safe and belongs to the APN corporate mesh.
 */
export function isSafeRedirect(url: string | null): boolean {
  if (!url) return false;
  
  // Relative paths are inherently safe
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    const hostname = parsed.hostname.toLowerCase();
    
    if (process.env.NODE_ENV !== 'production') {
      return (
        hostname === 'localhost' || 
        hostname === '127.0.0.1' || 
        hostname === '0.0.0.0' || 
        hostname.includes('cloudworkstations.dev')
      );
    }
    
    const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN || CANONICAL_DOMAIN;
    return (
      hostname === rootDomain || 
      hostname.endsWith(`.${rootDomain}`) || 
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

/**
 * Generates ActionCodeSettings for Firebase Auth emails
 */
export function getAuthActionSettings(type: PortalType, path: string = '/') {
  const isProd = process.env.NODE_ENV === 'production';
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN || CANONICAL_DOMAIN;
  const protocol = isProd ? 'https:' : 'http:';
  const host = isProd ? rootDomain : 'localhost:3000';
  
  return {
    url: `${protocol}//${host}${path}`,
    handleCodeInApp: true,
  };
}

/**
 * AUTHORITATIVE INVITATION LINK
 * Clinically resolved as an absolute URL for email propagation.
 * Forces HTTPS and production domain to ensure recipient reachability.
 */
export function getInviteLink(token: string): string {
  const prefix = getProductionPrefix();
  return `${prefix}/auth/accept-invite?token=${encodeURIComponent(token)}`;
}

/**
 * SECURE UNSUBSCRIBE LINK
 * Generates a compliant suppression link using an encoded identity node.
 * This prevents plain-text email exposure in transit while identifying the subscription.
 */
export function getUnsubscribeLink(email: string): string {
  if (!email) return getAbsolutePortalUrl('ROOT', '/unsubscribe');
  
  // Create a secure hex-encoded identity node from the email
  const identityNode = typeof window === 'undefined' 
    ? Buffer.from(email).toString('hex') 
    : btoa(email).replace(/=/g, ''); // Fallback for client if ever called there
    
  const prefix = getProductionPrefix();
  return `${prefix}/unsubscribe?node=${identityNode}`;
}

export function getProjectLink(projectId: string, isClient: boolean = false): string {
  return `/dashboard/projects/${projectId}`;
}

export function getInvoiceLink(invoiceId: string, isClient: boolean = false): string {
  return `/dashboard/finances/invoices/${invoiceId}`;
}

export function getAgreementLink(agreementId: string, isClient: boolean = false): string {
  return `/dashboard/agreements/${agreementId}`;
}

export function getTaskLink(projectId: string, taskId: string, isClient: boolean = false): string {
  return `/dashboard/projects/${projectId}`;
}

export function getBookingUrl(params: { canceled?: boolean; success?: boolean; id?: string } = {}): string {
  if (params.success) return `/bookings/success?id=${params.id}`;
  if (params.canceled) return '/bookings/new?canceled=true';
  return '/bookings/new';
}
