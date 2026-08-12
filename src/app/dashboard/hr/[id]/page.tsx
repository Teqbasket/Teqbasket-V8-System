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
  FileEdit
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
import { format, isSameDay, startOfDay, subDays, eachDayOfInterval, isWeekend } from 'date-fns';
import { cn } from '@/lib/utils';
import { adjudicateLeaveRequest } from '@/app/actions/leave-management';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import type { HREmployeeProfile } from '@/types/domain';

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
  const { data: tasks } = useQueryMesh<any>('tasks', [where('assignees', 'array-contains', id)]);
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [where('userId', '==', id)]);
  const { data: auditLogs } = useQueryMesh<any>('auditLogs', [where('actorUid', '==', id)], 20);
  const { data: leaves } = useQueryMesh<any>('leave_requests', [where('employeeId', '==', id)]);
  const { data: projects } = useQueryMesh<any>('projects');

  const canSeeCompensation = hasPermission(APN_PERMISSIONS.FINANCE_READ);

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

  const attendanceMesh = useMemo(() => {
    if (!timeEntries || !leaves) return [];
    
    // Generate last 14 days for clinical attendance oversight
    const end = startOfDay(new Date());
    const start = subDays(end, 13);
    const interval = eachDayOfInterval({ start, end }).reverse();

    return interval.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayEntries = timeEntries.filter(e => e.date === dayStr);
      const totalSeconds = dayEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);
      const approvedLeave = leaves.find(l => 
        l.status === 'APPROVED' && 
        isSameDay(day, l.startDate.toDate()) || (day >= l.startDate.toDate() && day <= l.endDate.toDate())
      );

      let status: 'PRESENT' | 'LEAVE' | 'ABSENT' | 'WEEKEND' = 'ABSENT';
      if (isWeekend(day)) status = 'WEEKEND';
      else if (approvedLeave) status = 'LEAVE';
      else if (totalSeconds > 0) status = 'PRESENT';

      return {
        date: day,
        status,
        totalSeconds,
        isOvertime: totalSeconds > 28800, // > 8h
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
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'attendance', label: 'Attendance', icon: HeartPulse },
    { id: 'leave', label: 'Leave', icon: Calendar },
    { id: 'timesheets', label: 'Timesheets', icon: Timer },
    { id: 'performance', label: 'Performance', icon: Award },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'compensation', label: 'Compensation', icon: Wallet, restricted: !canSeeCompensation },
    { id: 'onboarding', label: 'Onboarding', icon: UserCheck },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  const totalTrackedSeconds = timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0);

  return (
    <div className="space-y-12 pb-32">
      {/* Identity Header Node */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="flex items-center gap-8">
          <Avatar className="h-28 w-28 border-4 border-background shadow-2xl rounded-[2.5rem]">
            <AvatarImage src={staffMember?.photoURL} />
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
                status={hrProfile.contractStatus === 'ACTIVE' ? 'success' : 'error'} 
                label={hrProfile.contractStatus} 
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
          <GlassButton className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <MoreVertical className="w-4 h-4" /> Operations Hub
          </GlassButton>
        </div>
      </div>

      {/* Navigation Mesh */}
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2.5rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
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

        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <GlassCard className="p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Onboarding Progress</p>
                <p className="text-xl font-black">{hrProfile.onboardingStatus.replace(/_/g, ' ')}</p>
              </div>
              <Progress value={hrProfile.onboardingStatus === 'COMPLETED' ? 100 : 40} className="h-1.5" />
              <div className="flex items-center gap-2 pt-4">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-black uppercase opacity-60">Identity Stabilized</span>
              </div>
            </GlassCard>

            <GlassCard className="p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Temporal Throughput</p>
                <p className="text-xl font-black">
                  {Math.round(totalTrackedSeconds / 3600)}h Logged
                </p>
              </div>
              <div className="flex items-center gap-2 pt-4">
                <Timer className="w-4 h-4 text-accent" />
                <span className="text-[10px] font-black uppercase opacity-60">Working Hours: {hrProfile.workingHoursPerWeek}h/wk</span>
              </div>
            </GlassCard>

            <GlassCard className="p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Registry Status</p>
                <p className="text-xl font-black">{hrProfile.contractStatus}</p>
              </div>
              <div className="flex items-center gap-2 pt-4">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-[10px] font-black uppercase opacity-60">Contract Active</span>
              </div>
            </GlassCard>
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <GlassCard className="p-6 bg-primary/5">
                 <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">Consistency Rate</p>
                 <p className="text-3xl font-black">94%</p>
                 <div className="flex items-center gap-2 mt-4 text-[9px] font-bold text-muted-foreground uppercase">
                    <TrendingUp className="w-3 h-3 text-green-500" /> +2% vs Prev
                 </div>
              </GlassCard>
              <GlassCard className="p-6">
                 <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Active Overtime</p>
                 <p className="text-3xl font-black text-orange-500">{attendanceMesh.filter(d => d.isOvertime).length} Cycles</p>
                 <p className="text-[9px] font-bold text-muted-foreground uppercase mt-4">Last 14 Operational Days</p>
              </GlassCard>
              <GlassCard className="p-6">
                 <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Corrected Nodes</p>
                 <p className="text-3xl font-black text-accent">{attendanceMesh.filter(d => d.hasCorrection).length}</p>
                 <p className="text-[9px] font-bold text-muted-foreground uppercase mt-4">Manual Registry Overrides</p>
              </GlassCard>
           </div>

           <Card className="border-none glass-card overflow-hidden">
              <CardHeader className="p-8 border-b border-border/30">
                 <CardTitle className="text-xl font-black tracking-tight flex items-center gap-3">
                    <HeartPulse className="w-6 h-6 text-primary" /> Integrated Attendance Ledger
                 </CardTitle>
                 <CardDescription className="font-medium mt-1">Forensic cross-mesh synchronization of time tracking and leave registries.</CardDescription>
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
                          {attendanceMesh.map((day, i) => {
                             const hours = (day.totalSeconds / 3600).toFixed(2);
                             return (
                               <tr key={i} className={cn("hover:bg-secondary/5 transition-all", day.status === 'WEEKEND' && "bg-secondary/[0.02] opacity-40")}>
                                  <td className="p-6">
                                     <div>
                                        <p className="font-bold text-sm">{format(day.date, 'EEEE, MMM dd')}</p>
                                        <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-40">Registry Cycle</p>
                                     </div>
                                  </td>
                                  <td className="p-6">
                                     <div className="flex items-center gap-3">
                                        <StatusIndicator 
                                          status={day.status === 'PRESENT' ? 'success' : day.status === 'LEAVE' ? 'info' : 'pending'} 
                                          label={day.status} 
                                        />
                                        {day.leaveType && <Badge variant="outline" className="text-[7px]">{day.leaveType}</Badge>}
                                     </div>
                                  </td>
                                  <td className="p-6">
                                     <div className="flex items-center gap-4">
                                        <span className={cn("text-lg font-black", day.isOvertime ? "text-orange-500" : "text-foreground")}>{hours}h</span>
                                        {day.isOvertime && <Badge variant="warning" className="text-[7px] px-1.5 h-4">OVERTIME</Badge>}
                                     </div>
                                  </td>
                                  <td className="p-6 text-right">
                                     <div className="flex justify-end gap-2">
                                        {day.hasCorrection && (
                                          <div className="p-2 bg-accent/10 border border-accent/20 rounded-xl group relative cursor-help">
                                             <FileEdit className="w-4 h-4 text-accent" />
                                             <div className="absolute right-0 bottom-full mb-2 w-48 p-4 glass-card rounded-2xl hidden group-hover:block z-50 border-accent/20">
                                                <p className="text-[9px] font-black uppercase text-accent mb-2">Forensic Correction</p>
                                                <p className="text-[10px] font-medium leading-relaxed text-left">This node includes an audited manual time correction.</p>
                                             </div>
                                          </div>
                                        )}
                                        {day.status === 'PRESENT' && <CheckCircle2 className="w-5 h-5 text-green-500 opacity-60" />}
                                        {day.status === 'ABSENT' && !isWeekend(day.date) && <BadgeAlert className="w-5 h-5 text-destructive animate-pulse" />}
                                     </div>
                                  </td>
                               </tr>
                             );
                          })}
                       </tbody>
                    </table>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="leave" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {['ANNUAL', 'SICK', 'PERSONAL'].map(type => (
                <GlassCard key={type} className="p-6">
                   <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">{type} Balance</p>
                   <p className="text-3xl font-black">{hrProfile.leaveBalances?.[type] || 0}d</p>
                </GlassCard>
              ))}
              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex flex-col justify-center">
                 <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">Leave Policy</p>
                 <p className="font-bold text-sm">{hrProfile.leavePolicyId}</p>
              </div>
           </div>

           <Card className="border-none glass-card overflow-hidden">
              <table className="w-full text-left">
                 <thead className="bg-secondary/5 border-b border-border/30">
                    <tr>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Period</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Days</th>
                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                       <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Decision</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-border/20">
                    {leaves.length === 0 ? (
                      <tr><td colSpan={5} className="p-12 text-center text-xs font-black uppercase text-muted-foreground">No leave records synchronized.</td></tr>
                    ) : (
                      leaves.map((l: any) => (
                        <tr key={l.id} className="hover:bg-secondary/5 transition-all">
                           <td className="p-6">
                              <Badge variant="outline" className="text-[9px] font-black tracking-widest border-primary/20 text-primary">{l.type}</Badge>
                           </td>
                           <td className="p-6 text-xs font-bold">
                              {format(l.startDate.toDate(), 'MMM dd')} - {format(l.endDate.toDate(), 'MMM dd, yyyy')}
                           </td>
                           <td className="p-6 text-sm font-black">{l.totalDays}d</td>
                           <td className="p-6"><StatusIndicator status={l.status === 'APPROVED' ? 'success' : l.status === 'REJECTED' ? 'error' : 'pending'} label={l.status} /></td>
                           <td className="p-6 text-right">
                              {l.status === 'PENDING' ? (
                                <Button size="sm" onClick={() => { setSelectedLeave(l); setIsAdjudicateOpen(true); }} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest">
                                   Adjudicate
                                </Button>
                              ) : (
                                <span className="text-[8px] font-black uppercase opacity-40">Stabilized</span>
                              )}
                           </td>
                        </tr>
                      ))
                    )}
                 </tbody>
              </table>
           </Card>
        </TabsContent>

        <TabsContent value="timesheets" className="animate-fade-in-up space-y-8">
           <Card className="border-none glass-card overflow-hidden">
              <CardHeader className="p-8 border-b border-border/30">
                 <CardTitle className="text-xl font-black tracking-tight flex items-center gap-3">
                    <Timer className="w-6 h-6 text-primary" /> Temporal Registry Nodes
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-secondary/5 border-b border-border/30">
                          <tr>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Date</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mission Link / Task</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                             <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Intensity</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-border/20">
                          {timeEntries.length === 0 ? (
                            <tr><td colSpan={4} className="p-12 text-center text-xs font-black uppercase text-muted-foreground">No time entries recorded for this identity.</td></tr>
                          ) : (
                            timeEntries.slice(0, 30).map((entry: any) => {
                              const task = tasks.find(t => t.id === entry.taskId);
                              const project = projects.find(p => p.id === entry.projectId);
                              return (
                                <tr key={entry.id} className="hover:bg-secondary/5 transition-all">
                                   <td className="p-6 font-bold text-xs">{format(new Date(entry.date), 'MMM dd, yyyy')}</td>
                                   <td className="p-6">
                                      <div>
                                         <p className="font-bold text-sm">{task?.title || 'Unknown Mission Task'}</p>
                                         <p className="text-[9px] font-black uppercase tracking-widest text-primary mt-1">{project?.title || 'Standalone'}</p>
                                      </div>
                                   </td>
                                   <td className="p-6">
                                      <div className="flex items-center gap-3">
                                         <StatusIndicator status={entry.status === 'RUNNING' ? 'success' : 'pending'} label={entry.status} />
                                         {entry.isManual && <Badge variant="outline" className="text-[7px] border-accent text-accent">AUDITED</Badge>}
                                      </div>
                                   </td>
                                   <td className="p-6 text-right font-black text-lg">
                                      {(entry.totalSeconds / 3600).toFixed(2)}h
                                   </td>
                                </tr>
                              );
                            })
                          )}
                       </tbody>
                    </table>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        {/* Adjudication Dialog */}
        <Dialog open={isAdjudicateOpen} onOpenChange={setIsAdjudicateOpen}>
          <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
               <DialogTitle className="text-3xl font-black tracking-tight text-center">Leave Adjudication</DialogTitle>
               <DialogDescription className="text-lg font-medium text-center">Review parameters for {selectedLeave?.employeeName}'s absence request.</DialogDescription>
            </DialogHeader>
            <div className="py-8 space-y-6">
               <div className="p-6 bg-secondary/10 rounded-2xl border border-border/50">
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest mb-4">
                     <span className="text-muted-foreground">Type: {selectedLeave?.type}</span>
                     <span className="text-primary">{selectedLeave?.totalDays} Days</span>
                  </div>
                  <p className="text-sm font-medium italic opacity-80 text-center">"{selectedLeave?.reason}"</p>
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Adjudication Narrative</Label>
                  <Textarea 
                    placeholder="Provide feedback node for employee..." 
                    value={reviewNote}
                    onChange={e => setReviewNote(e.target.value)}
                  />
               </div>
            </div>
            <DialogFooter className="gap-3">
               <Button variant="ghost" onClick={() => setIsAdjudicateOpen(false)} className="flex-1">Abort</Button>
               <Button variant="destructive" onClick={() => handleReview('REJECT')} disabled={isProcessing} className="flex-1">
                  <ThumbsDown className="w-4 h-4 mr-2" /> Reject
               </Button>
               <Button onClick={() => handleReview('APPROVE')} disabled={isProcessing} className="bg-green-500 hover:bg-green-600 flex-1">
                  <ThumbsUp className="w-4 h-4 mr-2" /> Approve
               </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Other Tabs Fallback */}
        {['employment', 'performance', 'documents', 'compensation', 'onboarding', 'activity'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
            <EmptyState 
              icon={tid === 'employment' ? Briefcase : tid === 'performance' ? Award : tid === 'documents' ? FileText : tid === 'compensation' ? Wallet : tid === 'onboarding' ? UserCheck : Activity} 
              title={`${tid.toUpperCase()} Node Quiescent`} 
              description={`The ${tid} registry for this identity node is currently in the initial stabilization phase.`} 
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Registry Footer */}
      <div className="pt-20 text-center space-y-4 opacity-30">
        <p className="text-[8px] font-black uppercase tracking-[0.5em] px-4">
          APN-HR-REGISTRY-V8 • IMMUTABLE IDENTITY SYNC • NODE 01
        </p>
        <div className="flex items-center justify-center gap-6">
          <div className="h-[1px] w-24 bg-border" />
          <ShieldHalf className="w-5 h-5" />
          <div className="h-[1px] w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
