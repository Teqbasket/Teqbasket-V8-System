
import { ProjectStatus } from '@/types/domain';

/**
 * APN Mission Lifecycle Intelligence
 * High-fidelity rules mesh for granular 14-node project lifecycle.
 */

const PROJECT_LIFECYCLE_RULES: Record<ProjectStatus, ProjectStatus[]> = {
  'PLANNING': ['APPROVED', 'CANCELLED'],
  'APPROVED': ['TEAM_ASSIGNMENT', 'CANCELLED'],
  'TEAM_ASSIGNMENT': ['READINESS', 'CANCELLED'],
  'READINESS': ['ACTIVE', 'CANCELLED'],
  'ACTIVE': ['DEVELOPMENT', 'ON_HOLD', 'CANCELLED'],
  'DEVELOPMENT': ['TESTING', 'ON_HOLD', 'CANCELLED'],
  'TESTING': ['CLIENT_REVIEW', 'DEVELOPMENT', 'CANCELLED'],
  'CLIENT_REVIEW': ['COMPLETED', 'DEVELOPMENT', 'CANCELLED'],
  'COMPLETED': ['DOCUMENTS', 'CANCELLED'],
  'DOCUMENTS': ['PORTFOLIO_DRAFT', 'CANCELLED'],
  'PORTFOLIO_DRAFT': ['REVIEW_REQUEST', 'CANCELLED'],
  'REVIEW_REQUEST': ['MONITORING', 'CANCELLED'],
  'MONITORING': ['MAINTENANCE', 'CANCELLED'],
  'MAINTENANCE': ['ARCHIVED', 'CANCELLED'],
  'PUBLISHED': ['ARCHIVED'],
  'ARCHIVED': [],
  'ON_HOLD': ['ACTIVE', 'DEVELOPMENT', 'CANCELLED'],
  'CANCELLED': []
};

/**
 * Clinically verifies if a project status transition is permitted under mission protocols.
 */
export function isValidProjectTransition(current: ProjectStatus, next: ProjectStatus): boolean {
  if (current === next) return true;
  const allowed = PROJECT_LIFECYCLE_RULES[current] || [];
  return allowed.includes(next);
}
