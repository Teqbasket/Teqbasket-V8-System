'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Plus,
  Briefcase,
  AlertCircle,
  ShieldCheck,
  Zap,
  Target,
  Clock,
  Calendar,
  RefreshCcw as SyncIcon,
  Loader2,
  ChevronRight,
  Timer,
  MessageSquare,
  ClipboardCheck,
  History,
  TriangleAlert,
  DollarSign,
  ArrowDownRight,
  ShieldAlert,
  Activity,
  ArrowRight,
  Sparkles,
  Bell,
  ArrowUpRight
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { where, orderBy, limit } from 'firebase/firestore';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { synchronizeDeadlineMesh } from '@/app/actions/deadline-kernel';
import { getSyncHighlights, SyncHighlight } from '@/app/actions/sync-brief';
import { format, isToday, isTomorrow, isAfter, isBefore, addDays, startOfDay, endOfDay } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { Badge } from '@/components/ui/badge';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * APN Business OS - Real-time Intelligence Dashboard
 * Orchestrates live operational telemetry with optimized fetch strategy.
 */

function SyncIntelligenceBrief({ userId }: { userId: string }) {
  const [highlights, setHighlights] = useState<SyncHighlight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!userId) return;
      const result = await getSyncHighlights(userId);
      if (result.success) setHighlights(result.highlights);
      setLoading(false);
    }
    load();
  }, [userId]);

  if (loading) {
    return <Skeleton className="h-48 w-full rounded-[3rem]" />;
  }

  if (highlights.length === 0) return null;

  return (
    <Card className="border-none glass-card bg-primary/[0.03] border border-primary/20 overflow-hidden animate-fade-in-up">
      <CardContent className="p-10">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="space-y-6 max-w-xs shrink-0">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                <Sparkles className="w-9 h-9 text-primary" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight font-headline">Recent Updates</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-60">Since your last visit</p>
             </div>
             <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                Here are the key updates across your projects and client accounts since you last logged in.
             </p>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
             {highlights.map((h) => (
               <Link key={h.id} href={h.resource === 'projects' ? `/dashboard/projects/${h.resourceId}` : '#'}>
                 <div className="p-6 bg-background/50 rounded-3xl border border-border/50 hover:border-primary/40 hover:bg-background transition-all group h-full flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                       <Badge variant="outline" className="text-[8px] font-black tracking-[0.25em]">{h.action.replace(/_/g, ' ')}</Badge>
                       <span className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">{format(h.timestamp, 'MMM dd, HH:mm')}</span>
                    </div>
                    <p className="text-sm font-bold text-foreground/90 leading-snug group-hover:text-primary transition-colors">{h.summary}</p>
                 </div>
               </Link>
             ))}
          </div>

          <div className="shrink-0 flex items-center h-full pt-12 md:pt-0 self-center">
             <Button variant="ghost" size="icon" className="h-14 w-14 rounded-full border border-border/50 hover:bg-primary/10 hover:text-primary transition-all">
                <ArrowRight className="w-7 h-7" />
             </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PersonnelHub({ 
  user, projects, tasks, timeEntries, notifications, activity = [], staff, loading 
}: { 
  user: any; projects: any[]; tasks: any[]; timeEntries: any[]; notifications: any[]; activity: any[]; staff: any[]; loading: boolean;
}) {
  const userTasks = tasks.filter(t => t.assignees?.includes(user?.uid));
  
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

  const userProjects = projects.filter(p => p.team?.includes(user?.uid) && !['COMPLETED', 'PUBLISHED', 'ARCHIVED'].includes(p.status));
  const totalTimeToday = timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);

  const formatSeconds = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  if (!user) return null;

  return (
    <div className="space-y-16">
      <SyncIntelligenceBrief userId={user.uid} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Time Logged Today', value: formatSeconds(totalTimeToday), icon: Timer, badge: 'LIVE', color: 'primary', iconColor: 'text-primary' },
          { label: 'Active Tasks', value: userTasks.length.toString(), icon: ClipboardCheck, badge: `${schedule.today.length + schedule.overdue.length} TASKS`, color: 'accent', iconColor: 'text-accent' },
          { label: 'New Alerts', value: notifications.length.toString(), icon: Bell, badge: `${notifications.length} NEW`, color: 'orange', iconColor: 'text-orange-500' },
          { label: 'My Projects', value: userProjects.length.toString(), icon: Briefcase, badge: `${userProjects.length} ACTIVE`, color: 'purple', iconColor: 'text-purple-500' },
        ].map((stat, i) => (
          <Card key={i} className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
            <CardContent className="p-10 relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div className={cn("p-4 rounded-2xl border", `bg-${stat.color}-500/10 border-${stat.color}-500/20`)}>
                  <stat.icon className={cn("w-7 h-7", stat.iconColor)} />
                </div>
                <Badge variant={stat.color === 'orange' ? 'destructive' : 'default'} className="px-4 py-1.5 font-black">{stat.badge}</Badge>
              </div>
              {loading ? <Skeleton className="h-10 w-24" /> : <p className="text-5xl font-black tracking-tighter leading-none">{stat.value}</p>}
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-3 tracking-[0.2em] opacity-60">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <Card className="border-none glass-card overflow-hidden h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-4 font-headline">
                <Calendar className="w-7 h-7 text-primary" />
                My Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-20 w-full rounded-2xl" />
                  <Skeleton className="h-20 w-full rounded-2xl" />
                  <Skeleton className="h-20 w-full rounded-2xl" />
                </div>
              ) : (
                <>
                  {(schedule.urgent.length > 0 || schedule.overdue.length > 0) && (
                    <div className="space-y-6">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-destructive flex items-center gap-3">
                        <TriangleAlert className="w-4 h-4 text-destructive animate-pulse" /> High Priority
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        {[...schedule.urgent, ...schedule.overdue].slice(0, 3).map((task) => (
                          <Link key={task.id} href={`/dashboard/projects/${task.projectId}`}>
                            <div className="flex items-center justify-between p-6 bg-destructive/5 rounded-[2rem] border border-destructive/20 hover:bg-destructive/10 transition-all group shadow-sm">
                              <div className="flex items-center gap-6">
                                <div className="w-12 h-12 rounded-[1.2rem] bg-destructive/10 flex items-center justify-center border border-destructive/20">
                                  <AlertCircle className="w-6 h-6 text-destructive" />
                                </div>
                                <div className="space-y-1">
                                  <p className="font-black text-sm">{task.title}</p>
                                  <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">{task.priority} • {task.displayId}</p>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-destructive opacity-40 group-hover:translate-x-1.5 transition-all" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                      <Target className="w-4 h-4 text-primary" /> Today's Focus
                    </h4>
                    {schedule.today.length === 0 ? (
                      <p className="text-sm font-bold text-muted-foreground italic p-10 bg-secondary/5 rounded-[2.5rem] border border-dashed border-border/40 text-center uppercase tracking-widest opacity-60">No deadlines for today.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {schedule.today.map((task) => (
                          <div key={task.id} className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all shadow-sm">
                            <div className="flex items-center gap-5"><div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" /><p className="font-bold text-sm">{task.title}</p></div>
                            <Badge variant="outline" className="text-[8px] font-black uppercase">{task.status}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-10">
          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black flex items-center gap-3 font-headline"><History className="w-6 h-6 text-primary" /> Activity Feed</CardTitle>
                <Link href="/dashboard/activity" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline underline-offset-4 decoration-primary/30">View All</Link>
              </div>
            </CardHeader>
            <CardContent className="p-10 space-y-8">
               {loading ? (
                 <div className="space-y-6">
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                 </div>
               ) : activity.length === 0 ? (
                 <div className="py-12 text-center space-y-4 opacity-40">
                   <History className="w-10 h-10 mx-auto" />
                   <p className="text-xs font-black uppercase tracking-widest">No Recent Activity</p>
                 </div>
               ) : activity.slice(0, 5).map((log, i) => (
                 <div key={i} className="flex gap-6 group">
                    <div className="w-2 h-auto bg-border/20 rounded-full relative"><div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-lg" /></div>
                    <div className="pb-8 space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/90">{log.action?.replace(/_/g, ' ')}</p>
                       <p className="text-sm font-bold text-foreground/80 leading-tight">Updated: {log.resource}</p>
                       <p className="text-[9px] font-black text-muted-foreground/60 uppercase tracking-widest">{log.createdAt ? format(log.createdAt.toDate(), 'HH:mm:ss') : 'LIVE'}</p>
                    </div>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ExecutiveHub({ 
  projects, clients, staff, income, expenses, invoices, security, activity, user, loading
}: { 
  projects: any[]; clients: any[]; staff: any[]; income: any[]; expenses: any[]; invoices: any[]; security: any[]; activity: any[]; user: any; loading: boolean;
}) {
  const revenue = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const totalExpenses = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const profit = revenue - totalExpenses;

  const overdueProjects = projects.filter(p => p.targetDate && isBefore(new Date(p.targetDate.toDate()), new Date()) && p.status !== 'COMPLETED');

  if (!user) return null;

  return (
    <div className="space-y-16">
      <SyncIntelligenceBrief userId={user.uid} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Revenue', value: `$${revenue.toLocaleString()}`, icon: TrendingUp, color: 'primary', iconColor: 'text-white' },
          { label: 'Total Expenses', value: `$${totalExpenses.toLocaleString()}`, icon: ArrowDownRight, color: 'destructive', iconColor: 'text-destructive' },
          { label: 'Net Profit', value: `$${profit.toLocaleString()}`, icon: Zap, color: 'green', iconColor: 'text-green-500' },
          { label: 'Active Projects', value: projects.filter(p => p.status === 'ACTIVE').length.toString(), icon: DollarSign, color: 'accent', iconColor: 'text-accent' },
        ].map((stat, i) => (
          <Card key={i} className={cn("border-none glass-card", stat.color === 'primary' ? "bg-primary text-primary-foreground shadow-3xl shadow-primary/25" : "")}>
            <CardContent className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div className={cn("p-5 rounded-2xl border", stat.color === 'primary' ? "bg-white/10 border-white/5" : `bg-${stat.color}-500/10 border-${stat.color}-500/20`)}>
                  <stat.icon className={cn("w-8 h-8", stat.color === 'primary' ? 'text-white' : stat.iconColor)} />
                </div>
                {stat.color === 'primary' && <Badge variant="outline" className="text-white border-white/30 font-black text-[9px] px-4 py-1">LIVE DATA</Badge>}
              </div>
              {loading ? <Skeleton className={cn("h-10 w-24", stat.color === 'primary' ? "bg-white/20" : "")} /> : <p className="text-5xl font-black tracking-tighter leading-none">{stat.value}</p>}
              <p className={cn("text-11px] font-black uppercase tracking-[0.3em] mt-4", stat.color === 'primary' ? "opacity-60" : "text-muted-foreground")}>{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
               <CardTitle className="text-2xl font-black flex items-center gap-4 font-headline"><Briefcase className="w-7 h-7 text-primary" /> Active Projects</CardTitle>
            </CardHeader>
            <CardContent className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { label: 'Projects in Progress', value: projects.filter(p => p.status === 'ACTIVE').length.toString(), color: 'secondary' },
                { label: 'Delayed Projects', value: overdueProjects.length.toString(), color: 'destructive' },
                { label: 'Team Size', value: staff.length.toString(), color: 'orange' },
              ].map((m, i) => (
                <div key={i} className={cn("p-8 rounded-[2.5rem] space-y-6 border", m.color === 'secondary' ? "bg-secondary/10 border-border/50" : `bg-${m.color}-500/5 border-${m.color}-500/10`)}>
                   <p className={cn("text-[11px] font-black uppercase tracking-widest opacity-60", m.color !== 'secondary' ? `text-${m.color}-500` : "text-muted-foreground")}>{m.label}</p>
                   {loading ? <Skeleton className="h-10 w-16" /> : <p className={cn("text-4xl font-black tracking-tighter", m.color !== 'secondary' ? `text-${m.color}-500` : "")}>{m.value}</p>}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none glass-card">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black flex items-center gap-4 font-headline"><Users className="w-7 h-7 text-primary" /> Team Members</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-4">
               {loading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-20 w-full rounded-3xl" />
                    <Skeleton className="h-20 w-full rounded-3xl" />
                 </div>
               ) : staff.slice(0, 5).map((member) => (
                 <div key={member.uid} className="flex items-center justify-between p-5 bg-secondary/5 rounded-3xl border border-transparent hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-6">
                       <Avatar className="h-12 w-12 border-2 border-primary/10 group-hover:scale-110 transition-transform">
                          <AvatarFallback className="font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                       </Avatar>
                       <div className="space-y-0.5">
                          <p className="font-black text-sm group-hover:text-primary transition-colors">{member.name}</p>
                          <p className="text-[9px] uppercase font-black text-muted-foreground tracking-widest opacity-60">{member.designation}</p>
                       </div>
                    </div>
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-3 h-7">Active</Badge>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-10">
          <Card className="border-none glass-card bg-destructive/5 border-destructive/20 shadow-4xl shadow-destructive/10">
            <CardHeader className="p-10 pb-6 border-b border-destructive/10">
               <CardTitle className="text-xl font-black flex items-center gap-4 text-destructive font-headline"><ShieldAlert className="w-7 h-7" /> Security Alerts</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
               {loading ? <Skeleton className="h-32 w-full rounded-[2rem]" /> : security.length === 0 ? (
                 <div className="p-10 bg-green-500/10 rounded-[2rem] border border-green-500/20 text-center space-y-3">
                    <ShieldCheck className="w-10 h-10 text-green-500 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest text-green-700">System Secure</p>
                 </div>
               ) : (
                 security.map((ev, i) => (
                   <div key={i} className="p-5 bg-destructive/10 rounded-2xl border border-destructive/20 flex gap-4 items-start">
                      <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-destructive leading-tight">{ev.reason || 'Security Event'}</p>
                        <p className="text-[9px] font-black uppercase opacity-60 tracking-widest">{ev.email}</p>
                      </div>
                   </div>
                 ))
               )}
            </CardContent>
          </Card>

          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-xl font-black flex items-center gap-4 font-headline"><Activity className="w-7 h-7 text-primary" /> System Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
               {loading ? <Skeleton className="h-64 w-full rounded-2xl" /> : activity.length === 0 ? (
                 <div className="py-12 text-center space-y-4 opacity-40">
                   <History className="w-10 h-10 mx-auto" />
                   <p className="text-xs font-black uppercase tracking-widest">No Recent Activity</p>
                 </div>
               ) : activity.slice(0, 8).map((log, i) => (
                 <div key={i} className="flex gap-6 group">
                    <div className="w-1.5 h-auto bg-border/20 rounded-full relative"><div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary shadow-xl" /></div>
                    <div className="pb-6 space-y-1">
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80 truncate max-w-[180px]">{log.action}</p>
                       <p className="text-sm font-bold leading-tight line-clamp-1 opacity-80">{log.actorEmail} on {log.resource}</p>
                    </div>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ClientPortalHub({ projects, notifications, user, loading }: { projects: any[]; notifications: any[]; user: any; loading: boolean }) {
  if (!user) return null;

  return (
    <div className="space-y-16">
      <SyncIntelligenceBrief userId={user.uid} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="border-none glass-card p-10 bg-primary text-primary-foreground shadow-3xl shadow-primary/25">
          <Briefcase className="w-8 h-8 mb-6 opacity-80" />
          <p className="text-5xl font-black tracking-tighter leading-none">{projects.length}</p>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-4 opacity-60">Active Missions</p>
        </Card>
        <Card className="border-none glass-card p-10">
          <Bell className="w-8 h-8 mb-6 text-primary" />
          <p className="text-5xl font-black tracking-tighter leading-none">{notifications.length}</p>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-4 text-muted-foreground">New Notifications</p>
        </Card>
        <Card className="border-none glass-card p-10">
          <ShieldCheck className="w-8 h-8 mb-6 text-green-500" />
          <p className="text-5xl font-black tracking-tighter leading-none">Verified</p>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-4 text-muted-foreground">Registry Status</p>
        </Card>
      </div>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
           <h2 className="text-3xl font-black tracking-tight font-headline uppercase">My Active Missions</h2>
           <Link href="/dashboard/projects" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline underline-offset-4">View All Production</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="h-64 w-full rounded-[3rem]" />
            <Skeleton className="h-64 w-full rounded-[3rem]" />
          </div>
        ) : projects.length === 0 ? (
          <EmptyState icon={Briefcase} title="No Active Missions" description="Your project nodes are currently in the planning phase or pending synchronization." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((p) => (
              <Card key={p.id} className="border-none glass-card hover:scale-[1.01] transition-all duration-500 group overflow-hidden">
                <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{p.displayId}</p>
                    <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{p.title}</CardTitle>
                  </div>
                  <StatusIndicator status={p.status} label={p.status} />
                </CardHeader>
                <CardContent className="p-10 pt-0 space-y-8">
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black uppercase text-muted-foreground">Overall Progress</span>
                      <span className="text-xl font-black">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} className="h-2" />
                  </div>
                  <div className="pt-6 border-t border-border/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Clock className="w-4 h-4 text-primary opacity-60" />
                       <span className="text-[10px] font-bold text-muted-foreground uppercase">Target: {p.targetDate ? format(p.targetDate.toDate(), 'MMM dd, yyyy') : 'TBD'}</span>
                    </div>
                    <Link href={`/dashboard/projects/${p.id}`}>
                       <Button variant="ghost" className="gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white rounded-xl h-10">
                          Production Hub <ArrowUpRight className="w-4 h-4" />
                       </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardHub() {
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const { user, loading: userLoading } = useUser();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const isClient = profile?.roles?.includes('CLIENT');
  const isExecutive = permissionsLoaded && (hasPermission(APN_PERMISSIONS.REPORTS_READ) || hasPermission(APN_PERMISSIONS.FINANCE_READ));
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- OPTIMIZED SYNC MESH ---
  // We use Real-time (useQueryMesh) ONLY for data requiring immediate visual feedback.
  // Static stats and history use One-time Fetch (useFetchMesh).

  const projectConstraints = useMemo(() => {
    if (!user) return [where('isDeleted', '==', false)];
    const base = [where('isDeleted', '==', false)];
    if (isClient) {
      base.push(where('clientId', '==', user.uid));
      base.push(where('status', '!=', 'PLANNING'));
      base.push(orderBy('status', 'asc'));
      base.push(orderBy('createdAt', 'desc'));
    }
    return base;
  }, [isClient, user?.uid]);

  // Reactive Nodes (Real-time)
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints, 50, permissionsLoaded);
  const { data: allTasks, loading: loadingTasks } = useQueryMesh<any>('tasks', [], 50, permissionsLoaded);
  const { data: notifications, loading: loadingNotifs } = useQueryMesh<any>('notifications', [where('recipientUid', '==', user?.uid || ''), where('status', '==', 'unread')], 10, permissionsLoaded);
  const { data: timeEntries, loading: loadingTime } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ], 10, permissionsLoaded);

  // Static Nodes (One-time Fetch)
  const { data: clients } = useFetchMesh<any>('clients', [], 50, permissionsLoaded);
  const { data: staff } = useFetchMesh<any>('staff_members', [], 50, isStaffMember);
  const { data: activity } = useFetchMesh<any>('auditLogs', [], 10, permissionsLoaded && isStaffMember);
  const { data: security } = useFetchMesh<any>('securityEvents', [], 5, permissionsLoaded && isExecutive);
  const { data: income } = useFetchMesh<any>('income', [], 50, isExecutive);
  const { data: expenses } = useFetchMesh<any>('expenses', [], 50, isExecutive);

  const handleSyncDeadlines = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await synchronizeDeadlineMesh(user.uid);
      if (result.success) toast({ title: "System Sync", description: `${result.notificationCount} new updates found.` });
    } finally {
      setIsSyncing(false);
    }
  };

  const isLoading = userLoading || !permissionsLoaded || loadingProjects || loadingTasks || loadingNotifs || loadingTime;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Synchronizing Dashboard Mesh...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-12 md:space-y-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] rounded-full border border-primary/20 shadow-inner">
              {isExecutive ? 'EXECUTIVE VIEW' : isClient ? 'CLIENT PORTAL' : 'STAFF DASHBOARD'}: {user?.displayName || 'User'}
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
            {isExecutive ? 'Performance Analytics' : isClient ? 'My Projects' : 'Dashboard'}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-2xl leading-relaxed opacity-80">
            Real-time updates from across the platform. Manage your projects and view your latest activity.
          </p>
        </div>
        {!isClient && (
          <div className="flex gap-4">
            <button onClick={handleSyncDeadlines} disabled={isSyncing} className="inline-flex items-center px-8 py-4 border-2 border-border/50 glass-card hover:bg-secondary/80 hover:border-primary/40 transition-all text-xs font-black uppercase tracking-widest rounded-[1.5rem] gap-3 shadow-xl group">
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <SyncIcon className="w-4 h-4" />}
              Sync Data
            </button>
          </div>
        )}
      </div>

      {isExecutive ? (
        <ExecutiveHub 
          projects={projects} clients={clients} staff={staff} 
          income={income} expenses={expenses} invoices={[]}
          security={security} activity={activity} user={user}
          loading={isLoading}
        />
      ) : isClient ? (
        <ClientPortalHub
          projects={projects}
          notifications={notifications}
          user={user}
          loading={isLoading}
        />
      ) : (
        <PersonnelHub 
          user={user} projects={projects} tasks={allTasks} 
          timeEntries={timeEntries} notifications={notifications} activity={activity}
          staff={staff}
          loading={isLoading}
        />
      )}
    </div>
  );
}
