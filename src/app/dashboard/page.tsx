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

/**
 * APN Business OS - Real-time Intelligence Dashboard
 * Orchestrates live operational telemetry with optimized vertical rhythm.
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
      <CardContent className="p-10">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="space-y-6 max-w-xs shrink-0">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                <Sparkles className="w-9 h-9 text-primary" />
             </div>
             <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight font-headline">Sync Intelligence</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-60">Events since last session</p>
             </div>
             <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                The ecosystem has stabilized several meaningful nodes since your previous identity handshake.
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

/**
 * Personnel Hub: Mission-focused live telemetry
 */
function PersonnelHub({ 
  user, projects, tasks, timeEntries, notifications, activity, staff 
}: { 
  user: any; projects: any[]; tasks: any[]; timeEntries: any[]; notifications: any[]; activity: any[]; staff: any[];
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
    <div className="space-y-16">
      <SyncIntelligenceBrief userId={user.uid} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="p-10 relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20">
                <Timer className="w-7 h-7 text-primary" />
              </div>
              <Badge variant="success" className="gap-2 px-4 py-1.5 font-black">
                <Zap className="w-3.5 h-3.5" /> LIVE
              </Badge>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">{formatSeconds(totalTimeToday)}</p>
            <p className="text-[10px] font-black uppercase text-muted-foreground mt-3 tracking-[0.2em] opacity-60">Tracked Today</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="p-10 relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 rounded-2xl bg-accent/10 border border-accent/20">
                <ClipboardCheck className="w-7 h-7 text-accent" />
              </div>
              <Badge variant="outline" className="px-4 py-1.5 font-black">{schedule.today.length + schedule.overdue.length} FOCUS</Badge>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">{userTasks.length}</p>
            <p className="text-[10px] font-black uppercase text-muted-foreground mt-3 tracking-[0.2em] opacity-60">Active Tasks</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="p-10 relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20">
                <Bell className="w-7 h-7 text-orange-500" />
              </div>
              <Badge variant="destructive" className="px-4 py-1.5 font-black animate-pulse">{notifications.length} NEW</Badge>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">{notifications.length}</p>
            <p className="text-[10px] font-black uppercase text-muted-foreground mt-3 tracking-[0.2em] opacity-60">Unread Alerts</p>
          </CardContent>
        </Card>

        <Card className="border-none glass-card hover:scale-[1.03] transition-all duration-500 overflow-hidden relative group">
          <CardContent className="p-10 relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20">
                <Briefcase className="w-7 h-7 text-purple-500" />
              </div>
              <Badge variant="secondary" className="px-4 py-1.5 font-black">{userProjects.length} NODES</Badge>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">{userProjects.length}</p>
            <p className="text-[10px] font-black uppercase text-muted-foreground mt-3 tracking-[0.2em] opacity-60">My Projects</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <Card className="border-none glass-card overflow-hidden h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-4 font-headline">
                <Calendar className="w-7 h-7 text-primary" />
                Mission Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
              {(schedule.urgent.length > 0 || schedule.overdue.length > 0) && (
                <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-destructive flex items-center gap-3">
                    <TriangleAlert className="w-4 h-4 text-destructive animate-pulse" /> Critical Adjacency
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
                  <Target className="w-4 h-4 text-primary" /> Today's Nodes
                </h4>
                {schedule.today.length === 0 ? (
                  <p className="text-sm font-bold text-muted-foreground italic p-10 bg-secondary/5 rounded-[2.5rem] border border-dashed border-border/40 text-center uppercase tracking-widest opacity-60">No deadlines for current cycle.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {schedule.today.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-primary/20 transition-all shadow-sm">
                        <div className="flex items-center gap-5"><div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" /><p className="font-bold text-sm">{task.title}</p></div>
                        <Badge variant="outline" className="text-[9px] font-black uppercase">{task.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-10">
          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black flex items-center gap-3 font-headline"><History className="w-6 h-6 text-primary" /> Identity Log</CardTitle>
                <Link href="/dashboard/activity" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline underline-offset-4 decoration-primary/30">Full Ledger</Link>
              </div>
            </CardHeader>
            <CardContent className="p-10 space-y-8">
               {activity.slice(0, 5).map((log, i) => (
                 <div key={i} className="flex gap-6 group">
                    <div className="w-2 h-auto bg-border/20 rounded-full relative"><div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-lg" /></div>
                    <div className="pb-8 space-y-2">
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/90">{log.action?.replace(/_/g, ' ')}</p>
                       <p className="text-sm font-bold text-foreground/80 leading-tight">Registry Node: {log.resource}</p>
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

/**
 * APN Executive Hub: Business telemetry with optimized spacing
 */
function ExecutiveHub({ 
  projects, clients, staff, income, expenses, invoices, security, activity, user
}: { 
  projects: any[]; clients: any[]; staff: any[]; income: any[]; expenses: any[]; invoices: any[]; security: any[]; activity: any[]; user: any;
}) {
  const revenue = income.filter(i => i.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const totalExpenses = expenses.filter(e => e.status === 'APPROVED').reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
  const profit = revenue - totalExpenses;

  const overdueProjects = projects.filter(p => p.targetDate && isBefore(new Date(p.targetDate.toDate()), new Date()) && p.status !== 'COMPLETED');

  return (
    <div className="space-y-16">
      <SyncIntelligenceBrief userId={user.uid} />

      {/* Financial Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <Card className="border-none glass-card bg-primary text-primary-foreground shadow-3xl shadow-primary/25 border-none">
          <CardContent className="p-10">
            <div className="flex justify-between items-start mb-10">
              <div className="p-5 bg-white/10 rounded-2xl shadow-inner border border-white/5"><TrendingUp className="w-8 h-8" /></div>
              <Badge variant="outline" className="text-white border-white/30 font-black text-[9px] px-4 py-1">LIVE TELEMETRY</Badge>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">${revenue.toLocaleString()}</p>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] opacity-60 mt-4">Gross Revenue</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-10">
            <div className="flex justify-between items-start mb-10">
              <div className="p-5 bg-destructive/10 rounded-2xl border border-destructive/20"><ArrowDownRight className="w-8 h-8 text-destructive" /></div>
            </div>
            <p className="text-5xl font-black tracking-tighter text-destructive leading-none">${totalExpenses.toLocaleString()}</p>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-4">Total Expenditure</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-10">
            <div className="flex justify-between items-start mb-10">
              <div className="p-5 bg-green-500/10 rounded-2xl border border-green-500/20"><Zap className="w-8 h-8 text-green-500" /></div>
            </div>
            <p className="text-5xl font-black tracking-tighter text-green-600 leading-none">${profit.toLocaleString()}</p>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-4">Net Stabilization</p>
          </CardContent>
        </Card>
        <Card className="border-none glass-card">
          <CardContent className="p-10">
            <div className="flex justify-between items-start mb-10">
              <div className="p-5 bg-accent/10 rounded-2xl border border-accent/20"><DollarSign className="w-8 h-8 text-accent" /></div>
            </div>
            <p className="text-5xl font-black tracking-tighter leading-none">{projects.filter(p => p.status === 'ACTIVE').length}</p>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-4">Active Projects</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
               <CardTitle className="text-2xl font-black flex items-center gap-4 font-headline"><Briefcase className="w-7 h-7 text-primary" /> Production Mesh</CardTitle>
            </CardHeader>
            <CardContent className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 bg-secondary/10 rounded-[2.5rem] space-y-6 border border-border/50">
                 <p className="text-[11px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Active Projects</p>
                 <p className="text-4xl font-black tracking-tighter">{projects.filter(p => p.status === 'ACTIVE').length}</p>
              </div>
              <div className="p-8 bg-destructive/5 border border-destructive/10 rounded-[2.5rem] space-y-6">
                 <p className="text-[11px] font-black uppercase text-destructive tracking-widest">Overdue Nodes</p>
                 <p className="text-4xl font-black text-destructive tracking-tighter">{overdueProjects.length}</p>
              </div>
              <div className="p-8 bg-orange-500/5 border border-orange-500/10 rounded-[2.5rem] space-y-6">
                 <p className="text-[11px] font-black uppercase text-orange-500 tracking-widest">Personnel Nodes</p>
                 <p className="text-4xl font-black text-orange-500 tracking-tighter">{staff.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none glass-card">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-2xl font-black flex items-center gap-4 font-headline"><Users className="w-7 h-7 text-primary" /> Personnel Registry</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-4">
               {staff.slice(0, 5).map((member) => (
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
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-3 h-7">Live Node</Badge>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-10">
          <Card className="border-none glass-card bg-destructive/5 border-destructive/20 shadow-4xl shadow-destructive/10">
            <CardHeader className="p-10 pb-6 border-b border-destructive/10">
               <CardTitle className="text-xl font-black flex items-center gap-4 text-destructive font-headline"><ShieldAlert className="w-7 h-7" /> Security Feed</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
               {security.length === 0 ? (
                 <div className="p-10 bg-green-500/10 rounded-[2rem] border border-green-500/20 text-center space-y-3">
                    <ShieldCheck className="w-10 h-10 text-green-500 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest text-green-700">Infrastructure Stable</p>
                 </div>
               ) : (
                 security.map((ev, i) => (
                   <div key={i} className="p-5 bg-destructive/10 rounded-2xl border border-destructive/20 flex gap-4 items-start">
                      <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-destructive leading-tight">{ev.reason || 'Anomaly Detected'}</p>
                        <p className="text-[9px] font-black uppercase opacity-60 tracking-widest">{ev.email}</p>
                      </div>
                   </div>
                 ))
               )}
            </CardContent>
          </Card>

          <Card className="border-none glass-card h-full">
            <CardHeader className="p-10 pb-6 border-b border-border/10">
              <CardTitle className="text-xl font-black flex items-center gap-4 font-headline"><Activity className="w-7 h-7 text-primary" /> Registry Feed</CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
               {activity.slice(0, 8).map((log, i) => (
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

const STATIC_CONSTRAINTS = [where('isDeleted', '==', false)];

export default function DashboardHub() {
  const { hasPermission, profile } = usePermissions();
  const { user } = useUser();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const isClient = profile?.roles?.includes('CLIENT');
  const isExecutive = hasPermission(APN_PERMISSIONS.REPORTS_READ) || hasPermission(APN_PERMISSIONS.FINANCE_READ);
  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  // 1. Unified Data Synchronization Mesh
  const projectConstraints = useMemo(() => {
    const base = [where('isDeleted', '==', false)];
    if (isClient) {
      base.push(where('clientId', '==', user?.uid || ''));
      base.push(where('status', '!=', 'PLANNING'));
    }
    return base;
  }, [isClient, user?.uid]);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints);
  const { data: allTasks } = useQueryMesh<any>('tasks', STATIC_CONSTRAINTS);
  const { data: clients } = useQueryMesh<any>('clients', STATIC_CONSTRAINTS);
  const { data: staff } = useQueryMesh<any>('staff_members', STATIC_CONSTRAINTS, 50, isStaffMember);
  const { data: notifications } = useQueryMesh<any>('notifications', [where('recipientUid', '==', user?.uid || ''), where('status', '==', 'unread')], 10);
  const { data: activity } = useQueryMesh<any>('auditLogs', STATIC_CONSTRAINTS, 10);
  const { data: security } = useQueryMesh<any>('securityEvents', STATIC_CONSTRAINTS, 5);
  
  const { data: income } = useQueryMesh<any>('income', STATIC_CONSTRAINTS, 50, isExecutive);
  const { data: expenses } = useQueryMesh<any>('expenses', STATIC_CONSTRAINTS, 50, isExecutive);
  const { data: invoices } = useQueryMesh<any>('invoices', STATIC_CONSTRAINTS);

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ]);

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

  if (loadingProjects) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
  }

  return (
    <div className="space-y-12 md:space-y-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.3em] rounded-full border border-primary/20 shadow-inner">
              {isExecutive ? 'EXECUTIVE COMMAND' : isClient ? 'ENTERPRISE PORTAL' : 'MISSION HUB'}: {user?.displayName || 'Active Agent'}
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
            {isExecutive ? 'Operational Intelligence' : isClient ? 'My Production Hub' : 'Personnel Hub'}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-2xl leading-relaxed opacity-80">
            Real-time synchronization with global registry telemetry. Orchestrating mission-critical production nodes.
          </p>
        </div>
        {!isClient && (
          <div className="flex gap-4">
            <button onClick={handleSyncDeadlines} disabled={isSyncing} className="inline-flex items-center px-8 py-4 border-2 border-border/50 glass-card hover:bg-secondary/80 hover:border-primary/40 transition-all text-xs font-black uppercase tracking-widest rounded-[1.5rem] gap-3 shadow-xl group">
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4 text-primary group-hover:rotate-180 transition-transform duration-700" />}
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
          staff={staff}
        />
      )}
    </div>
  );
}
