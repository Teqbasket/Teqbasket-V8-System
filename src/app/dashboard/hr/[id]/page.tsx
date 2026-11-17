'use client';

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  User, 
  Briefcase, 
  Clock, 
  Calendar, 
  Timer, 
  CheckCircle2, 
  FileText, 
  DollarSign, 
  Zap, 
  History, 
  Loader2,
  ShieldCheck,
  Building2,
  Mail,
  MoreVertical,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  UserCheck,
  AlertCircle,
  Inbox,
  FileCheck,
  Activity,
  HeartPulse,
  Award,
  Wallet,
  ShieldHalf,
  ArrowUpRight,
  ClipboardList,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  BadgeAlert,
  ArrowDownRight,
  FileEdit,
  Code,
  Lock,
  Phone,
  Target,
  ListTodo,
  Contact,
  Printer,
  Download,
  Flame,
  ZapOff,
  BarChart3,
  Sparkles,
  Info,
  Medal,
  Crown,
  Plane,
  Gavel,
  Scale
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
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
import { GlassCard, GlassSurface, GlassButton } from '@/components/shared/glass';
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
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '@/lib/utils';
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import type { HREmployeeProfile, Task, LeaveStatus } from '@/types/domain';

type Period = 'all' | 'today' | 'week' | 'month' | 'quarter' | 'year';

