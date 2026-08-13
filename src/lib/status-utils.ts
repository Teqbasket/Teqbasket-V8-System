import { ProjectStatus } from '@/types/domain';

/**
 * APN Mission Lifecycle Intelligence
 * Definitive 14-node project lifecycle.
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
  'COMPLETED': ['DOCUMENTS', 'PUBLISHED', 'ARCHIVED', 'CANCELLED'],
  'DOCUMENTS': ['PORTFOLIO_DRAFT', 'PUBLISHED', 'CANCELLED'],
  'PORTFOLIO_DRAFT': ['REVIEW_REQUEST', 'PUBLISHED', 'CANCELLED'],
  'REVIEW_REQUEST': ['MONITORING', 'PUBLISHED', 'CANCELLED'],
  'MONITORING': ['MAINTENANCE', 'PUBLISHED', 'CANCELLED'],
  'MAINTENANCE': ['ARCHIVED', 'PUBLISHED', 'CANCELLED'],
  'PUBLISHED': ['ARCHIVED', 'MAINTENANCE'],
  'ARCHIVED': [],
  'ON_HOLD': ['ACTIVE', 'DEVELOPMENT', 'CANCELLED'],
  'CANCELLED': []
};

export function isValidProjectTransition(current: ProjectStatus, next: ProjectStatus): boolean {
  if (current === next) return true;
  const allowed = PROJECT_LIFECYCLE_RULES[current] || [];
  return allowed.includes(next);
}
