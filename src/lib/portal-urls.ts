import { env } from '@/core/config/env';
import { PORTALS, PortalType } from '@/core/config/portals';

/**
 * APN Business OS - Portal URL Intelligence
 * 
 * Clinical synthesis of absolute URLs across the corporate subdomain mesh.
 * Resolves protocols and hostnames for both production and local development.
 */

export function getAbsolutePortalUrl(type: PortalType, path: string = '/'): string {
  const portal = PORTALS[type];
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
  
  // Protocol resolution: Production defaults to HTTPS
  const isProd = process.env.NODE_ENV === 'production';
  const protocol = isProd ? 'https:' : 'http:';

  // Subdomain mode check
  const useSubdomains = env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE === 'true';

  // Host resolution: Standardize on current location for dev, root for prod
  let host = rootDomain;
  if (!isProd && typeof window !== 'undefined') {
    host = window.location.host;
  } else if (!isProd) {
    host = 'localhost:3000';
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  // If subdomains are disabled, or it's the root portal, use path-based routing on current host
  if (!useSubdomains || portal.key === 'ROOT' || !portal.subdomain) {
    const targetPath = (path === '/' && portal.key !== 'ROOT') ? portal.targetRoute : cleanPath;
    return `${protocol}//${host}${targetPath}`;
  }

  const subdomainPrefix = `${portal.subdomain}.`;
  return `${protocol}//${subdomainPrefix}${host}${cleanPath}`;
}

/**
 * Personal Identity Propagation Node
 */
export function getPersonalPortalUrl(employeeId: string, internalUid: string, path: string = '/'): string {
  const isProd = process.env.NODE_ENV === 'production';
  const protocol = isProd ? 'https:' : 'http:';
  const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
  const useSubdomains = env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE === 'true';

  let host = rootDomain;
  if (!isProd && typeof window !== 'undefined') {
    host = window.location.host;
  } else if (!isProd) {
    host = 'localhost:3000';
  }

  if (!useSubdomains) {
    return `${protocol}//${host}/dashboard/hr/${internalUid}${path === '/' ? '' : path}`;
  }

  const subdomain = employeeId.toLowerCase();
  return `${protocol}//${subdomain}.${host}${path}`;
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
  return {
    url: getAbsolutePortalUrl(type, path),
    handleCodeInApp: true,
  };
}

/**
 * Specific identity-aware link generators
 */

export function getInviteLink(token: string): string {
  return getAbsolutePortalUrl('ROOT', `/auth/accept-invite?token=${token}`);
}

export function getProjectLink(projectId: string, isClient: boolean = false): string {
  return getAbsolutePortalUrl(isClient ? 'CLIENT' : 'CORETEAM', `/dashboard/projects/${projectId}`);
}

export function getInvoiceLink(invoiceId: string, isClient: boolean = false): string {
  return getAbsolutePortalUrl(isClient ? 'CLIENT' : 'CFO', `/dashboard/finances/invoices/${invoiceId}`);
}

export function getAgreementLink(agreementId: string, isClient: boolean = false): string {
  return getAbsolutePortalUrl(isClient ? 'CLIENT' : 'ROOT', `/dashboard/agreements/${agreementId}`);
}

export function getTaskLink(projectId: string, taskId: string, isClient: boolean = false): string {
  return getAbsolutePortalUrl(isClient ? 'CLIENT' : 'CORETEAM', `/dashboard/projects/${projectId}`);
}

export function getBookingUrl(params: { canceled?: boolean; success?: boolean; id?: string } = {}): string {
  let path = '/bookings/new';
  if (params.success) path = `/bookings/success?id=${params.id}`;
  else if (params.canceled) path = '/bookings/new?canceled=true';
  return getAbsolutePortalUrl('ROOT', path);
}
