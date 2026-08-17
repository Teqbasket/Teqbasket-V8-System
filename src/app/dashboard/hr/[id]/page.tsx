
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
  Info
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { GlassCard, GlassSurface, GlassButton } from '@/components/shared/glass';
import { format, isSameDay, startOfDay, subDays, eachDayOfInterval, isWeekend, isAfter, isBefore } from 'date-fns';
import { cn } from '@/lib/utils';
import { adjudicateLeaveRequest } from '@/app/actions/leave-management';
import { calculatePerformanceScore } from '@/lib/performance-scoring';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { TeamIdCard } from '@/components/team/team-id-card';
import type { HREmployeeProfile, Task } from '@/types/domain';

export default function EmployeeHRDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState('overview');
  const [isAdjudicateOpen, setIsAdjudicateOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: hrProfile, loading: profileLoading } = useDocMesh<HREmployeeProfile>('hr_employees', id as string);
  const { data: staffMember } = useDocMesh<any>('staff_members', id as string);
  
  // High-Fidelity Data Meshes
  const { data: tasks } = useQueryMesh<Task>('tasks', [where('assignees', 'array-contains', id)]);
  const { data: projects } = useQueryMesh<any>('projects', [where('team', 'array-contains', id)]);
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [where('userId', '==', id)]);
  const { data: auditLogs } = useQueryMesh<any>('auditLogs', [where('actorUid', '==', id)], 20);
  const { data: leaves } = useQueryMesh<any>('leave_requests', [where('employeeId', '==', id)]);

  const canSeeCompensation = hasPermission(APN_PERMISSIONS.FINANCE_READ);

  // --- PERFORMANCE INTELLIGENCE KERNEL ---
  const performance = useMemo(() => {
    const now = new Date();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => ['DONE', 'APPROVED'].includes(t.status));
    const completedCount = completedTasks.length;
    const pendingCount = tasks.filter(t => !['DONE', 'APPROVED', 'CANCELLED'].includes(t.status)).length;
    
    // Calculate Overdue
    const overdueCount = tasks.filter(t => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      if (['DONE', 'APPROVED'].includes(t.status)) {
        const finish = t.reviewedAt?.toDate() || t.updatedAt?.toDate() || now;
        return isAfter(finish, due);
      }
      return isBefore(due, now);
    }).length;

    const onTimeCount = completedCount - tasks.filter(t => {
      if (!['DONE', 'APPROVED'].includes(t.status) || !t.dueDate) return false;
      const due = new Date(t.dueDate);
      const finish = t.reviewedAt?.toDate() || t.updatedAt?.toDate() || now;
      return isAfter(finish, due);
    }).length;

    const onTimeRate = completedCount > 0 ? (onTimeCount / completedCount) * 100 : 0;
    
    const totalUrgent = tasks.filter(t => ['URGENT', 'CRITICAL'].includes(t.priority)).length;
    const urgentCompleted = completedTasks.filter(t => ['URGENT', 'CRITICAL'].includes(t.priority)).length;
    
    const activeProjs = projects.filter(p => !['COMPLETED', 'PUBLISHED', 'ARCHIVED', 'CANCELLED'].includes(p.status)).length;
    const completedProjs = projects.filter(p => ['COMPLETED', 'PUBLISHED'].includes(p.status)).length;

    const totalSeconds = timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);
    const avgCompletionHours = completedCount > 0 ? (totalSeconds / completedCount / 3600) : 0;

    const metrics = {
      totalTasks,
      completedCount,
      overdueCount,
      onTimeRate,
      urgentCompleted,
      totalUrgent,
      activeProjs,
      completedProjs,
      avgCompletionHours
    };

    const scoring = calculatePerformanceScore(metrics);

    return {
      ...metrics,
      pendingCount,
      totalSeconds,
      scoring
    };
  }, [tasks, projects, timeEntries]);

  const handleReview = async (decision: 'APPROVE' | 'REJECT') => {
    if (!selectedLeave) return;
    setIsProcessing(true);
    try {
      const res = await adjudicateLeaveRequest(selectedLeave.id, decision, reviewNote);
      if (res.success) {
        toast({ title: "Decision Stabilized" });
        setIsAdjudicateOpen(false);
        setReviewNote('');
      } else {
        toast({ variant: "destructive", title: "Error", description: res.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintCard = () => {
    window.print();
  };

  const handleDownloadCard = () => {
    toast({ title: "Initializing Export", description: "Standardizing ID card for digital propagation..." });
    setTimeout(() => {
      window.print(); 
    }, 500);
  };

  const attendanceMesh = useMemo(() => {
    if (!timeEntries || !leaves) return [];
    
    const end = startOfDay(new Date());
    const start = subDays(end, 13);
    const interval = eachDayOfInterval({ start, end }).reverse();

    return interval.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayEntries = timeEntries.filter(e => e.date === dayStr);
      const totalSeconds = dayEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);
      const approvedLeave = leaves.find(l => 
        l.status === 'APPROVED' && 
        (isSameDay(day, l.startDate.toDate()) || (day >= l.startDate.toDate() && day <= l.endDate.toDate()))
      );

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
  }, [timeEntries, leaves]);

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
      <EmptyState 
        icon={User}
        title="Employee Node Not Resolved"
        description="The requested HR profile does not exist in the current registry."
        actionLabel="Back to Registry"
        onAction={() => router.push('/dashboard/settings')}
      />
    );
  }

  const tabs = [
    { id: 'overview', label: 'Master Profile', icon: User },
    { id: 'card', label: 'Digital ID Card', icon: Contact },
    { id: 'performance', label: 'Performance', icon: Award },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'attendance', label: 'Attendance', icon: HeartPulse },
    { id: 'leave', label: 'Leave', icon: Calendar },
    { id: 'timesheets', label: 'Timesheets', icon: Timer },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'compensation', label: 'Compensation', icon: Wallet, restricted: !canSeeCompensation },
    { id: 'onboarding', label: 'Onboarding', icon: UserCheck },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  const totalTrackedSeconds = timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);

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
          <GlassButton className="rounded-2xl gap-2 h-12">
            <MoreVertical className="w-4 h-4" /> Operations Hub
          </GlassButton>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-8 print:m-0">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2.5rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar print:hidden">
          {tabs.filter(t => !t.restricted).map(tab => (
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
                     <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><User className="w-6 h-6 text-primary" /> Identity Narrative</h3>
                     <p className="text-lg font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                        {hrProfile.bio || "No professional narrative established for this identity node."}
                     </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-border/20 pt-10">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Discovery Mesh (Skills)</h4>
                        <div className="flex flex-wrap gap-2">
                           {hrProfile.skills?.length > 0 ? hrProfile.skills.map((skill: string) => (
                             <Badge key={skill} variant="secondary" className="px-3 py-1 bg-primary/5 text-primary border-primary/10 font-bold uppercase text-[9px]">{skill}</Badge>
                           )) : (
                             <p className="text-xs text-muted-foreground italic">Skills mesh pending synchronization.</p>
                           )}
                        </div>
                     </div>
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Anchors</h4>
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
                              <span className="font-bold">Joined: {hrProfile.startDate ? format(hrProfile.startDate.toDate(), 'MMMM dd, yyyy') : 'N/A'}</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </Card>
            </div>

            <div className="space-y-8">
               <GlassCard className="p-8 space-y-6">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Efficiency Rating</p>
                   <p className="text-4xl font-black text-primary">{performance.scoring.score}</p>
                 </div>
                 <Progress value={performance.scoring.score} className="h-1.5" />
               </GlassCard>

               <GlassCard className="p-8 space-y-6">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Throughput Telemetry</p>
                   <p className="text-xl font-black">{Math.round(totalTrackedSeconds / 3600)}h Logged</p>
                 </div>
                 <Timer className="w-6 h-6 text-accent" />
               </GlassCard>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="card" className="animate-fade-in-up space-y-12 flex flex-col items-center print:m-0 print:p-0">
           <div className="text-center space-y-4 max-w-xl print:hidden">
              <h3 className="text-3xl font-black tracking-tight">Identity Token</h3>
              <p className="text-muted-foreground font-medium">Professional identification node forensicially linked to the corporate registry.</p>
           </div>
           
           <TeamIdCard profile={hrProfile} />

           <div className="flex gap-4 print:hidden">
              <Button variant="outline" onClick={handlePrintCard} className="rounded-xl gap-2 h-12 px-8 font-black uppercase text-[10px] tracking-widest">
                 <Printer className="w-4 h-4" /> Print Artifact
              </Button>
              <Button onClick={handleDownloadCard} className="rounded-xl gap-2 h-12 px-8 font-black uppercase text-[10px] tracking-widest shadow-2xl">
                 <Download className="w-4 h-4" /> Export Digital Node
              </Button>
           </div>
        </TabsContent>

        <TabsContent value="performance" className="animate-fade-in-up space-y-12">
          {/* Executive Performance Scoring Widget */}
          <GlassCard className="p-10 border-l-8 border-primary bg-primary/[0.02] relative overflow-hidden">
             <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <Award className="w-48 h-48" />
             </div>
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 relative z-10">
                <div className="space-y-4 flex-1">
                   <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-primary" />
                      <h3 className="text-3xl font-black tracking-tighter uppercase">Identity Efficiency Rating</h3>
                   </div>
                   <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-2xl">
                      A high-fidelity objective measurement synthesized from real-time operational registries. This rating forensicially validates throughut, precision, and mission depth.
                   </p>
                   
                   <div className="flex flex-wrap gap-4 pt-4">
                      {performance.scoring.breakdown.map((f, i) => (
                        <TooltipProvider key={i}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="px-4 py-2 bg-secondary/10 rounded-xl border border-border/50 cursor-help group hover:border-primary/40 transition-all">
                                 <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{f.factor}</p>
                                 <p className="text-sm font-black">{Math.round(f.value)}%</p>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="glass-card border-primary/20 p-4 max-w-xs">
                               <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Scoring Insight</p>
                               <p className="text-xs font-medium leading-relaxed">{f.description}</p>
                               <div className="mt-2 pt-2 border-t border-border/20 text-[9px] font-bold text-muted-foreground uppercase">Weight: {f.weight * 100}%</div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                   </div>
                </div>

                <div className="flex flex-col items-center gap-4 bg-background/50 backdrop-blur-xl p-10 rounded-[3rem] border border-primary/20 shadow-2xl min-w-[240px]">
                   <div className="relative">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                        <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364.4" strokeDashoffset={364.4 - (364.4 * performance.scoring.score) / 100} className="text-primary transition-all duration-1000 ease-out" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                         <span className="text-4xl font-black tracking-tighter">{performance.scoring.score}</span>
                      </div>
                   </div>
                   <div className="text-center">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Global Rank</p>
                      <p className="text-xs font-bold text-muted-foreground mt-1">Verified Node</p>
                   </div>
                </div>
             </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="p-8 border-l-4 border-primary">
              <Target className="w-8 h-8 text-primary mb-6" />
              <p className="text-4xl font-black tracking-tighter">{performance.totalTasks}</p>
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-2 tracking-widest">Total Tasks Assigned</p>
            </GlassCard>
            
            <GlassCard className="p-8 border-l-4 border-green-500">
              <CheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
              <p className="text-4xl font-black tracking-tighter text-green-600">{performance.completedCount}</p>
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-2 tracking-widest">Missions Stabilized</p>
            </GlassCard>

            <GlassCard className="p-8 border-l-4 border-orange-500">
              <Clock className="w-8 h-8 text-orange-500 mb-6" />
              <p className="text-4xl font-black tracking-tighter text-orange-600">{performance.onTimeRate.toFixed(1)}%</p>
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-2 tracking-widest">On-Time Accuracy</p>
            </GlassCard>

            <GlassCard className="p-8 border-l-4 border-destructive">
              <BadgeAlert className="w-8 h-8 text-destructive mb-6" />
              <p className="text-4xl font-black tracking-tighter text-destructive">{performance.overdueCount}</p>
              <p className="text-[10px] font-black uppercase text-muted-foreground mt-2 tracking-widest">Registry Delays</p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <BarChart3 className="w-6 h-6 text-primary" /> Operational Precision
                </h3>
                <p className="text-sm font-medium text-muted-foreground">High-fidelity mission telemetry.</p>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span>Task Completion Mesh</span>
                    <span className="text-primary">{performance.totalTasks > 0 ? (performance.completedCount / performance.totalTasks * 100).toFixed(1) : 0}%</span>
                  </div>
                  <Progress value={performance.totalTasks > 0 ? (performance.completedCount / performance.totalTasks * 100) : 0} className="h-1.5" />
                </div>

                <div className="grid grid-cols-2 gap-8 pt-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Pending Nodes</p>
                    <p className="text-2xl font-black">{performance.pendingCount}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Urgent Handled</p>
                    <p className="text-2xl font-black text-orange-500">{performance.urgentCompleted}</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <Zap className="w-6 h-6 text-primary" /> Throughput Intelligence
                </h3>
                <p className="text-sm font-medium text-muted-foreground">Efficiency and volume analysis.</p>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Timer className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Avg Completion Node</p>
                      <p className="text-sm font-bold">{performance.avgCompletionHours.toFixed(2)} Hours / Task</p>
                    </div>
                  </div>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Active Missions</p>
                    <p className="text-xl font-black mt-1">{performance.activeProjs}</p>
                  </div>
                  <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Missions Finalized</p>
                    <p className="text-xl font-black mt-1">{performance.completedProjs}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex gap-4">
            <Info className="w-6 h-6 text-primary shrink-0" />
            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-widest">Metric Standardization Notice</p>
              <p className="text-[10px] text-muted-foreground font-medium leading-relaxed uppercase tracking-wider">
                Performance telemetry is generated forensicially from actual mission logs within the APN OS Registry. Metrics are updated in real-time upon every successful task stabilization and registry write. Scoring factors prioritize stabilization efficiency and temporal accuracy.
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in-up space-y-8 print:hidden">
           <Card className="border-none glass-card overflow-hidden">
              <CardHeader className="p-8 border-b border-border/30">
                 <CardTitle className="text-xl font-black tracking-tight flex items-center gap-3">
                    <HeartPulse className="w-6 h-6 text-primary" /> Attendance Ledger
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-secondary/5 border-b border-border/30">
                          <tr>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Workday</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status Node</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Throughput (Hours)</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Integrity Audit</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border/20">
                          {attendanceMesh.map((day, i) => (
                            <tr key={i} className={cn("hover:bg-secondary/5 transition-all", day.status === 'WEEKEND' && "bg-secondary/[0.02] opacity-40")}>
                               <td className="p-6 font-bold text-sm">{format(day.date, 'EEEE, MMM dd')}</td>
                               <td className="p-6">
                                  <StatusIndicator 
                                    status={day.status === 'PRESENT' ? 'success' : day.status === 'LEAVE' ? 'info' : 'pending'} 
                                    label={day.status} 
                                  />
                               </td>
                               <td className="p-6">
                                  <span className={cn("text-lg font-black", day.isOvertime ? "text-orange-500" : "text-foreground")}>{(day.totalSeconds / 3600).toFixed(2)}h</span>
                               </td>
                               <td className="p-6 text-right">
                                  {day.hasCorrection && <div className="p-2 bg-accent/10 border border-accent/20 rounded-xl inline-block"><FileEdit className="w-4 h-4 text-accent" /></div>}
                               </td>
                            </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="leave" className="animate-fade-in-up space-y-8 print:hidden">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['ANNUAL', 'SICK', 'PERSONAL'].map(type => (
                <GlassCard key={type} className="p-6">
                   <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">{type} Balance</p>
                   <p className="text-3xl font-black">{hrProfile.leaveBalances?.[type as keyof typeof hrProfile.leaveBalances] || 0}d</p>
                </GlassCard>
              ))}
           </div>
           <Card className="border-none glass-card overflow-hidden">
              <table className="w-full text-left">
                 <thead className="bg-secondary/5 border-b border-border/30">
                    <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Period</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Decision</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-border/20">
                    {leaves.map((l: any) => (
                      <tr key={l.id} className="hover:bg-secondary/5 transition-all">
                         <td className="p-6 font-bold text-xs">{l.type}</td>
                         <td className="p-6 text-xs">{format(l.startDate.toDate(), 'MMM dd')} - {format(l.endDate.toDate(), 'MMM dd, yyyy')}</td>
                         <td className="p-6"><StatusIndicator status={l.status === 'APPROVED' ? 'success' : l.status === 'REJECTED' ? 'error' : 'pending'} label={l.status} /></td>
                         <td className="p-6 text-right">
                            {l.status === 'PENDING' && (
                              <Button size="sm" onClick={() => { setSelectedLeave(l); setIsAdjudicateOpen(true); }} className="h-9 font-black uppercase text-[10px] tracking-widest">
                                 Adjudicate
                              </Button>
                            )}
                         </td>
                      </tr>
                    ))}
                 </tbody>
              </table>
           </Card>
        </TabsContent>

        <TabsContent value="compensation" className="animate-fade-in-up print:hidden">
           <GlassCard className="p-10 space-y-8 border-primary/20">
              <div className="flex items-start gap-6">
                 <Wallet className="w-8 h-8 text-primary" />
                 <div>
                    <h3 className="text-2xl font-black tracking-tight">Compensation Mesh</h3>
                    <p className="text-muted-foreground text-sm font-medium">Privileged financial nodes associated with this identity.</p>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-border/10">
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Base Scale</p>
                    <p className="text-3xl font-black">${hrProfile.compensation?.baseSalary?.toLocaleString()} {hrProfile.compensation?.currency}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Payment Cycle</p>
                    <p className="text-3xl font-black uppercase">{hrProfile.compensation?.payFrequency}</p>
                 </div>
              </div>
           </GlassCard>
        </TabsContent>

        {/* Other Tabs Fallback */}
        {['employment', 'timesheets', 'documents', 'onboarding', 'activity'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up print:hidden">
            <EmptyState icon={Activity} title={`${tid.toUpperCase()} Node`} description={`The ${tid} registry for this identity is currently in stabilization.`} />
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={isAdjudicateOpen} onOpenChange={setIsAdjudicateOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Leave Adjudication</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative</Label>
                <Textarea placeholder="Provide feedback node..." value={reviewNote} onChange={e => setReviewNote(e.target.value)} />
             </div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsAdjudicateOpen(false)} className="flex-1">Abort</Button>
             <Button variant="destructive" onClick={() => handleReview('REJECT')} disabled={isProcessing} className="flex-1">Reject</Button>
             <Button onClick={() => handleReview('APPROVE')} disabled={isProcessing} className="bg-green-500 hover:bg-green-600 flex-1">Approve</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
