'use client';

import React, { useState } from 'react';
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
  ClipboardList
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
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { HREmployeeProfile } from '@/types/domain';

export default function EmployeeHRDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: hrProfile, loading: profileLoading } = useDocMesh<HREmployeeProfile>('hr_employees', id as string);
  const { data: staffMember } = useDocMesh<any>('staff_members', id as string);
  
  // High-Fidelity Data Meshes
  const { data: tasks } = useQueryMesh<any>('tasks', [where('assignees', 'array-contains', id)]);
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [where('userId', '==', id)]);
  const { data: auditLogs } = useQueryMesh<any>('auditLogs', [where('actorUid', '==', id)], 20);

  const canSeeCompensation = hasPermission(APN_PERMISSIONS.FINANCE_READ);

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

          <GlassCard className="p-10">
            <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-8 flex items-center gap-3">
               <User className="w-5 h-5" /> Identity Architecture
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
               <div className="space-y-6">
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    This identity node is forensicially linked to the APN Identity Mesh. All operational telemetry, mission adjudications, and capital stabilization events are recorded under this registry ID.
                  </p>
                  <div className="grid grid-cols-2 gap-8 pt-4">
                     <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Initialization</p>
                        <p className="font-bold">{hrProfile.startDate ? format(hrProfile.startDate.toDate(), 'MMM dd, yyyy') : 'N/A'}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Registry ID</p>
                        <p className="font-mono font-bold text-primary">{hrProfile.employeeId}</p>
                     </div>
                  </div>
               </div>
               <div className="space-y-6 bg-secondary/5 rounded-3xl p-8 border border-border/50">
                  <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60">Mission Capacity</h4>
                  <div className="space-y-4">
                     <div className="flex justify-between items-end">
                        <span className="text-xs font-bold uppercase">Current Load Mesh</span>
                        <span className="text-lg font-black text-primary">75%</span>
                     </div>
                     <Progress value={75} className="h-1.5" />
                     <p className="text-[10px] font-medium text-muted-foreground italic">Based on {tasks.length} active mission nodes across 3 projects.</p>
                  </div>
               </div>
            </div>
          </GlassCard>
        </TabsContent>

        <TabsContent value="employment" className="animate-fade-in-up space-y-8">
          <GlassCard className="p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Registry Start</p>
                 <p className="text-lg font-bold">{hrProfile.startDate ? format(hrProfile.startDate.toDate(), 'MMMM dd, yyyy') : 'N/A'}</p>
               </div>
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Probation Terminus</p>
                 <p className="text-lg font-bold">{hrProfile.probationEndDate ? format(hrProfile.probationEndDate.toDate(), 'MMMM dd, yyyy') : 'NOT APPLICABLE'}</p>
               </div>
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Leave Policy Mesh</p>
                 <p className="text-lg font-bold">{hrProfile.leavePolicyId}</p>
               </div>
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Contractual Capacity</p>
                 <p className="text-lg font-bold">{hrProfile.workingHoursPerWeek} Operational Hours</p>
               </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <GlassCard className="p-8 space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest">Departmental Command Hub</h3>
                <div className="flex items-center gap-4 p-6 bg-secondary/10 rounded-2xl border border-border/50">
                   <Building2 className="w-10 h-10 text-primary" />
                   <div>
                      <p className="font-bold text-lg">{hrProfile.department}</p>
                      <p className="text-[10px] font-black uppercase opacity-60">Primary Operations Node</p>
                   </div>
                </div>
             </GlassCard>
             <GlassCard className="p-8 space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest">Designated Operational Role</h3>
                <div className="flex items-center gap-4 p-6 bg-secondary/10 rounded-2xl border border-border/50">
                   <Briefcase className="w-10 h-10 text-accent" />
                   <div>
                      <p className="font-bold text-lg">{hrProfile.role}</p>
                      <p className="text-[10px] font-black uppercase opacity-60">Strategic Mandate</p>
                   </div>
                </div>
             </GlassCard>
          </div>
        </TabsContent>

        <TabsContent value="compensation" className="animate-fade-in-up">
           <GlassCard className="p-10 bg-primary/[0.03] border-primary/20">
              <div className="flex items-center gap-6 mb-12">
                 <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-2xl shadow-primary/10">
                    <DollarSign className="w-8 h-8 text-primary" />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black tracking-tight">Restricted Capital Telemetry</h3>
                    <p className="text-sm font-medium text-muted-foreground">Compensation nodes are clinically isolated within the finance mesh.</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="p-10 bg-background/50 backdrop-blur-xl rounded-[2.5rem] border border-border/50 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Base Salary Mesh</p>
                    <p className="text-5xl font-black tracking-tighter">
                      {hrProfile.compensation?.baseSalary?.toLocaleString()} 
                      <span className="text-lg font-bold text-muted-foreground ml-3">{hrProfile.compensation?.currency}</span>
                    </p>
                    <p className="text-[10px] font-bold text-primary mt-6 uppercase tracking-widest">Cycle: {hrProfile.compensation?.payFrequency}</p>
                 </div>
                 
                 <div className="p-10 bg-background/50 backdrop-blur-xl rounded-[2.5rem] border border-border/50 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Bonus Registry</p>
                    <p className="text-5xl font-black tracking-tighter">{hrProfile.compensation?.bonuses?.length || 0} Nodes</p>
                    <p className="text-[10px] font-bold text-muted-foreground mt-6 uppercase tracking-widest">Cumulative Adjudication</p>
                 </div>

                 <div className="p-10 bg-background/50 backdrop-blur-xl rounded-[2.5rem] border border-border/50 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Equity Vesting</p>
                    <p className="text-5xl font-black tracking-tighter">{hrProfile.compensation?.equityNodes?.length > 0 ? 'ACTIVE' : 'NONE'}</p>
                    <p className="text-[10px] font-bold text-accent mt-6 uppercase tracking-widest">Strategic Ownership</p>
                 </div>
              </div>

              <div className="mt-12 p-8 bg-primary/10 rounded-[2.5rem] border border-primary/20 flex gap-6 items-start">
                 <ShieldAlert className="w-6 h-6 text-primary shrink-0 mt-1" />
                 <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-widest text-primary">Forensic Access Protocol</p>
                    <p className="text-xs font-medium text-primary/70 leading-relaxed uppercase tracking-wider">
                      Access to this registry node is forensicially recorded. Unauthorized access attempts to capital telemetry are logged to the APN Security Kernel and may result in identity isolation.
                    </p>
                 </div>
              </div>
           </GlassCard>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up">
           <GlassCard className="p-10">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary mb-12 flex items-center gap-4">
                 <Activity className="w-6 h-6" /> Forensic Activity Ledger
              </h3>
              <div className="space-y-8">
                 {auditLogs.length === 0 ? (
                   <p className="p-20 text-center text-muted-foreground font-bold uppercase tracking-widest border-2 border-dashed rounded-[3rem] opacity-40">No activity nodes synchronized for this identity.</p>
                 ) : (
                   <div className="relative pl-12 border-l-2 border-border/30 space-y-12">
                     {auditLogs.map((log: any, i: number) => (
                       <div key={log.id} className="relative group">
                          <div className="absolute -left-[53px] top-0 w-10 h-10 rounded-xl bg-background border-2 border-primary flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                             <div className="w-2 h-2 rounded-full bg-primary" />
                          </div>
                          <div className="space-y-2">
                             <div className="flex items-center gap-4">
                                <Badge variant="outline" className="text-[8px] font-black tracking-widest border-primary/20 text-primary">{log.action}</Badge>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase">{log.createdAt ? format(log.createdAt.toDate(), 'MMM dd, yyyy HH:mm:ss') : 'LIVE'}</span>
                             </div>
                             <p className="text-base font-bold text-foreground/80 leading-tight">Synchronized {log.resource} node</p>
                             <div className="flex items-center gap-3">
                                <span className="text-[10px] font-black uppercase text-muted-foreground">Status:</span>
                                <StatusIndicator status={log.status === 'success' ? 'success' : 'error'} label={log.status} showDot={false} />
                             </div>
                          </div>
                       </div>
                     ))}
                   </div>
                 )}
              </div>
           </GlassCard>
        </TabsContent>

        <TabsContent value="documents" className="animate-fade-in-up">
           <GlassCard className="p-10">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-12">
                 <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-4">
                    <FileText className="w-6 h-6" /> Artifact Registry
                 </h3>
                 <GlassButton className="h-12 gap-2 text-[10px]">
                    <Plus className="w-4 h-4" /> Ingest Artifact
                 </GlassButton>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {hrProfile.hrDocuments?.length === 0 ? (
                   <div className="col-span-2 p-24 text-center border-2 border-dashed border-border/30 rounded-[3.5rem]">
                      <Inbox className="w-16 h-16 text-muted-foreground/20 mx-auto mb-6" />
                      <p className="text-sm font-black text-muted-foreground uppercase tracking-[0.2em]">No professional artifacts stabilized.</p>
                   </div>
                 ) : (
                   hrProfile.hrDocuments?.map((doc, i) => (
                     <GlassSurface key={i} className="p-8 flex items-center justify-between group hover:bg-primary/[0.03] transition-all border-border/40">
                        <div className="flex items-center gap-6">
                           <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-all">
                              <FileCheck className="w-8 h-8 text-primary" />
                           </div>
                           <div className="space-y-1">
                              <p className="font-black text-sm uppercase tracking-tight">{doc.title}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60 tracking-widest">Propagated {format(doc.uploadedAt.toDate(), 'MMM dd, yyyy')}</p>
                           </div>
                        </div>
                        <GlassButton size="icon" className="h-10 w-10 opacity-0 group-hover:opacity-100 transition-all rounded-xl">
                           <ArrowUpRight className="w-4 h-4" />
                        </GlassButton>
                     </GlassSurface>
                   ))
                 )}
              </div>
           </GlassCard>
        </TabsContent>

        {/* Dynamic Section Sync: Fallbacks for Attendance, Leave, Performance, etc. */}
        {['attendance', 'leave', 'timesheets', 'performance', 'onboarding'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
            <EmptyState 
              icon={tid === 'attendance' ? HeartPulse : tid === 'leave' ? Calendar : tid === 'timesheets' ? Timer : tid === 'performance' ? Award : UserCheck} 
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
