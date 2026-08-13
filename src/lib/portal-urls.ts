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

  // Subdomain resolution: ROOT portal uses Apex domain, others use specific subdomains
  const subdomainPrefix = portal.subdomain ? `${portal.subdomain}.` : '';
  
  // Host resolution: Standardize on localhost:6000 for development as per package.json
  let host = rootDomain;
  if (!isProd) {
    host = 'localhost:6000';
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${protocol}//${subdomainPrefix}${host}${cleanPath}`;
}

/**
 * Generates ActionCodeSettings for Firebase Auth emails (verification, reset).
 * Ensures the user is forensicially returned to the originating portal node.
 */
export function getAuthActionSettings(type: PortalType, path: string = '/') {
  return {
    url: getAbsolutePortalUrl(type, path),
    handleCodeInApp: true,
  };
}

/**
 * Specific identity-aware link generators for dispatches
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
  // Deep-link to task mesh within project context
  return getAbsolutePortalUrl(isClient ? 'CLIENT' : 'CORETEAM', `/dashboard/projects/${projectId}`);
}

export function getBookingUrl(params: { canceled?: boolean; success?: boolean; id?: string } = {}): string {
  let path = '/bookings/new';
  if (params.success) path = `/bookings/success?id=${params.id}`;
  else if (params.canceled) path = '/bookings/new?canceled=true';
  return getAbsolutePortalUrl('ROOT', path);
}
