
/**
 * APN Performance Scoring Engine
 * 
 * Centralized logic mesh for calculating identity efficiency ratings.
 * Derived forensicially from measurable operational telemetry.
 */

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
