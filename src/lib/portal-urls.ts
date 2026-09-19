import { env } from '@/core/config/env';
import { PORTALS, PortalType } from '@/core/config/portals';

/**
 * APN Business OS - Portal URL Intelligence
 * 
 * Standardized on path-based routing. Returns relative paths by default 
 * to ensure stability on localhost without subdomain complexity.
 */

export function getAbsolutePortalUrl(type: PortalType, path: string = '/'): string {
  const portal = PORTALS[type];
  
  // If the path is just root but it's a specific sub-portal, return its target route
  if (path === '/' && portal.key !== 'ROOT') {
    return portal.targetRoute;
  }

  // Return the path as-is (standard path-based routing)
  return path.startsWith('/') ? path : `/${path}`;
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
    
    // In development, we allow local variations and workstation proxy nodes
    if (process.env.NODE_ENV !== 'production') {
      return (
        hostname === 'localhost' || 
        hostname === '127.0.0.1' || 
        hostname === '0.0.0.0' || 
        hostname.includes('cloudworkstations.dev')
      );
    }
    
    const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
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
  // Use absolute URL for email links (production only)
  const isProd = process.env.NODE_ENV === 'production';
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
  const protocol = isProd ? 'https:' : 'http:';
  const host = isProd ? rootDomain : 'localhost:3000';
  
  const targetPath = getAbsolutePortalUrl(type, path);

  return {
    url: `${protocol}//${host}${targetPath}`,
    handleCodeInApp: true,
  };
}

/**
 * Specific identity-aware link generators
 */

export function getInviteLink(token: string): string {
  return `/auth/accept-invite?token=${token}`;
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
