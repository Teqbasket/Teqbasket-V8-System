
'use client';

import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Users, 
  ArrowUpRight, 
  Plus,
  Briefcase,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Target,
  BarChart3,
  Layers,
  Zap,
  Globe,
  Clock,
  Calendar,
  RefreshCcw,
  Loader2,
  ChevronRight,
  Timer,
  MessageSquare,
  AtSign,
  ClipboardCheck,
  CheckCircle2,
  History,
  TriangleAlert
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { synchronizeDeadlineMesh } from '@/app/actions/deadline-kernel';
import { format, isToday, isTomorrow, isAfter, isBefore, addDays, startOfDay, endOfDay } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { Badge } from '@/components/ui/badge';
import { StatusIndicator } from '@/components/shared/status-indicator';

export default function DashboardHub() {
  const { hasPermission, permissions } = usePermissions();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  // 1. Data Synchronization Nodes
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', [
    where('isDeleted', '==', false)
  ]);

  const { data: allTasks, loading: loadingTasks } = useQueryMesh<any>('tasks', [
    where('isDeleted', '==', false)
  ]);

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ]);

  const { data: notifications } = useQueryMesh<any>('notifications', [
    where('recipientUid', '==', user?.uid || ''),
    where('status', '==', 'unread')
  ]);

  const { data: activity } = useQueryMesh<any>('auditLogs', [], 10);

  // 2. Personal Workload Calculations
  const userTasks = useMemo(() => 
    allTasks.filter(t => t.assignees?.includes(user?.uid)), 
  [allTasks, user]);

  const schedule = useMemo(() => {
    const now = new Date();
    return {
      urgent: userTasks.filter(t => t.priority === 'URGENT' && t.status !== 'DONE' && t.status !== 'APPROVED'),
      overdue: userTasks.filter(t => t.dueDate && isBefore(new Date(t.dueDate), startOfDay(now)) && t.status !== 'DONE' && t.status !== 'APPROVED'),
      today: userTasks.filter(t => t.dueDate && isToday(new Date(t.dueDate)) && t.status !== 'DONE' && t.status !== 'APPROVED'),
      tomorrow: userTasks.filter(t => t.dueDate && isTomorrow(new Date(t.dueDate)) && t.status !== 'DONE' && t.status !== 'APPROVED'),
      upcoming: userTasks.filter(t => t.dueDate && isAfter(new Date(t.dueDate), endOfDay(addDays(now, 1))) && t.status !== 'DONE' && t.status !== 'APPROVED')
    };
  }, [userTasks]);

  const userProjects = useMemo(() => 
    projects.filter(p => p.team?.includes(user?.uid) && !['COMPLETED', 'PUBLISHED', 'ARCHIVED'].includes(p.status)),
  [projects, user]);

  const totalTimeToday = useMemo(() => 
    timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0),
  [timeEntries]);

  const pendingReviews = useMemo(() => 
    allTasks.filter(t => t.status === 'SUBMITTED' && hasPermission(APN_PERMISSIONS.TASKS_REVIEW)),
  [allTasks, hasPermission]);

  const formatSeconds = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const handleSyncDeadlines = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await synchronizeDeadlineMesh(user.uid);
      if (result.success) {
        toast({ title: "Intelligence Mesh Sync", description: `${result.notificationCount} new alerts propagated.` });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Header Node */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
              Identity Node: {user?.displayName || 'Active Agent'}
            </span>
            <span className="px-3 py-1 bg-secondary/10 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full border border-border/50">
              {format(new Date(), 'EEEE, MMMM dd')}
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Personnel Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Synchronized mission control for your operational throughput and production nodes.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSyncDeadlines}
            disabled={isSyncing}
            className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl gap-2 group"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-500" />}
            Sync Registry
          </button>
          <Button onClick={() => toast({ title: "Command Locked", description: "Operation initiation must occur within a specific project node." })} className="rounded-2xl gap-2 shadow-2xl">
            <Plus className="w-5 h-5" />
            Quick Mission
          </Button>
        </div>
      </div>

      {/* Primary Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="pt-8 pb-6 px-8 relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 rounded-2xl bg-primary/10">
                <Timer className="w-6 h-6 text-primary" />
              </div>
              <Badge variant="success" className="gap-1.5 px-3 py-1">
                <Zap className="w-3 h-3" /> Live
              </Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter leading-none">{formatSeconds(totalTimeToday)}</p>
            <p className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest opacity-80">Tracked Today</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="pt-8 pb-6 px-8 relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 rounded-2xl bg-accent/10">
                <ClipboardCheck className="w-6 h-6 text-accent" />
              </div>
              <Badge variant="outline" className="px-3 py-1">{schedule.today.length + schedule.overdue.length} Focus</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter leading-none">{userTasks.length}</p>
            <p className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest opacity-80">Active Tasks</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="pt-8 pb-6 px-8 relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 rounded-2xl bg-orange-500/10">
                <Bell className="w-6 h-6 text-orange-500" />
              </div>
              <Badge variant="destructive" className="px-3 py-1 animate-pulse">{notifications.length}</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter leading-none">{notifications.length}</p>
            <p className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest opacity-80">Unread Alerts</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="pt-8 pb-6 px-8 relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 rounded-2xl bg-purple-500/10">
                <Briefcase className="w-6 h-6 text-purple-500" />
              </div>
              <Badge variant="secondary" className="px-3 py-1">{userProjects.length} Nodes</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter leading-none">{userProjects.length}</p>
            <p className="text-sm font-bold text-muted-foreground mt-2 uppercase tracking-widest opacity-80">My Projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Orchestration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          
          {/* Mission Schedule Node */}
          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                <Calendar className="w-6 h-6 text-primary" />
                Mission Schedule
              </CardTitle>
              <CardDescription className="font-medium">Personal mission allocation across the temporal mesh.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-8">
              
              {/* Urgent & Overdue (Critical Focus) */}
              {(schedule.urgent.length > 0 || schedule.overdue.length > 0) && (
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-destructive flex items-center gap-2">
                    <TriangleAlert className="w-3.5 h-3.5" /> Critical Adjacency
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {[...schedule.urgent, ...schedule.overdue].slice(0, 3).map((task) => (
                      <Link key={task.id} href={`/dashboard/projects/${task.projectId}`}>
                        <div className="flex items-center justify-between p-4 bg-destructive/5 rounded-2xl border border-destructive/20 hover:bg-destructive/10 transition-all group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center border border-destructive/20">
                              <AlertCircle className="w-5 h-5 text-destructive" />
                            </div>
                            <div>
                              <p className="font-bold text-sm">{task.title}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
                                {task.priority} • {task.displayId}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-destructive opacity-40 group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Today's Mesh */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                  <Target className="w-3.5 h-3.5" /> Today's Nodes
                </h4>
                {schedule.today.length === 0 ? (
                  <p className="text-xs font-bold text-muted-foreground italic p-4 bg-secondary/5 rounded-2xl border border-dashed border-border/50">
                    No deadlines registered for current solar cycle.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {schedule.today.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                        <div className="flex items-center gap-4">
                           <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                           <p className="font-bold text-sm">{task.title}</p>
                        </div>
                        <Badge variant="outline" className="text-[8px]">{task.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Mesh */}
              <div className="space-y-4 pt-4 border-t border-border/20">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Temporal Backlog</h4>
                  <Badge variant="secondary" className="text-[8px]">{schedule.tomorrow.length + schedule.upcoming.length} Pending</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...schedule.tomorrow, ...schedule.upcoming].slice(0, 4).map((task) => (
                    <div key={task.id} className="p-4 bg-secondary/5 rounded-2xl border border-border/30 opacity-70 hover:opacity-100 transition-opacity">
                      <p className="font-bold text-xs line-clamp-1">{task.title}</p>
                      <p className="text-[9px] font-black text-muted-foreground mt-2 uppercase tracking-widest">
                        Due {format(new Date(task.dueDate), 'MMM dd')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Production Nodes */}
          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-0">
              <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                <Layers className="w-6 h-6 text-accent" />
                Active Work-Mesh
              </CardTitle>
              <CardDescription className="font-medium">Production nodes requiring your clinical expertise.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              {loadingProjects ? (
                <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : userProjects.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-border/30 rounded-3xl">
                  <p className="text-sm font-black uppercase tracking-widest text-muted-foreground opacity-60">Identity not assigned to active production nodes.</p>
                </div>
              ) : (
                userProjects.map((project) => (
                  <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
                    <div className="group space-y-3 mb-6 last:mb-0">
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="font-black text-lg group-hover:text-primary transition-colors tracking-tight">{project.title}</p>
                          <div className="flex items-center gap-3 mt-1">
                             <span className="text-[9px] font-bold font-mono text-primary/60 uppercase">{project.displayId}</span>
                             <ProjectHealthIndicator project={project} />
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black tracking-tighter">{project.progress}%</p>
                        </div>
                      </div>
                      <div className="h-2.5 w-full bg-secondary/30 rounded-full overflow-hidden p-0.5">
                        <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Intelligence Side-Mesh */}
        <div className="space-y-8">
          
          {/* Adjudication Queue */}
          {hasPermission(APN_PERMISSIONS.TASKS_REVIEW) && (
            <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20 overflow-hidden">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <ClipboardCheck className="w-6 h-6 text-accent-foreground" />
                  Review Mesh
                </CardTitle>
                <CardDescription className="text-primary-foreground/70 font-medium">Missions awaiting executive stabilization.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                {pendingReviews.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Queue Stabilized</p>
                  </div>
                ) : (
                  pendingReviews.map((task) => (
                    <Link key={task.id} href={`/dashboard/projects/${task.projectId}`}>
                      <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 hover:bg-white/20 transition-all group">
                         <p className="text-xs font-bold leading-tight group-hover:text-accent transition-colors">{task.title}</p>
                         <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mt-2">Node {task.displayId}</p>
                      </div>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {/* Activity Telemetry */}
          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-3">
                <History className="w-5 h-5 text-primary" />
                Identity Log
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               {activity.slice(0, 5).map((log, i) => (
                 <div key={i} className="flex gap-4 group">
                    <div className="w-1.5 h-auto bg-border/30 rounded-full relative">
                       <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                    </div>
                    <div className="pb-6 space-y-1.5">
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">
                         {log.action?.replace(/_/g, ' ')}
                       </p>
                       <p className="text-xs font-bold text-muted-foreground leading-tight">
                         Synchronized on resource: {log.resource}
                       </p>
                       <p className="text-[9px] font-bold text-muted-foreground/60 uppercase">
                         {log.createdAt ? format(log.createdAt.toDate(), 'HH:mm:ss') : 'Just now'}
                       </p>
                    </div>
                 </div>
               ))}
               <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest gap-2">
                 View Full Ledger <ArrowRight className="w-3 h-3" />
               </Button>
            </CardContent>
          </Card>

          {/* Mention & Alert Node */}
          <Card className="border-none glass-card border-accent/20">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-3">
                <AtSign className="w-5 h-5 text-accent" />
                Mentions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               {notifications.filter(n => n.type === 'MENTION').length === 0 ? (
                 <div className="flex items-center gap-4 p-4 bg-secondary/5 rounded-2xl border border-dashed border-border/50">
                    <ShieldCheck className="w-5 h-5 text-muted-foreground opacity-40" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">No pending handshakes.</p>
                 </div>
               ) : (
                 notifications.filter(n => n.type === 'MENTION').map((n, i) => (
                   <div key={i} className="p-4 bg-accent/5 rounded-2xl border border-accent/20">
                      <p className="text-xs font-bold leading-tight">{n.message}</p>
                      <p className="text-[9px] font-black text-accent uppercase mt-2 tracking-widest">Handshake Required</p>
                   </div>
                 ))
               )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
