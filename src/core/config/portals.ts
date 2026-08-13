/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate subdomains and internal routes.
 */

export type PortalType = 'ROOT' | 'ADMIN' | 'CEO' | 'CTO' | 'CFO' | 'COO' | 'CORETEAM' | 'CLIENT';

export interface PortalConfig {
  subdomain: string;
  targetRoute: string;
  label: string;
  description: string;
}

export const PORTALS: Record<PortalType, PortalConfig> = {
  ROOT: { 
    subdomain: '', 
    targetRoute: '/', 
    label: 'APN WebWorks',
    description: 'Corporate Origin Node'
  },
  ADMIN: { 
    subdomain: 'admin', 
    targetRoute: '/dashboard/settings', 
    label: 'Systems Control',
    description: 'Administrative Registry & User Management'
  },
  CEO: { 
    subdomain: 'ceo', 
    targetRoute: '/dashboard/reports', 
    label: 'Intelligence Hub',
    description: 'Executive Synthesis & Intelligence'
  },
  CTO: { 
    subdomain: 'cto', 
    targetRoute: '/dashboard/monitor', 
    label: 'DevOps Command',
    description: 'Infrastructure Monitoring & Technical Operations'
  },
  CFO: { 
    subdomain: 'cfo', 
    targetRoute: '/dashboard/finances', 
    label: 'Finance Engine',
    description: 'Capital Orchestration & Financial Mesh'
  },
  COO: { 
    subdomain: 'coo', 
    targetRoute: '/dashboard/crm', 
    label: 'Operational Registry',
    description: 'CRM, Leads & Relationship Management'
  },
  CORETEAM: { 
    subdomain: 'coreteam', 
    targetRoute: '/dashboard/projects', 
    label: 'Mission Hub',
    description: 'Project Desk & Production Mesh'
  },
  CLIENT: { 
    subdomain: 'client', 
    targetRoute: '/dashboard', 
    label: 'Enterprise Portal',
    description: 'Identity-bound Client Access Node'
  },
};

/**
 * Resolves the portal configuration based on the provided hostname.
 */
export function getPortalByHostname(hostname: string, rootDomain: string): PortalConfig | null {
  // Strip port and trailing dots
  const host = hostname.split(':')[0].toLowerCase();
  
  if (host === rootDomain || host === `www.${rootDomain}`) {
    return PORTALS.ROOT;
  }

  // Handle localhost/dev scenarios: subdomain.localhost
  if (host.endsWith('.localhost')) {
    const sub = host.replace('.localhost', '');
    const portal = Object.values(PORTALS).find(p => p.subdomain === sub);
    return portal || null;
  }

  // Handle production: subdomain.apnwebworks.ca
  if (host.endsWith(`.${rootDomain}`)) {
    const sub = host.replace(`.${rootDomain}`, '');
    const portal = Object.values(PORTALS).find(p => p.subdomain === sub);
    return portal || null;
  }

  return null;
}
