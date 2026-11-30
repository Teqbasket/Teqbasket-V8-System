'use client';

import * as React from "react";
import { cn } from "@/lib/utils";
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Lock,
  Layers,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { differenceInDays } from "date-fns";
import type { Project, ProjectHealth } from "@/types/domain";

interface ProjectHealthIndicatorProps {
  project: Project;
  showExplanation?: boolean;
  className?: string;
}

export function ProjectHealthIndicator({ project, showExplanation = false, className }: ProjectHealthIndicatorProps) {
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const { targetDate, progress, taskStats, team, status } = project;

  // --- TEMPORAL RESOLUTION MESH ---
  // Clinical handling of both Firestore Timestamps and serialized Date objects.
  const target = targetDate?.toDate ? targetDate.toDate() : (targetDate ? new Date(targetDate) : null);
  const now = new Date();
  const daysRemaining = target ? differenceInDays(target, now) : null;
  
  const isOverdue = daysRemaining !== null && daysRemaining < 0 && status !== 'COMPLETED' && status !== 'PUBLISHED';
  
  const signals = [
    { 
      id: 'time', 
      label: 'Timeline', 
      value: daysRemaining !== null ? (isOverdue ? 'Overdue' : `${daysRemaining}d left`) : 'No Target', 
      status: isOverdue ? 'RED' : (daysRemaining !== null && daysRemaining <= 7) ? 'YELLOW' : 'GREEN',
      icon: Clock 
    },
    { 
      id: 'tasks', 
      label: 'Tasks', 
      value: taskStats ? `${taskStats.completed}/${taskStats.total}` : 'N/A', 
      status: (taskStats?.overdue || 0) > 0 ? 'RED' : (taskStats?.total || 0) > 20 && progress < 50 ? 'YELLOW' : 'GREEN',
      icon: CheckCircle2 
    },
    { 
      id: 'blockers', 
      label: 'Blockers', 
      value: taskStats?.blocked || 0, 
      status: (taskStats?.blocked || 0) > 0 ? 'RED' : 'GREEN',
      icon: Lock 
    },
    { 
      id: 'workload', 
      label: 'Team', 
      value: `${team?.length || 0} Nodes`, 
      status: (team?.length || 0) === 0 && status !== 'PLANNING' ? 'RED' : 'GREEN',
      icon: Users 
    },
  ];

  // Derive Aggregate Health (Explainable)
  const healthStatus: ProjectHealth = signals.some(s => s.status === 'RED') 
    ? 'RED' 
    : signals.some(s => s.status === 'YELLOW') 
    ? 'YELLOW' 
    : 'GREEN';

  const config = {
    GREEN: { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: ShieldCheck, label: 'Stable' },
    YELLOW: { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: AlertTriangle, label: 'Warning' },
    RED: { color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20', icon: AlertCircle, label: 'Critical' },
  }[healthStatus];

  const Icon = config.icon;

  if (!showExplanation) {
    return (
      <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full border", config.bg, config.border, className)}>
        <Icon className={cn("w-3.5 h-3.5", config.color)} />
        <span className={cn("text-[10px] font-black uppercase tracking-widest", config.color)}>
          {config.label}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className={cn("p-6 rounded-[2rem] border flex items-center justify-between", config.bg, config.border)}>
        <div className="flex items-center gap-4">
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", config.border, "bg-background/50")}>
            <Icon className={cn("w-6 h-6", config.color)} />
          </div>
          <div>
            <h4 className={cn("text-xl font-black tracking-tight leading-none", config.color)}>Node Health: {config.label}</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Explainable Performance Signals</p>
          </div>
        </div>
        <Badge variant="outline" className="bg-background/50 text-[9px] px-4 py-1.5 border-border/50">
          Sync: {now.toLocaleTimeString()}
        </Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {signals.map((signal) => (
          <div key={signal.id} className="p-4 rounded-2xl bg-secondary/10 border border-border/50 space-y-3">
            <div className="flex items-center justify-between">
              <signal.icon className={cn("w-4 h-4", signal.status === 'RED' ? 'text-destructive' : signal.status === 'YELLOW' ? 'text-orange-500' : 'text-primary')} />
              <div className={cn("w-1.5 h-1.5 rounded-full", signal.status === 'RED' ? 'bg-destructive animate-pulse' : signal.status === 'YELLOW' ? 'bg-orange-500' : 'bg-green-500')} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{signal.label}</p>
              <p className="text-xs font-bold truncate mt-0.5">{signal.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}