/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate portal contexts and internal routes.
 * Standardized for unified single-host path-based navigation.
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

/**
 * Standardized Registry: All sub-portals now resolve to the unified dashboard node
 * to comply with single-host path-based navigation requirements.
 */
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
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Systems Control',
    description: 'Admin Settings & User Management',
    requiredPermission: APN_PERMISSIONS.USERS_READ
  },
  CEO: { 
    key: 'CEO',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Reports',
    description: 'Executive Synthesis & Intelligence',
    requiredPermission: APN_PERMISSIONS.REPORTS_READ
  },
  CTO: { 
    key: 'CTO',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Website Monitor',
    description: 'Infrastructure Monitoring & Technical Operations',
    requiredPermission: APN_PERMISSIONS.DEVOPS_READ
  },
  CFO: { 
    key: 'CFO',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Money & Invoices',
    description: 'Capital Orchestration & Financial Mesh',
    requiredPermission: APN_PERMISSIONS.FINANCE_READ
  },
  COO: { 
    key: 'COO',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Clients & Leads',
    description: 'CRM, Leads & Relationship Management',
    requiredPermission: APN_PERMISSIONS.CLIENTS_READ
  },
  CORETEAM: { 
    key: 'CORETEAM',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Project Desk',
    description: 'Project Desk & Production Mesh',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
  CLIENT: { 
    key: 'CLIENT',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Client Portal',
    description: 'Identity-bound Client Access Node',
    requiredPermission: APN_PERMISSIONS.PROJECTS_READ
  },
  PERSONAL: {
    key: 'PERSONAL',
    subdomain: '', 
    targetRoute: '/dashboard', 
    label: 'Personal Portal',
    description: 'Personal Professional Identity Node'
  }
};

/**
 * APN Host Normalization Utility
 * 
 * Simplified to return ROOT for all scenarios, enforcing path-based routing.
 */
export function getPortalByHostname(hostname: string | null, rootDomain: string): PortalConfig | null {
  return PORTALS.ROOT;
}

/**
 * Proactively determines the default dashboard path.
 * Updated to always return the unified dashboard node.
 */
export function getDefaultPortalForRoles(roles: string[]): PortalConfig {
  return PORTALS.ADMIN; // Resolves to /dashboard for all roles
}
