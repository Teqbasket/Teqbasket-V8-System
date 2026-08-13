/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate subdomains and internal routes.
 */

export type PortalType = 'ROOT' | 'ADMIN' | 'CEO' | 'CTO' | 'CFO' | 'COO' | 'CORETEAM' | 'CLIENT';

export interface PortalConfig {
  key: PortalType;
  subdomain: string;
  targetRoute: string;
  label: string;
  description: string;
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
    description: 'Administrative Registry & User Management'
  },
  CEO: { 
    key: 'CEO',
    subdomain: 'ceo', 
    targetRoute: '/dashboard/reports', 
    label: 'Intelligence Hub',
    description: 'Executive Synthesis & Intelligence'
  },
  CTO: { 
    key: 'CTO',
    subdomain: 'cto', 
    targetRoute: '/dashboard/monitor', 
    label: 'DevOps Command',
    description: 'Infrastructure Monitoring & Technical Operations'
  },
  CFO: { 
    key: 'CFO',
    subdomain: 'cfo', 
    targetRoute: '/dashboard/finances', 
    label: 'Finance Engine',
    description: 'Capital Orchestration & Financial Mesh'
  },
  COO: { 
    key: 'COO',
    subdomain: 'coo', 
    targetRoute: '/dashboard/crm', 
    label: 'Operational Registry',
    description: 'CRM, Leads & Relationship Management'
  },
  CORETEAM: { 
    key: 'CORETEAM',
    subdomain: 'coreteam', 
    targetRoute: '/dashboard/projects', 
    label: 'Mission Hub',
    description: 'Project Desk & Production Mesh'
  },
  CLIENT: { 
    key: 'CLIENT',
    subdomain: 'client', 
    targetRoute: '/dashboard', 
    label: 'Enterprise Portal',
    description: 'Identity-bound Client Access Node'
  },
};

/**
 * APN Host Normalization & Portal Detection Utility
 * 
 * Forensicially extracts the active portal configuration from the request hostname.
 */
export function getPortalByHostname(hostname: string | null, rootDomain: string): PortalConfig | null {
  if (!hostname) return null;

  // 1. Clinical Normalization: Lowercase and strip port identifiers
  const host = hostname.split(':')[0].toLowerCase();
  
  // 2. Root/Origin Node Detection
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
