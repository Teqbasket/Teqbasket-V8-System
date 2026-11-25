'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  ArrowLeft, 
  User, 
  Briefcase, 
  Clock, 
  Calendar, 
  Timer, 
  CheckCircle2, 
  FileText, 
  Zap, 
  History, 
  Loader2,
  ShieldCheck,
  Building2,
  Mail,
  ShieldAlert,
  ChevronRight,
  Activity,
  HeartPulse,
  Award,
  Wallet,
  ArrowUpRight,
  XCircle,
  FileEdit,
  Lock,
  Phone,
  Target,
  Contact,
  Printer,
  Sparkles,
  Info,
  Medal,
  Crown,
  Gavel,
  UserCheck,
  AlertCircle,
  RotateCcw
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { useUser } from '@/hooks/use-user';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  format, 
  isSameDay, 
  startOfDay, 
  subDays, 
  eachDayOfInterval, 
  isWeekend, 
  isAfter, 
  isBefore,
  startOfWeek,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  endOfDay,
  endOfQuarter,
  endOfWeek,
  endOfMonth,
  endOfYear
} from 'date-fns';
import { adjudicateLeaveRequest } from '@/app/actions/leave-management';
import { calculatePerformanceScore, synthesizeUserMetrics, calculateRankings, calculateHistoricalTrend } from '@/lib/performance-scoring';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { TeamIdCard } from '@/components/team/team-id-card';
import type { HREmployeeProfile } from '@/types/domain';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { usePresence } from '@/hooks/use-presence';

type Period = 'all' | 'today' | 'week' | 'month' | 'quarter' | 'year';

/**
 * APN Personnel HR Hub - STABILIZED v13.0
 * 
 * Clinical 360-degree identity viewport.
 * Recalibrated to separate employment standing from real-time neural presence.
 */
