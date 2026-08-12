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
  RefreshCcw,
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
  Bell
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { synchronizeDeadlineMesh } from '@/app/actions/deadline-kernel';
import { getSyncHighlights, SyncHighlight } from '@/app/actions/sync-brief';
import { format, isToday, isTomorrow, isAfter, isBefore, addDays, startOfDay, endOfDay, differenceInDays } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { Badge } from '@/components/ui/badge';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

/**
 * Sync Intelligence Component
 * Surfaces high-value events occurred since previous session.
 */
function SyncIntelligenceBrief({ userId }: { userId: string }) {
  const [highlights, setHighlights] = useState<SyncHighlight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const result = await getSyncHighlights(userId);
      if (result.success) setHighlights(result.highlights);
      setLoading(false);
    }
    load();
  }, [userId]);

  if (loading || highlights.length === 0) return null;

  return (
    <Card className="border-none glass-card bg-primary/[0.03] border border-primary/20 overflow-hidden animate-fade-in-up">
      <CardContent className="p-8">
        <div className="flex flex-col md:flex-row gap-10 items-start">
          <div className="space-y-4 max-w-xs shrink-0">
             <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Sparkles className="w-8 h-8 text-primary" />
             </div>
             <div>
                <h3 className="text-xl font-black tracking-tight">Sync Intelligence</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">Events since last session</p>
             </div>
             <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                The ecosystem has stabilized several meaningful nodes since your previous identity handshake.
             </p>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
             {highlights.map((h) => (
               <Link key={h.id} href={h.resource === 'projects' ? `/dashboard/projects/${h.resourceId}` : '#'}>
                 <div className="p-5 bg-background/50 rounded-2xl border border-border/50 hover:border-primary/40 hover:bg-background transition-all group">
                    <div className="flex justify-between items-start mb-2">
                       <Badge variant="outline" className="text-[7px] font-black tracking-[0.2em]">{h.action.replace(/_/g, ' ')}</Badge>
                       <span className="text-[8px] font-bold text-muted-foreground uppercase">{format(h.timestamp, 'MMM dd, HH:mm')}</span>
                    </div>
                    <p className="text-sm font-bold text-foreground/90 leading-tight group-hover:text-primary transition-colors">{h.summary}</p>
                 </div>
               </Link>
             ))}
          </div>

          <div className="shrink-0 flex items-center h-full pt-12 md:pt-0">
             <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full border border-border/50 hover:bg-primary/10 hover:text-primary transition-all">
                <ArrowRight className="w-6 h-6" />
             </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * APN Mission Hub (Personnel View)
 */
function PersonnelHub({ 
  user, projects, tasks, timeEntries, notifications, activity 
}: { 
  user: any; projects: any[]; tasks: any[]; timeEntries: any[]; notifications: any[]; activity: any[];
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

  return (
    <div className="space-y-12">
      <SyncIntelligenceBrief userId={user.uid} />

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                <Calendar className="w-6 h-6 text-primary" />
                Mission Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-8">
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
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">{task.priority} • {task.displayId}</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-destructive opacity-40 group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                  <Target className="w-3.5 h-3.5" /> Today's Nodes
                </h4>
                {schedule.today.length === 0 ? (
                  <p className="text-xs font-bold text-muted-foreground italic p-4 bg-secondary/5 rounded-2xl border border-dashed border-border/50">No deadlines for current cycle.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {schedule.today.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                        <div className="flex items-center gap-4"><div className="w-2 h-2 rounded-full bg-primary animate-pulse" /><p className="font-bold text-sm">{task.title}</p></div>
                        <Badge variant="outline" className="text-[8px]">{task.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-8">
          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-black flex items-center gap-3"><History className="w-5 h-5 text-primary" /> Identity Log</CardTitle>
                <Link href="/dashboard/activity" className="text-[9px] font-black uppercase tracking-widest text-primary hover:underline">Full Ledger</Link>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               {activity.slice(0, 5).map((log, i) => (
                 <div key={i} className="flex gap-4 group">
                    <div className="w-1.5 h-auto bg-border/30 rounded-full relative"><div className="absolute top-0 left-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary border-2 border-background" /></div>
                    <div className="pb-6 space-y-1.5">
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">{log.action?.replace(/_/g, ' ')}</p>
                       <p className="text-xs font-bold text-muted-foreground leading-tight">Synchronized: {log.resource}</p>
                       <p className="text-[9px] font-bold text-muted-foreground/60 uppercase">{log.createdAt ? format(log.createdAt.toDate(), 'HH:mm:ss') : 'Just now'}</p>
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

/**
 * APN Executive Command Hub (Owner/Admin View)
 */
function ExecutiveHub({ 
  projects, clients, staff, income, expenses, invoices, security, activity, user
}: { 
  projects: any[]; clients: any[]; staff: any[]; income: any[]; expenses: any[]; invoices: any[]; security: any[]; activity: any[]; user: any;
}) {
  const revenue = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const totalExpenses = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const profit = revenue - totalExpenses;
  const taxes = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.taxAmount || 0), 0);

  const overdueProjects = projects.filter(p => p.targetDate && isBefore(new Date(p.targetDate.toDate()), new Date()) && p.status !== 'COMPLETED');
  const criticalHealth = projects.filter(p => p.health === 'RED').length;

  return (
    <div className="space-y-12">
      <SyncIntelligenceBrief userId={user.uid} />

      {/* Financial Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none glass-card bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
          <CardContent className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-white/10 rounded-xl"><TrendingUp className="w-6 h-6" /></div>
              <Badge variant="outline" className="text-white border-white/20">Q1 Node</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter">${revenue.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mt-2">Gross Revenue</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-destructive/10 rounded-xl"><ArrowDownRight className="w-6 h-6 text-destructive" /></div>
            </div>
            <p className="text-4xl font-black tracking-tighter">${totalExpenses.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Expenditure</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-green-500/10 rounded-xl"><Zap className="w-6 h-6 text-green-500" /></div>
            </div>
            <p className="text-4xl font-black tracking-tighter">${profit.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Profit Node</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-accent/10 rounded-xl"><DollarSign className="w-6 h-6 text-accent" /></div>
            </div>
            <p className="text-4xl font-black tracking-tighter">${taxes.toLocaleString()}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Estimated Tax Mesh</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Production Telemetry */}
          <Card className="border-none glass-card">
            <CardHeader className="p-8"><CardTitle className="text-2xl font-black flex items-center gap-3"><Briefcase className="w-6 h-6 text-primary" /> Production Mesh</CardTitle></CardHeader>
            <CardContent className="p-8 pt-0 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-secondary/10 rounded-3xl space-y-4">
                 <p className="text-[10px] font-black uppercase text-muted-foreground">Active Projects</p>
                 <p className="text-3xl font-black">{projects.filter(p => p.status === 'ACTIVE').length}</p>
              </div>
              <div className="p-6 bg-destructive/5 border border-destructive/10 rounded-3xl space-y-4">
                 <p className="text-[10px] font-black uppercase text-destructive">Overdue Nodes</p>
                 <p className="text-3xl font-black text-destructive">{overdueProjects.length}</p>
              </div>
              <div className="p-6 bg-orange-500/5 border border-orange-500/10 rounded-3xl space-y-4">
                 <p className="text-[10px] font-black uppercase text-orange-500">Critical Health</p>
                 <p className="text-3xl font-black text-orange-500">{criticalHealth}</p>
              </div>
            </CardContent>
          </Card>

          {/* Personnel Workload Mesh */}
          <Card className="border-none glass-card">
            <CardHeader className="p-8"><CardTitle className="text-2xl font-black flex items-center gap-3"><Users className="w-6 h-6 text-primary" /> Personnel Load Mesh</CardTitle></CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               {staff.slice(0, 5).map((member) => (
                 <div key={member.uid} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl">
                    <div className="flex items-center gap-4">
                       <Avatar className="h-10 w-10"><AvatarFallback className="font-bold">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                       <div><p className="font-bold text-sm">{member.name}</p><p className="text-[9px] uppercase font-black text-muted-foreground">{member.designation}</p></div>
                    </div>
                    <div className="text-right">
                       <p className="text-xs font-black uppercase tracking-widest text-primary">5 Active Missions</p>
                       <Progress value={75} className="h-1 w-24 mt-2" />
                    </div>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Security Command - Constricted Query */}
          <Card className="border-none glass-card bg-destructive/5 border-destructive/20 shadow-2xl shadow-destructive/10">
            <CardHeader className="p-8"><CardTitle className="text-xl font-black flex items-center gap-3 text-destructive"><ShieldAlert className="w-6 h-6" /> Security Command</CardTitle></CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               {security.length === 0 ? (
                 <div className="p-4 bg-green-500/10 rounded-2xl text-center"><p className="text-[10px] font-black uppercase text-green-600">Infrastructure Stable</p></div>
               ) : (
                 security.map((ev, i) => (
                   <div key={i} className="p-4 bg-destructive/10 rounded-2xl border border-destructive/20">
                      <p className="text-xs font-bold text-destructive leading-tight">{ev.reason || 'Authentication Anomaly Detected'}</p>
                      <p className="text-[9px] font-black uppercase opacity-60 mt-2">{ev.email}</p>
                   </div>
                 ))
               )}
            </CardContent>
          </Card>

          {/* Live Activity Mesh - Optimized 10-node limit */}
          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-black flex items-center gap-3"><Activity className="w-5 h-5 text-primary" /> Live Operational Mesh</CardTitle>
                <Link href="/dashboard/activity" className="text-[9px] font-black uppercase tracking-widest text-primary hover:underline">Full Ledger</Link>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               {activity.slice(0, 10).map((log, i) => (
                 <div key={i} className="flex gap-4 group">
                    <div className="w-1 h-auto bg-border/30 rounded-full relative"><div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-primary" /></div>
                    <div className="pb-4 space-y-1">
                       <p className="text-[9px] font-black uppercase tracking-widest text-primary/80">{log.action}</p>
                       <p className="text-[10px] font-bold leading-tight line-clamp-1">{log.actorEmail} initialized on {log.resource}</p>
                    </div>
                 </div>
               ))}
               <Link href="/dashboard/activity" className="w-full">
                 <Button variant="ghost" className="w-full text-[9px] font-black uppercase tracking-widest gap-2">Full Audit Ledger <ArrowRight className="w-3" /></Button>
               </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Stable static constraints to prevent listener storms
const STATIC_CONSTRAINTS = [where('isDeleted', '==', false)];

export default function DashboardHub() {
  const { hasPermission, profile } = usePermissions();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const isClient = profile?.roles?.includes('CLIENT');
  const isExecutive = hasPermission(APN_PERMISSIONS.REPORTS_READ) || hasPermission(APN_PERMISSIONS.FINANCE_READ);

  // 1. Data Synchronization Mesh
  const projectConstraints = useMemo(() => {
    const base = [where('isDeleted', '==', false)];
    if (isClient) {
      base.push(where('clientId', '==', user?.uid || ''));
      base.push(where('status', '!=', 'PLANNING'));
    }
    return base;
  }, [isClient, user?.uid]);

  const notificationConstraints = useMemo(() => [
    where('recipientUid', '==', user?.uid || ''), 
    where('status', '==', 'unread')
  ], [user?.uid]);

  const timeEntryConstraints = useMemo(() => [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ], [user?.uid]);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints);
  const { data: allTasks, loading: loadingTasks } = useQueryMesh<any>('tasks', STATIC_CONSTRAINTS);
  const { data: clients } = useQueryMesh<any>('clients', STATIC_CONSTRAINTS);
  const { data: staff } = useQueryMesh<any>('staff_members', STATIC_CONSTRAINTS);
  const { data: notifications } = useQueryMesh<any>('notifications', notificationConstraints, 10);
  const { data: activity } = useQueryMesh<any>('auditLogs', STATIC_CONSTRAINTS, 10);
  const { data: security } = useQueryMesh<any>('securityEvents', STATIC_CONSTRAINTS, 5);
  
  const { data: income } = useQueryMesh<any>('income', STATIC_CONSTRAINTS);
  const { data: expenses } = useQueryMesh<any>('expenses', STATIC_CONSTRAINTS);
  const { data: invoices } = useQueryMesh<any>('invoices', STATIC_CONSTRAINTS);

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', timeEntryConstraints);

  const handleSyncDeadlines = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const result = await synchronizeDeadlineMesh(user.uid);
      if (result.success) toast({ title: "Intelligence Mesh Sync", description: `${result.notificationCount} new alerts propagated.` });
    } finally {
      setIsSyncing(false);
    }
  };

  if (loadingProjects || loadingTasks) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Header Node */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
              {isExecutive ? 'EXECUTIVE COMMAND' : isClient ? 'ENTERPRISE PORTAL' : 'MISSION HUB'}: {user?.displayName || 'Active Agent'}
            </span>
            <span className="px-3 py-1 bg-secondary/10 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full border border-border/50">
              {format(new Date(), 'EEEE, MMMM dd')}
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {isExecutive ? 'Operational Intelligence' : isClient ? 'My Production Hub' : 'Personnel Hub'}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            {isExecutive ? 'Planetary business telemetry and executive oversight mesh.' : isClient ? 'Synchronized access to your active production missions.' : 'Synchronized mission control for your operational throughput.'}
          </p>
        </div>
        {!isClient && (
          <div className="flex gap-4">
            <button onClick={handleSyncDeadlines} disabled={isSyncing} className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl gap-2 group">
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-500" />}
              Sync Mesh
            </button>
          </div>
        )}
      </div>

      {isExecutive ? (
        <ExecutiveHub 
          projects={projects} clients={clients} staff={staff} 
          income={income} expenses={expenses} invoices={invoices}
          security={security} activity={activity} user={user}
        />
      ) : (
        <PersonnelHub 
          user={user} projects={projects} tasks={allTasks} 
          timeEntries={timeEntries} notifications={notifications} activity={activity} 
        />
      )}
    </div>
  );
}