export default function EmployeeHRDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState('overview');
  const [period, setPeriod] = useState<Period>('month');
  const [isAdjudicateOpen, setIsAdjudicateOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Synchronize Master Records
  const { data: hrProfile, loading: profileLoading } = useDocMesh<HREmployeeProfile>('hr_employees', id as string);
  const { data: staffMember } = useDocMesh<any>('staff_members', id as string);
  
  // Real-time synchronization mesh for performance context
  const { data: allStaff, loading: loadingStaff } = useQueryMesh<any>('hr_employees');
  const { data: allTasks, loading: loadingTasks } = useQueryMesh<any>('tasks');
  const { data: allProjects } = useQueryMesh<any>('projects');
  const { data: allTimeEntries } = useQueryMesh<any>('timeEntries');

  // Identity-specific subsets for detailed views
  const { data: userLeaves, loading: loadingLeaves } = useQueryMesh<any>('leave_requests', [where('employeeId', '==', id)]);
  const { data: userTimeEntries } = useQueryMesh<any>('timeEntries', [where('userId', '==', id)]);
  const { data: userActivity, loading: loadingActivity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);

  const canSeeCompensation = hasPermission(APN_PERMISSIONS.FINANCE_READ);
  const canAdjudicate = hasPermission(APN_PERMISSIONS.USERS_UPDATE);

  // --- TEMPORAL RESOLUTION MESH ---
  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    // Handle plain objects with _seconds if passed from server serialization
    if (val._seconds !== undefined) return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    return new Date(val);
  };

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

    // 1. Calculate Single User Metrics & Score for SELECTED interval
    const metrics = synthesizeUserMetrics(id as string, allTasks, allProjects, allTimeEntries, interval);
    const synthesis = calculatePerformanceScore(metrics);

    // 2. Calculate Ranks Across All Personnel (Relative to selected interval)
    const allRanks = calculateRankings(allStaff, allTasks, allProjects, allTimeEntries, interval);
    const userRank = allRanks.find(r => r.uid === id) || { overallRank: 0, departmentRank: 0 };

    // 3. Historical Trend (Fixed 6 months for trajectory insight)
    const trend = calculateHistoricalTrend(id as string, allTasks, allProjects, allTimeEntries, 6);

    return {
      metrics,
      scoring: synthesis,
      ranks: userRank,
      trend,
      totalPersonnel: allStaff.length,
      deptPersonnel: allStaff.filter(s => s.department === hrProfile.department).length
    };
  }, [id, hrProfile, allStaff, allTasks, allProjects, allTimeEntries, interval, loadingStaff, loadingTasks]);

  const attendanceMesh = useMemo(() => {
    if (!userTimeEntries || !userLeaves) return [];
    
    const end = startOfDay(new Date());
    const start = subDays(end, 13);
    const intervalDays = eachDayOfInterval({ start, end }).reverse();

    return intervalDays.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayEntries = userTimeEntries.filter(e => e.date === dayStr);
      const totalSeconds = dayEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);
      const approvedLeave = userLeaves.find(l => {
        if (l.status !== 'APPROVED') return false;
        const s = resolveDate(l.startDate);
        const e = resolveDate(l.endDate);
        return s && (isSameDay(day, s) || (e && day >= s && day <= e));
      });

      let status: 'PRESENT' | 'LEAVE' | 'ABSENT' | 'WEEKEND' = 'ABSENT';
      if (isWeekend(day)) status = 'WEEKEND';
      else if (approvedLeave) status = 'LEAVE';
      else if (totalSeconds > 0) status = 'PRESENT';

      return {
        date: day,
        status,
        totalSeconds,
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

  if (profileLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing HR Registry Node...</p>
      </div>
    );
  }

  if (!hrProfile) {
    return (
      <EmptyState icon={User} title="Node Not Found" description="The requested personnel node does not exist." />
    );
  }

  const totalTrackedSeconds = userTimeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 print:hidden">
        <div className="flex items-center gap-8">
          <Avatar className="h-28 w-28 border-4 border-background shadow-2xl rounded-[2.5rem]">
            <AvatarImage src={staffMember?.photoURL || hrProfile.photoURL} />
            <AvatarFallback className="text-4xl font-black bg-primary/10 text-primary">
              {hrProfile.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
                {hrProfile.name}
              </h1>
              <StatusIndicator 
                status={hrProfile.isActive ? 'success' : 'error'} 
                label={hrProfile.isActive ? 'ACTIVE NODE' : 'OFFLINE'} 
              />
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

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-8 print:m-0">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2.5rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar print:hidden">
          {[
            { id: 'overview', label: 'Profile', icon: User },
            { id: 'card', label: 'ID Card', icon: Contact },
            { id: 'performance', label: 'Performance', icon: Award },
            { id: 'attendance', label: 'Attendance', icon: HeartPulse },
            { id: 'leave', label: 'Leave Ledger', icon: Calendar },
            { id: 'compensation', label: 'Compensation', icon: Wallet, restricted: !canSeeCompensation },
            { id: 'activity', label: 'Activity Notes', icon: Activity },
          ].filter(t => !t.restricted).map(tab => (
            <TabsTrigger 
              key={tab.id} 
              value={tab.id} 
              className="px-6 py-3 rounded-[2rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2 text-xs"
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8 print:hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
               <Card className="border-none glass-card p-10 space-y-10">
                  <div className="space-y-6">
                     <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><User className="w-6 h-6 text-primary" /> Professional Bio</h3>
                     <p className="text-lg font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                        {hrProfile.bio || "No professional narrative established for this identity node."}
                     </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-border/20 pt-10">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                           {hrProfile.skills?.length > 0 ? hrProfile.skills.map((skill: string) => (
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
              <Button variant="outline" onClick={() => window.print()} className="rounded-xl gap-2 h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                 <Printer className="w-4 h-4" /> Print Artifact
              </Button>
           </div>
        </TabsContent>

        <TabsContent value="leave" className="animate-fade-in-up space-y-8 print:hidden">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                 <h3 className="text-xl font-black flex items-center gap-3 ml-4">
                    <Calendar className="w-5 h-5 text-primary" /> Request History
                 </h3>
                 <div className="space-y-4">
                    {loadingLeaves ? (
                      <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
                    ) : userLeaves.length === 0 ? (
                      <EmptyState icon={Plane} title="No Requests Found" description="This identity node has no leave requests in the current registry." />
                    ) : (
                      userLeaves.map((req: any) => {
                        const start = resolveDate(req.startDate);
                        const end = resolveDate(req.endDate);

                        return (
                          <Card key={req.id} className="border-none glass-card p-6 group hover:border-primary/20 transition-all">
                             <div className="flex justify-between items-start">
                                <div className="flex items-center gap-6">
                                   <div className={cn(
                                     "w-12 h-12 rounded-2xl flex items-center justify-center border",
                                     req.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-primary/10 border-primary/20 text-primary"
                                   )}>
                                      <Plane className="w-6 h-6" />
                                   </div>
                                   <div className="space-y-1">
                                      <div className="flex items-center gap-3">
                                         <p className="font-bold text-lg leading-tight uppercase">{req.type} Leave</p>
                                         <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{req.displayId}</Badge>
                                      </div>
                                      <p className="text-xs font-medium text-muted-foreground">
                                         {start ? format(start, 'MMM dd') : '---'} - {end ? format(end, 'MMM dd, yyyy') : '---'} ({req.totalDays} Days)
                                      </p>
                                   </div>
                                </div>
                                <div className="flex items-center gap-4">
                                   <StatusIndicator status={req.status} label={req.status} />
                                   {canAdjudicate && req.status === 'PENDING' && (
                                     <Button 
                                      size="sm" 
                                      onClick={() => { setSelectedLeave(req); setIsAdjudicateOpen(true); }}
                                      className="rounded-xl h-9 px-4 gap-2 font-black uppercase text-[9px] tracking-widest bg-primary text-white shadow-xl"
                                     >
                                        <Gavel className="w-3.5 h-3.5" /> Adjudicate
                                     </Button>
                                   )}
                                </div>
                             </div>
                             <div className="mt-6 pt-6 border-t border-border/10">
                                <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1 opacity-60">Submission Narrative</p>
                                <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">"{req.reason}"</p>
                             </div>
                          </Card>
                        );
                      })
                    )}
                 </div>
              </div>

              <div className="space-y-8">
                 <GlassCard className="p-8 space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Balance Mesh</h4>
                    <div className="space-y-4">
                       {Object.entries(hrProfile.leaveBalances || {}).map(([type, bal]) => (
                         <div key={type} className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border/50">
                            <div>
                               <p className="text-[8px] font-black uppercase text-muted-foreground">{type}</p>
                               <p className="text-lg font-black">{bal as number} Days</p>
                            </div>
                            <div className={cn("p-2 rounded-lg bg-primary/5", type === 'ANNUAL' ? "text-primary" : "text-accent")}>
                               {type === 'ANNUAL' ? <Plane className="w-4 h-4" /> : <HeartPulse className="w-4 h-4" />}
                            </div>
                         </div>
                       ))}
                    </div>
                 </GlassCard>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="performance" className="animate-fade-in-up space-y-12 print:hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-secondary/5 p-6 rounded-[2rem] border border-border/50">
            <div className="space-y-1">
               <h3 className="text-xl font-black">Performance Analytics</h3>
               <p className="text-xs font-medium text-muted-foreground">Select reporting interval for clinical performance review.</p>
            </div>
            <Select value={period} onValueChange={(v: any) => setPeriod(v)}>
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
               <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                  <Award className="w-48 h-48" />
               </div>
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative z-10">
                  <div className="space-y-4 flex-1">
                     <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-primary" />
                        <h3 className="text-3xl font-black tracking-tighter uppercase">Performance Rating</h3>
                     </div>
                     <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-2xl">
                        A measurement synthesized from registries for the <span className="text-primary font-bold uppercase">{period}</span> cycle.
                     </p>
                     
                     <div className="flex flex-wrap gap-4 pt-4">
                        {performanceMesh?.scoring.breakdown.map((f, i) => (
                          <div key={i} className="px-4 py-2 bg-secondary/10 rounded-xl border border-border/50 group hover:border-primary/40 transition-all">
                             <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{f.factor}</p>
                             <p className="text-sm font-black">{Math.round(f.value)}%</p>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="flex flex-col items-center gap-4 bg-background/50 backdrop-blur-xl p-10 rounded-[3rem] border border-primary/20 shadow-2xl min-w-[240px]">
                     <div className="relative">
                        <svg className="w-32 h-32 transform -rotate-90">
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

        <TabsContent value="activity" className="animate-fade-in-up space-y-8 print:hidden">
           <div className="space-y-4">
              {loadingActivity ? (
                <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
              ) : userActivity.length === 0 ? (
                <EmptyState icon={Activity} title="No Activity Found" description="No activity records have been logged for this personnel node." />
              ) : (
                <div className="grid grid-cols-1 gap-4">
                   {userActivity.map((log: any) => {
                     const date = resolveDate(log.createdAt);
                     return (
                       <Card key={log.id} className="border-none glass-card p-6 hover:border-primary/20 transition-all group">
                          <div className="flex justify-between items-start">
                             <div className="flex items-center gap-6">
                                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-all">
                                   <Activity className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                   <p className="font-bold text-sm uppercase tracking-tight">{log.action?.replace(/_/g, ' ')}</p>
                                   <div className="flex items-center gap-4 mt-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {date ? format(date, 'MMM dd, yyyy HH:mm:ss') : 'LIVE'}</span>
                                      <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> {log.status}</span>
                                   </div>
                                </div>
                             </div>
                             <Badge variant="outline" className="text-[8px] font-mono opacity-40">{log.displayId}</Badge>
                          </div>
                          {log.metadata?.reason && (
                             <p className="text-xs font-medium text-muted-foreground mt-4 italic border-l-2 border-primary/20 pl-4 py-1">{log.metadata.reason}</p>
                          )}
                       </Card>
                     );
                   })}
                </div>
              )}
           </div>
        </TabsContent>

        {/* Other Tabs Fallback */}
        {['attendance', 'compensation'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up print:hidden">
            <EmptyState icon={Activity} title={`${tid.toUpperCase()} Records`} description={`The ${tid} registry for this identity is currently being synchronized.`} />
          </TabsContent>
        ))}
      </Tabs>

      {/* Adjudication Dialog */}
      <Dialog open={isAdjudicateOpen} onOpenChange={setIsAdjudicateOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
           <DialogHeader className="space-y-4 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                 <Gavel className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Leave Adjudication</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Review and finalize the temporal request for {hrProfile.name}.</DialogDescription>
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
              <Button variant="ghost" onClick={() => setIsAdjudicateOpen(false)} disabled={isProcessing}>Abort</Button>
              <div className="flex-1 flex gap-3">
                 <Button 
                  variant="destructive" 
                  onClick={() => handleDecision('REJECT')} 
                  disabled={isProcessing || !reviewNote}
                  className="flex-1 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest"
                 >
                    <XCircle className="w-3.5 h-3.5 mr-2" /> Reject
                 </Button>
                 <Button 
                  onClick={() => handleDecision('APPROVE')} 
                  disabled={isProcessing || !reviewNote}
                  className="flex-1 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest bg-green-500 text-white shadow-xl"
                 >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Approve
                 </Button>
              </div>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
