/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate subdomains and internal routes.
 * Architected for zero-latency resolution across the Cloudflare-Vercel mesh.
 */
import { APN_PERMISSIONS, type ApnPermission } from '../security/permissions';

export type PortalType = 'ROOT' | 'ADMIN' | 'CEO' | 'CTO' | 'CFO' | 'COO' | 'CORETEAM' | 'CLIENT';

export interface PortalConfig {
  key: PortalType;
  subdomain: string;
  targetRoute: string;
  label: string;
  description: string;
  requiredPermission?: ApnPermission;
}

export const PORTALS: Record<PortalType, PortalConfig> = {
  ROOT: { 
    key: 'ROOT',
    subdomain: '', 
    targetRoute: '/', 
    label: 'APN WebWorks',
    description: 'Corporate Origin Node'
  },
  ADMIN: { 
    key: 'ADMIN',
    subdomain: 'admin', 
    targetRoute: '/dashboard/settings', 
    label: 'Systems Control',
    description: 'Administrative Registry & User Management',
    requiredPermission: APN_PERMISSIONS.USERS_READ
  },
  CEO: { 
    key: 'CEO',
    subdomain: 'ceo', 
    targetRoute: '/dashboard/reports', 
    label: 'Intelligence Hub',
    description: 'Executive Synthesis & Intelligence',
    requiredPermission: APN_PERMISSIONS.REPORTS_READ
  },
  CTO: { 
    key: 'CTO',
    subdomain: 'cto', 
    targetRoute: '/dashboard/monitor', 
    label: 'DevOps Command',
    description: 'Infrastructure Monitoring & Technical Operations',
    requiredPermission: APN_PERMISSIONS.DEVOPS_READ
  },
  CFO: { 
    key: 'CFO',
    subdomain: 'cfo', 
    targetRoute: '/dashboard/finances', 
    label: 'Finance Engine',
    description: 'Capital Orchestration & Financial Mesh',
    requiredPermission: APN_PERMISSIONS.FINANCE_READ
  },
  COO: { 
    key: 'COO',
    subdomain: 'coo', 
    targetRoute: '/dashboard/crm', 
    label: 'Operational Registry',
    description: 'CRM, Leads & Relationship Management',
    requiredPermission: APN_PERMISSIONS.CLIENTS_READ
  },
  CORETEAM: { 
    key: 'CORETEAM',
    subdomain: 'coreteam', 
    targetRoute: '/dashboard/projects', 
    label: 'Mission Hub',
    description: 'Project Desk & Production Mesh',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
  CLIENT: { 
    key: 'CLIENT',
    subdomain: 'client', 
    targetRoute: '/dashboard', 
    label: 'Enterprise Portal',
    description: 'Identity-bound Client Access Node',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
};

/**
 * APN Host Normalization & Portal Detection Utility
 * 
 * Forensicially extracts the active portal configuration from the request hostname.
 * Robust against Cloudflare proxying and Vercel internal routing headers.
 */
export function getPortalByHostname(hostname: string | null, rootDomain: string): PortalConfig | null {
  if (!hostname) return null;

  // 1. Clinical Normalization: Lowercase and strip port identifiers
  const host = hostname.split(':')[0].toLowerCase();
  
  // 2. Root/Origin Node Detection (Support Apex and WWW)
  if (host === rootDomain || host === `www.${rootDomain}`) {
    return PORTALS.ROOT;
  }

  // 3. Subdomain Resolution Logic
  // Support for production (sub.domain.com) and development (sub.localhost)
  let subdomain = '';
  
  if (host.endsWith(`.${rootDomain}`)) {
    subdomain = host.replace(`.${rootDomain}`, '');
  } else if (host.endsWith('.localhost')) {
    subdomain = host.replace('.localhost', '');
  } else {
    // Unknown or unauthorized host node
    return null;
  }

  // 4. Portal Mapping Synchronization
  const portal = Object.values(PORTALS).find(p => p.subdomain === subdomain);
  
  return portal || null;
}

/**
 * Proactively determines the most appropriate portal for a user based on their roles.
 * Used for smart redirection from the root domain upon login.
 */
export function getDefaultPortalForRoles(roles: string[]): PortalConfig {
  if (roles.includes('SUPER_ADMIN') || roles.includes('OWNER')) return PORTALS.ADMIN;
  if (roles.includes('CEO')) return PORTALS.CEO;
  if (roles.includes('CTO')) return PORTALS.CTO;
  if (roles.includes('CFO')) return PORTALS.CFO;
  if (roles.includes('COO')) return PORTALS.COO;
  if (roles.includes('CORE_TEAM')) return PORTALS.CORETEAM;
  if (roles.includes('CLIENT')) return PORTALS.CLIENT;
  return PORTALS.ROOT;
}
