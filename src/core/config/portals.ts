/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate subdomains and internal routes.
 * Architected for zero-latency resolution across the Cloudflare-Lightsail mesh.
 */
import { APN_PERMISSIONS, type ApnPermission } from '../security/permissions';

export type PortalType = 'ROOT' | 'ADMIN' | 'CEO' | 'CTO' | 'CFO' | 'COO' | 'CORETEAM' | 'CLIENT' | 'PERSONAL';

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
    description: 'Company Home'
  },
  ADMIN: { 
    key: 'ADMIN',
    subdomain: 'admin', 
    targetRoute: '/dashboard/settings', 
    label: 'Systems Control',
    description: 'Admin Settings & User Management',
    requiredPermission: APN_PERMISSIONS.USERS_READ
  },
  CEO: { 
    key: 'CEO',
    subdomain: 'ceo', 
    targetRoute: '/dashboard/reports', 
    label: 'Reports',
    description: 'Executive Synthesis & Intelligence',
    requiredPermission: APN_PERMISSIONS.REPORTS_READ
  },
  CTO: { 
    key: 'CTO',
    subdomain: 'cto', 
    targetRoute: '/dashboard/monitor', 
    label: 'Website Monitor',
    description: 'Infrastructure Monitoring & Technical Operations',
    requiredPermission: APN_PERMISSIONS.DEVOPS_READ
  },
  CFO: { 
    key: 'CFO',
    subdomain: 'cfo', 
    targetRoute: '/dashboard/finances', 
    label: 'Money & Invoices',
    description: 'Capital Orchestration & Financial Mesh',
    requiredPermission: APN_PERMISSIONS.FINANCE_READ
  },
  COO: { 
    key: 'COO',
    subdomain: 'coo', 
    targetRoute: '/dashboard/crm', 
    label: 'Clients & Leads',
    description: 'CRM, Leads & Relationship Management',
    requiredPermission: APN_PERMISSIONS.CLIENTS_READ
  },
  CORETEAM: { 
    key: 'CORETEAM',
    subdomain: 'coreteam', 
    targetRoute: '/dashboard/projects', 
    label: 'Project Desk',
    description: 'Project Desk & Production Mesh',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
  CLIENT: { 
    key: 'CLIENT',
    subdomain: 'client', 
    targetRoute: '/dashboard', 
    label: 'Client Portal',
    description: 'Identity-bound Client Access Node',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
  // Placeholder for individual team-member portals (Future Expansion)
  PERSONAL: {
    key: 'PERSONAL',
    subdomain: '*', // Wildcard indicator
    targetRoute: '/dashboard/hr/[id]', 
    label: 'Personal Portal',
    description: 'Personal Professional Identity Node'
  }
};

/**
 * APN Host Normalization & Portal Detection Utility
 * 
 * Forensicially extracts the active portal configuration from the request hostname.
 * Robust against reverse proxies (Nginx) and Cloudflare proxy headers.
 */
export function getPortalByHostname(hostname: string | null, rootDomain: string): PortalConfig | null {
  if (!hostname) return null;

  // 1. Clinical Normalization: Lowercase and strip port identifiers (e.g. :3000, :6000)
  const host = hostname.split(':')[0].toLowerCase();
  
  // 2. Root/Origin Node Detection (Support Apex, WWW, Localhost, and Cloud Workstations)
  if (
    host === rootDomain || 
    host === `www.${rootDomain}` || 
    host === 'localhost' || 
    host === '127.0.0.1' || 
    host === '0.0.0.0' ||
    host.includes('cloudworkstations.dev')
  ) {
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
    // Unknown or unauthorized host node (Direct IP access, etc.)
    return null;
  }

  // 4. Portal Mapping Synchronization
  const portal = Object.values(PORTALS).find(p => p.subdomain === subdomain);
  
  // --- FUTURE SUBDOMAIN EXPANSION NODE ---
  // If no system portal matches, we assume a potential Personal Portal (employeeId.apn...)
  if (!portal && subdomain.startsWith('apn-emp-')) {
    return {
      ...PORTALS.PERSONAL,
      subdomain: subdomain
    };
  }
  
  return portal || null;
}

/**
 * Proactively determines the most appropriate portal for a user based on their roles.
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
