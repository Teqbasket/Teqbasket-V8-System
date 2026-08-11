
import { ProjectStatus } from '@/types/domain';

/**
 * APN Mission Lifecycle Intelligence
 */

const PROJECT_LIFECYCLE_RULES: Record<ProjectStatus, ProjectStatus[]> = {
  'PLANNING': ['APPROVED', 'CANCELLED'],
  'APPROVED': ['ACTIVE', 'CANCELLED'],
  'ACTIVE': ['DEVELOPMENT', 'ON_HOLD', 'CANCELLED'],
  'DEVELOPMENT': ['TESTING', 'ON_HOLD', 'CANCELLED'],
  'TESTING': ['CLIENT_REVIEW', 'DEVELOPMENT', 'CANCELLED'],
  'CLIENT_REVIEW': ['COMPLETED', 'DEVELOPMENT', 'CANCELLED'],
  'COMPLETED': ['PUBLISHED', 'ARCHIVED'],
  'PUBLISHED': ['ARCHIVED'],
  'ARCHIVED': [],
  'ON_HOLD': ['ACTIVE', 'CANCELLED'],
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
