
/**
 * APN Performance Scoring Engine
 * 
 * Centralized logic mesh for calculating identity efficiency ratings.
 * Derived forensicially from measurable operational telemetry.
 */
import { 
  isAfter, 
  isBefore, 
  startOfDay, 
  isWithinInterval, 
  startOfMonth, 
  subMonths, 
  endOfMonth, 
  eachMonthOfInterval, 
  format 
} from 'date-fns';

export interface PerformanceMetrics {
  totalTasks: number;
  completedCount: number;
  overdueCount: number;
  onTimeRate: number;
  urgentCompleted: number;
  totalUrgent: number;
  activeProjs: number;
  completedProjs: number;
  avgCompletionHours: number;
}

export interface FactorScore {
  factor: string;
  value: number;
  weight: number;
  description: string;
}

export interface ScoreSynthesis {
  score: number;
  breakdown: FactorScore[];
}

export interface UserRankInfo {
  uid: string;
  score: number;
  overallRank: number;
  departmentRank: number;
  metrics: PerformanceMetrics;
}

/**
 * Synthesizes a clinical performance score based on weighted operational nodes.
 */
export function calculatePerformanceScore(metrics: PerformanceMetrics): ScoreSynthesis {
  const { 
    totalTasks, 
    completedCount, 
    onTimeRate, 
    urgentCompleted, 
    totalUrgent,
    activeProjs,
    completedProjs
  } = metrics;

  // 1. Throughput Intensity (30%) - Ratio of completed tasks to total assigned
  const completionValue = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;
  
  // 2. Temporal Precision (30%) - On-time rate node
  const onTimeValue = onTimeRate; 
  
  // 3. Critical Execution (20%) - Performance on urgent/critical missions
  const urgencyValue = totalUrgent > 0 ? (urgentCompleted / totalUrgent) * 100 : (completedCount > 0 ? 100 : 0);
  
  // 4. Mission Scalability (20%) - Aggregate project involvement
  const missionValue = Math.min(100, (activeProjs + completedProjs) * 12.5); // Maxes at 8 project involvement nodes

  const breakdown: FactorScore[] = [
    { 
      factor: 'Throughput', 
      value: completionValue, 
      weight: 0.3,
      description: 'Efficiency of mission task stabilization vs assignments.'
    },
    { 
      factor: 'Temporal Precision', 
      value: onTimeValue, 
      weight: 0.3,
      description: 'Accuracy of completion relative to registry deadlines.'
    },
    { 
      factor: 'Critical Execution', 
      value: urgencyValue, 
      weight: 0.2,
      description: 'Performance in high-priority/urgent mission environments.'
    },
    { 
      factor: 'Mission Scalability', 
      value: missionValue, 
      weight: 0.2,
      description: 'Aggregate contribution across different production nodes.'
    }
  ];

  // Atomic Summation
  const totalScore = breakdown.reduce((acc, curr) => acc + (curr.value * curr.weight), 0);

  return {
    score: Math.round(totalScore),
    breakdown
  };
}

/**
 * Helper to synthesize metrics for a single user from raw registry data.
 */