export default function EmployeeHRDetail() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [period, setPeriod] = useState<Period>('month');
  const [isAdjudicateOpen, setIsAdjudicateOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);

  // --- NEURAL PRESENCE MESH ---
  const { isOnline } = usePresence(id);

  // --- TEMPORAL RESOLUTION KERNEL ---
  const resolveDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const { data: hrProfile, loading: profileLoading, error: profileError } = useDocMesh<HREmployeeProfile>('hr_employees', id);
  const { data: staffMember, loading: staffMemberLoading } = useDocMesh<any>('staff_members', id);
  const { data: allStaff, loading: loadingStaff } = useQueryMesh<any>('hr_employees');
  const { data: allTasks, loading: loadingTasks } = useQueryMesh<any>('tasks');
  const { data: allProjects, loading: loadingProjects } = useQueryMesh<any>('projects');
  const { data: allTimeEntries, loading: loadingAllTime } = useQueryMesh<any>('timeEntries');
  const { data: userLeaves, loading: loadingLeaves } = useQueryMesh<any>('leave_requests', [where('employeeId', '==', id)]);
  const { data: userTimeEntries, loading: loadingUserTime } = useQueryMesh<any>('timeEntries', [where('userId', '==', id)]);

  const canSeeCompensation = hasPermission(APN_PERMISSIONS.FINANCE_READ);

  const interval = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'today': return { start: startOfDay(now), end: endOfDay(now) };
      case 'week': return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month': return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'quarter': return { start: startOfQuarter(now), end: endOfQuarter(now) };
      case 'year': return { start: startOfYear(now), end: endOfYear(now) };
      default: return undefined;
    }
  }, [period]);

  const performanceMesh = useMemo(() => {
    if (!hrProfile || allStaff.length === 0 || loadingStaff || loadingTasks) return null;

    try {
      const metrics = synthesizeUserMetrics(id, allTasks, allProjects, allTimeEntries, interval);
      const synthesis = calculatePerformanceScore(metrics);

      const allRanks = calculateRankings(allStaff, allTasks, allProjects, allTimeEntries, interval);
      const userRank = allRanks.find(r => r.uid === id) || { overallRank: 0, departmentRank: 0 };

      const trend = calculateHistoricalTrend(id, allTasks, allProjects, allTimeEntries, 6);

      return {
        metrics,
        scoring: synthesis,
        ranks: userRank,
        trend,
        totalPersonnel: allStaff.length,
        deptPersonnel: allStaff.filter(s => s.department === hrProfile.department).length
      };
    } catch (e) {
      console.warn('[PERFORMANCE MESH] Synthesis failure', e);
      return null;
    }
  }, [id, hrProfile, allStaff, allTasks, allProjects, allTimeEntries, interval, loadingStaff, loadingTasks]);

  const attendanceMesh = useMemo(() => {
    if (!userTimeEntries || !userLeaves) return [];
    
    const end = startOfDay(new Date());
    const start = subDays(end, 13);
    const intervalDays = eachDayOfInterval({ start, end }).reverse();

    return intervalDays.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayEntries = userTimeEntries.filter(e => e.date === dayStr);
      const attendanceEntry = dayEntries.find(e => e.type === 'ATTENDANCE');
      const totalSeconds = attendanceEntry?.totalSeconds || 0;
      const taskSeconds = dayEntries.filter(e => e.type === 'TASK').reduce((acc, c) => acc + (c.totalSeconds || 0), 0);

      const approvedLeave = userLeaves.find(l => {
        if (l.status !== 'APPROVED') return false;
        const s = resolveDate(l.startDate);
        const e = resolveDate(l.endDate);
        return s && (isSameDay(day, s) || (e && day >= s && day <= e));
      });

      let status: string = 'INACTIVE';
      if (isWeekend(day)) status = 'DRAFT';
      else if (approvedLeave) status = 'ON_HOLD';
      else if (totalSeconds > 0) status = 'ACTIVE';

      return {
        date: day,
        status,
        totalSeconds,
        taskSeconds,
        isOvertime: totalSeconds > 28800, 
        hasCorrection: dayEntries.some(e => e.isManual),
        leaveType: approvedLeave?.type,
        entries: dayEntries
      };
    });
  }, [userTimeEntries, userLeaves]);

  const handleDecision = async (decision: 'APPROVE' | 'REJECT') => {
    if (!selectedLeave || !user) return;
    setIsProcessing(true);
    try {
      const res = await adjudicateLeaveRequest(selectedLeave.id, decision, reviewNote);
      if (res.success) {
        toast({ title: `Leave Request ${decision === 'APPROVE' ? 'Approved' : 'Rejected'}` });
        setIsAdjudicateOpen(false);
        setReviewNote('');
      } else {
        toast({ variant: 'destructive', title: 'Adjudication Failed', description: res.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const TAB_CONFIG = useMemo(() => {
    const items = [
      { id: 'overview', label: 'Profile', icon: User },
      { id: 'card', label: 'ID Card', icon: Contact },
      { id: 'performance', label: 'Performance', icon: Award },
      { id: 'attendance', label: 'Work Telemetry', icon: HeartPulse },
      { id: 'leave', label: 'Leave Ledger', icon: Calendar }
    ];
    if (canSeeCompensation) {
      items.push({ id: 'compensation', label: 'Compensation', icon: Wallet });
    }
    items.push({ id: 'activity', label: 'Activity Notes', icon: Activity });
    return items;
  }, [canSeeCompensation]);

  const isLoading = !permissionsLoaded || profileLoading || staffMemberLoading || loadingStaff || loadingTasks || loadingProjects || loadingAllTime || loadingLeaves || loadingUserTime;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Synchronizing HR Registry Node...</p>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <div className="space-y-2">
          <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
          <p className="text-xs font-medium text-muted-foreground mt-2">The technical discovery mesh for this identity could not be established.</p>
        </div>
        <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs" onClick={() => window.location.reload()}>
           <RotateCcw className="w-4 h-4" /> Retry Handshake
        </Button>
      </div>
    );
  }

  if (!hrProfile) {
    return (
      <EmptyState icon={User} title="Node Found" description="The requested personnel node does not exist in the active registry." actionLabel="Return to Team" onAction={() => router.push('/dashboard/settings/team')} />
    );
  }

  const totalTrackedSeconds = userTimeEntries.reduce((acc: number, curr: any) => acc + (curr.totalSeconds || 0), 0);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 print:hidden">
        <div className="flex items-center gap-8">
          <Avatar className="h-28 w-28 border-4 border-background shadow-2xl rounded-[2.5rem]">
            <AvatarImage src={normalizeStorageUrl(staffMember?.photoURL || hrProfile.photoURL)} />
            <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">
              {hrProfile.name?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
                {hrProfile.name}
              </h1>
              <div className="flex items-center gap-2">
                 <StatusIndicator 
                  status={isOnline ? 'ONLINE' : 'OFFLINE'} 
                  label={isOnline ? 'ONLINE' : 'OFFLINE'} 
                 />
                 <Badge variant="outline" className="opacity-60 font-black text-[9px] uppercase tracking-widest border-primary/20 bg-primary/5">
                   {hrProfile.isActive ? 'ACTIVE PERSONNEL' : 'INACTIVE'}
                 </Badge>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">
              <span className="flex items-center gap-2 font-mono text-primary/70">{hrProfile.employeeId}</span>
              <span className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> {hrProfile.department}</span>
              <span className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5" /> {hrProfile.role}</span>
              <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {hrProfile.officialEmail}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <GlassButton className="rounded-2xl gap-2 h-12" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" /> Back to Team
          </GlassButton>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8 print:m-0">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2.5rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar print:hidden">
          {TAB_CONFIG.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="px-6 py-3 rounded-[2rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2 text-xs">
                <Icon className="w-4 h-4" /> {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8 print:hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
               <Card className="border-none glass-card p-10 space-y-10">
                  <div className="space-y-6">
                     <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase font-headline">
                       <User className="w-6 h-6 text-primary" /> Professional Bio
                     </h3>
                     <p className="text-lg font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                        {hrProfile.bio || "No professional narrative established for this identity node."}
                     </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-border/20">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                           {hrProfile.skills && hrProfile.skills.length > 0 ? hrProfile.skills.map((skill: string) => (
                             <Badge key={skill} variant="secondary" className="px-3 py-1 bg-primary/5 text-primary border-primary/10 font-bold uppercase text-[9px]">{skill}</Badge>
                           )) : (
                             <p className="text-xs text-muted-foreground italic">Skills pending synchronization.</p>
                           )}
                        </div>
                     </div>
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Details</h4>
                        <div className="space-y-4">
                           <div className="flex items-center gap-4 text-sm">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <span className="font-bold">{hrProfile.firstName} {hrProfile.lastName}</span>
                           </div>
                           <div className="flex items-center gap-4 text-sm">
                              <Phone className="w-4 h-4 text-muted-foreground" />
                              <span className="font-bold">{hrProfile.phone || 'N/A'}</span>
                           </div>
                           <div className="flex items-center gap-4 text-sm">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span className="font-bold">Joined: {hrProfile.startDate ? format(resolveDate(hrProfile.startDate)!, 'MMMM dd, yyyy') : 'N/A'}</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </Card>
            </div>

            <div className="space-y-8">
               <GlassCard className="p-8 space-y-6">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Performance Score</p>
                   {loadingTasks ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                     <p className="text-4xl font-black text-primary">{performanceMesh?.scoring.score || 0}</p>
                   )}
                 </div>
                 <Progress value={performanceMesh?.scoring.score || 0} className="h-1.5" />
               </GlassCard>

               <GlassCard className="p-8 space-y-6">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Hours Logged</p>
                   <p className="text-xl font-black">{Math.round(totalTrackedSeconds / 3600)}h Total</p>
                 </div>
                 <Timer className="w-6 h-6 text-accent" />
               </GlassCard>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="card" className="animate-fade-in-up space-y-12 flex flex-col items-center print:m-0 print:p-0">
           <TeamIdCard 
            profile={hrProfile} 
            overallRank={performanceMesh?.ranks.overallRank}
            departmentRank={performanceMesh?.ranks.departmentRank}
           />
           <div className="flex gap-4 print:hidden">
              <Button variant="outline" onClick={() => { window.print(); }} className="rounded-xl gap-2 h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                 <Printer className="w-4 h-4" /> Print ID Node
              </Button>
           </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in-up space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
               <div className="lg:col-span-8 space-y-6">
                  <h3 className="text-2xl font-black uppercase flex items-center gap-3 ml-4 font-headline">
                     <Activity className="w-6 h-6 text-primary" /> Registry Telemetry (14 Days)
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                     {attendanceMesh.map((day, i) => (
                        <Card key={i} className={cn(
                          "border-none glass-card p-5 group hover:border-primary/20 transition-all flex items-center justify-between",
                          day.status === 'ON_HOLD' ? "bg-accent/[0.03]" : ""
                        )}>
                           <div className="flex items-center gap-6">
                              <div className="text-center w-12">
                                 <p className="text-xs font-black text-primary">{format(day.date, 'dd')}</p>
                                 <p className="text-[8px] font-bold text-muted-foreground uppercase">{format(day.date, 'EEE')}</p>
                              </div>
                              <div className="h-10 w-px bg-border/40" />
                              <div>
                                 <StatusIndicator status={day.status} label={day.status} className="mb-1" />
                                 {day.totalSeconds > 0 && (
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase">
                                       Shift: {Math.round(day.totalSeconds / 3600)}h • Productive: {Math.round(day.taskSeconds / 3600)}h
                                    </p>
                                 )}
                                 {day.status === 'ON_HOLD' && <p className="text-[10px] font-black uppercase text-accent tracking-widest">{day.leaveType} PROTOCOL ACTIVE</p>}
                              </div>
                           </div>
                           {day.isOvertime && <Badge variant="warning" className="text-[7px] font-black">OVERTIME</Badge>}
                        </Card>
                     ))}
                  </div>
               </div>
               <div className="lg:col-span-4 space-y-8">
                  <GlassCard className="p-8 space-y-8 bg-primary/5">
                     <h4 className="text-xs font-black uppercase text-primary tracking-widest">Monthly Accumulation</h4>
                     <div className="space-y-6">
                        <div className="space-y-1">
                           <p className="text-[8px] font-black text-muted-foreground uppercase opacity-40">Presence</p>
                           <p className="text-3xl font-black">{Math.round(performanceMesh?.metrics.totalTasks || 0)}h</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[8px] font-black text-muted-foreground uppercase opacity-40">Tasks</p>
                           <p className="text-3xl font-black text-primary">{Math.round(performanceMesh?.metrics.completedCount || 0)}h</p>
                        </div>
                     </div>
                  </GlassCard>
               </div>
            </div>
        </TabsContent>

        <TabsContent value="performance" className="animate-fade-in-up space-y-12 print:hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-secondary/5 p-6 rounded-[2rem] border border-border/50">
            <div className="space-y-1">
               <h3 className="text-xl font-black uppercase">Performance Analytics</h3>
               <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider opacity-60">Select reporting interval for clinical review.</p>
            </div>
            <Select value={period} onValueChange={(v: any) => { setPeriod(v); }}>
              <SelectTrigger className="w-full md:w-64 rounded-2xl h-12">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="all">ALL TIME</SelectItem>
                <SelectItem value="today">TODAY</SelectItem>
                <SelectItem value="week">THIS WEEK</SelectItem>
                <SelectItem value="month">THIS MONTH</SelectItem>
                <SelectItem value="quarter">THIS QUARTER</SelectItem>
                <SelectItem value="year">THIS YEAR</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <GlassCard className="xl:col-span-2 p-10 border-l-8 border-primary bg-primary/[0.02] relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                  <Award className="w-48 h-48" />
               </div>
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative z-10">
                  <div className="space-y-4 flex-1">
                     <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-primary" />
                        <h3 className="text-3xl font-black tracking-tighter uppercase font-headline">Performance Rating</h3>
                     </div>
                     <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-2xl">
                        A measurement synthesized from registries for the <span className="text-primary font-bold uppercase">{period}</span> cycle.
                     </p>
                     
                     <div className="flex flex-wrap gap-4 pt-4">
                        {performanceMesh && performanceMesh.scoring.breakdown.map((f, i) => (
                           <div key={i} className="px-4 py-2 bg-secondary/10 rounded-xl border border-border/50 group hover:border-primary/40 transition-all">
                               <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{f.factor}</p>
                               <p className="text-sm font-black">{Math.round(f.value)}%</p>
                            </div>
                        ))}
                     </div>
                  </div>

                  <div className="flex flex-col items-center gap-4 bg-background/50 backdrop-blur-xl p-10 rounded-[3rem] border border-primary/20 shadow-2xl min-w-[240px]">
                     <div className="relative">
                        <svg className="w-32 h-32 transform -rotate-90" aria-hidden="true">
                          <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                          <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364.4" strokeDashoffset={364.4 - (364.4 * (performanceMesh?.scoring.score || 0)) / 100} className="text-primary transition-all duration-1000 ease-out" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                           <span className="text-4xl font-black tracking-tighter">{performanceMesh?.scoring.score || 0}</span>
                        </div>
                     </div>
                     <div className="text-center">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Cycle Rating</p>
                     </div>
                  </div>
               </div>
            </GlassCard>

            <div className="grid grid-cols-1 gap-6">
               <GlassCard className="p-8 flex flex-col justify-center gap-4 border-l-4 border-accent">
                  <div className="flex justify-between items-center">
                     <Medal className="w-8 h-8 text-accent" />
                     <Badge variant="outline" className="text-[8px] font-black tracking-widest">TEAM RANK</Badge>
                  </div>
                  <div>
                     <p className="text-4xl font-black tracking-tighter">#{performanceMesh?.ranks.overallRank || '--'}</p>
                     <p className="text-[10px] font-black uppercase text-muted-foreground mt-1">Overall Team Standings</p>
                  </div>
               </GlassCard>

               <GlassCard className="p-8 flex flex-col justify-center gap-4 border-l-4 border-primary">
                  <div className="flex justify-between items-center">
                     <Crown className="w-8 h-8 text-primary" />
                     <Badge variant="outline" className="text-[8px] font-black tracking-widest">DEPT RANK</Badge>
                  </div>
                  <div>
                     <p className="text-4xl font-black tracking-tighter">#{performanceMesh?.ranks.departmentRank || '--'}</p>
                     <p className="text-[10px] font-black uppercase text-muted-foreground mt-1">{hrProfile.department} STANDINGS</p>
                  </div>
               </GlassCard>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="leave" className="animate-fade-in-up space-y-8">
           <Card className="border-none glass-card overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-secondary/10 border-b border-border/30">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Period</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Days</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {userLeaves.map((l: any) => (
                        <tr key={l.id} className="group">
                          <td className="p-6 text-sm font-medium"><Badge variant="outline">{l.type}</Badge></td>
                          <td className="p-6 text-sm font-medium">{format(resolveDate(l.startDate)!, 'MMM dd')} - {format(resolveDate(l.endDate)!, 'MMM dd, yyyy')}</td>
                          <td className="p-6 text-sm font-medium">{l.totalDays}</td>
                          <td className="p-6 text-sm font-medium"><StatusIndicator status={l.status} label={l.status} /></td>
                        </tr>
                    ))}
                  </tbody>
                </table>
             </div>
           </Card>
        </TabsContent>

        {canSeeCompensation && (
          <TabsContent value="compensation" className="animate-fade-in-up">
            <Card className="border-none glass-card p-10 space-y-8">
                <h3 className="text-2xl font-black uppercase font-headline">Compensation Ledger</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Base Salary</p>
                      <p className="text-3xl font-black">${hrProfile.compensation?.baseSalary?.toLocaleString()} <span className="text-sm opacity-40 font-bold">{hrProfile.compensation?.currency}</span></p>
                  </div>
                  <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Frequency</p>
                      <p className="text-xl font-black uppercase">{hrProfile.compensation?.payFrequency}</p>
                  </div>
                </div>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="activity" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <h3 className="text-xl font-black uppercase font-headline mb-6">Identity Logs</h3>
              <div className="space-y-4">
                 {userTimeEntries.slice(0, 10).map((e: any) => (
                    <div key={e.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-border/20 group hover:border-primary/20 transition-all">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center"><Clock className="w-5 h-5 text-primary opacity-40" /></div>
                          <span className="text-xs font-bold">{e.date}</span>
                       </div>
                       <Badge variant="outline" className="text-[9px] font-black uppercase">{e.type}</Badge>
                       <span className="text-xs font-black text-primary">{Math.round(e.totalSeconds / 3600)}h Logged</span>
                    </div>
                 ))}
              </div>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isAdjudicateOpen} onOpenChange={setIsAdjudicateOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Gavel className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Leave Adjudication</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center text-muted-foreground">Review and finalize the temporal request for {hrProfile.name}.</DialogDescription>
           </DialogHeader>

           {selectedLeave && (
             <div className="py-8 space-y-8">
                <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50 grid grid-cols-2 gap-6">
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Request Period</p>
                      <p className="text-sm font-bold">
                        {(() => {
                           const start = resolveDate(selectedLeave.startDate);
                           const end = resolveDate(selectedLeave.endDate);
                           return `${start ? format(start, 'MMM dd') : '---'} - ${end ? format(end, 'MMM dd') : '---'}`;
                        })()}
                      </p>
                   </div>
                   <div className="space-y-1 text-right">
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Duration</p>
                      <p className="text-sm font-black text-primary">{selectedLeave.totalDays} Days</p>
                   </div>
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Adjudication Note</Label>
                   <Textarea 
                    placeholder="Provide mandatory feedback for the decision..." 
                    value={reviewNote}
                    onChange={e => setReviewNote(e.target.value)}
                    className="min-h-[120px] rounded-3xl"
                   />
                </div>

                <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/20 flex gap-4">
                   <Info className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                   <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                      Approval automatically deducts the requested days from the personnel's annual or sick balance mesh. This action is permanently logged.
                   </p>
                </div>
             </div>
           )}

           <DialogFooter className="pt-8 border-t border-border/20 gap-3">
              <Button variant="ghost" onClick={() => { setIsAdjudicateOpen(false); }} disabled={isProcessing !== false}>Abort</Button>
              <div className="flex-1 flex gap-3">
                 <Button 
                  variant="destructive" 
                  onClick={() => { handleDecision('REJECT'); }} 
                  disabled={isProcessing !== false || !reviewNote}
                  className="flex-1 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest"
                 >
                    <XCircle className="w-3.5 h-3.5 mr-2" /> Reject
                 </Button>
                 <Button 
                  onClick={() => { handleDecision('APPROVE'); }} 
                  disabled={isProcessing !== false || !reviewNote}
                  className="flex-1 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest bg-green-500 text-white shadow-xl"
                 >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Approve
                 </Button>
              </div>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20 print:hidden">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • REGISTRY COMMAND CENTER • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}
