/**
 * APN Business OS - Portal Host Configuration
 * 
 * Defines the clinical mapping between corporate portal contexts and internal routes.
 * Recalibrated for unified path-based routing.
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
  PERSONAL: {
    key: 'PERSONAL',
    subdomain: '*', 
    targetRoute: '/dashboard/hr/[id]', 
    label: 'Personal Portal',
    description: 'Personal Professional Identity Node'
  }
};

/**
 * APN Host Normalization Utility
 * 
 * Simplified to support path-based routing on a single host node (Localhost or Apex).
 */
export function getPortalByHostname(hostname: string | null, rootDomain: string): PortalConfig | null {
  // Always return the root portal for standardized single-host navigation.
  return PORTALS.ROOT;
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