export function synthesizeUserMetrics(
  uid: string,
  tasks: any[],
  projects: any[],
  timeEntries: any[],
  interval?: { start: Date; end: Date }
): PerformanceMetrics {
  const now = new Date();
  
  // 1. Filter Tasks by Interval
  const userTasks = tasks.filter(t => {
    const isAssignee = t.assignees?.includes(uid);
    if (!isAssignee) return false;
    if (!interval) return true;
    
    const taskDate = t.createdAt?.toDate() || now;
    return isWithinInterval(taskDate, interval);
  });

  const completedTasks = userTasks.filter(t => ['DONE', 'APPROVED'].includes(t.status));
  const completedCount = completedTasks.length;
  
  const overdueCount = userTasks.filter(t => {
    if (!t.dueDate) return false;
    const due = new Date(t.dueDate);
    if (['DONE', 'APPROVED'].includes(t.status)) {
      const finish = t.reviewedAt?.toDate() || t.updatedAt?.toDate() || now;
      return isAfter(finish, due);
    }
    return isBefore(due, now);
  }).length;

  const onTimeCount = completedCount - userTasks.filter(t => {
    if (!['DONE', 'APPROVED'].includes(t.status) || !t.dueDate) return false;
    const due = new Date(t.dueDate);
    const finish = t.reviewedAt?.toDate() || t.updatedAt?.toDate() || now;
    return isAfter(finish, due);
  }).length;

  const onTimeRate = completedCount > 0 ? (onTimeCount / completedCount) * 100 : 0;
  const totalUrgent = userTasks.filter(t => ['URGENT', 'CRITICAL'].includes(t.priority)).length;
  const urgentCompleted = completedTasks.filter(t => ['URGENT', 'CRITICAL'].includes(t.priority)).length;
  
  // 2. Project Involvement
  const userProjects = projects.filter(p => p.team?.includes(uid));
  const activeProjs = userProjects.filter(p => !['COMPLETED', 'PUBLISHED', 'ARCHIVED', 'CANCELLED'].includes(p.status)).length;
  const completedProjs = userProjects.filter(p => ['COMPLETED', 'PUBLISHED'].includes(p.status)).length;

  // 3. Time Ingestion
  const userTime = timeEntries.filter(e => {
    const isUser = e.userId === uid;
    if (!isUser) return false;
    if (!interval) return true;
    
    const entryDate = new Date(e.date);
    return isWithinInterval(entryDate, interval);
  });

  const totalSeconds = userTime.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);
  const avgCompletionHours = completedCount > 0 ? (totalSeconds / completedCount / 3600) : 0;

  return {
    totalTasks: userTasks.length,
    completedCount,
    overdueCount,
    onTimeRate,
    urgentCompleted,
    totalUrgent,
    activeProjs,
    completedProjs,
    avgCompletionHours
  };
}

/**
 * Calculates overall and department-specific rankings for all personnel.
 */
export function calculateRankings(
  staff: any[],
  tasks: any[],
  projects: any[],
  timeEntries: any[],
  interval?: { start: Date; end: Date }
): UserRankInfo[] {
  // 1. Calculate base scores for everyone
  const scoredStaff = staff.map(member => {
    const metrics = synthesizeUserMetrics(member.uid || member.id, tasks, projects, timeEntries, interval);
    const synthesis = calculatePerformanceScore(metrics);
    return {
      uid: member.uid || member.id,
      department: member.department,
      score: synthesis.score,
      metrics
    };
  });

  // 2. Sort for Overall Rank
  const sortedOverall = [...scoredStaff].sort((a, b) => b.score - a.score);

  // 3. Return enriched array with competitive ranking logic
  return scoredStaff.map(current => {
    // Find Overall Rank (Competitive: 1, 2, 2, 4)
    const overallRank = sortedOverall.findIndex(s => s.score <= current.score) + 1;

    // Find Department Rank
    const deptStaff = scoredStaff.filter(s => s.department === current.department);
    const sortedDept = [...deptStaff].sort((a, b) => b.score - a.score);
    const departmentRank = sortedDept.findIndex(s => s.score <= current.score) + 1;

    return {
      uid: current.uid,
      score: current.score,
      overallRank,
      departmentRank,
      metrics: current.metrics
    };
  });
}

/**
 * Calculates efficiency trend nodes over the last X months.
 */
export function calculateHistoricalTrend(
  uid: string,
  tasks: any[],
  projects: any[],
  timeEntries: any[],
  months: number = 6
) {
  const now = new Date();
  const start = startOfMonth(subMonths(now, months - 1));
  
  // Generate historical data points by mapping over the interval
  const result = [];
  for (let i = 0; i < months; i++) {
    const monthDate = subMonths(now, months - 1 - i);
    const mStart = startOfMonth(monthDate);
    const mEnd = endOfMonth(monthDate);
    
    const metrics = synthesizeUserMetrics(uid, tasks, projects, timeEntries, { start: mStart, end: mEnd });
    const { score } = calculatePerformanceScore(metrics);
    
    result.push({
      month: format(monthDate, 'MMM'),
      score,
      throughput: metrics.completedCount,
      onTimeRate: metrics.onTimeRate
    });
  }
  
  return result;
}
