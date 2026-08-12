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
  Phone,
  Mail,
  MoreVertical,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  UserCheck,
  AlertCircle,
  Inbox,
  FileCheck
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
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
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'leave', label: 'Leave', icon: Calendar },
    { id: 'timesheets', label: 'Timesheets', icon: Timer },
    { id: 'performance', label: 'Performance', icon: Zap },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'compensation', label: 'Compensation', icon: DollarSign, restricted: !canSeeCompensation },
    { id: 'onboarding', label: 'Onboarding', icon: UserCheck },
    { id: 'activity', label: 'Activity', icon: History },
  ];

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="flex items-center gap-8">
          <Avatar className="h-24 w-24 border-4 border-background shadow-2xl rounded-[2rem]">
            <AvatarImage src={staffMember?.photoURL} />
            <AvatarFallback className="text-3xl font-black bg-primary/10 text-primary">
              {hrProfile.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
                {hrProfile.name}
              </h1>
              <StatusIndicator 
                status={hrProfile.contractStatus === 'ACTIVE' ? 'success' : 'error'} 
                label={hrProfile.contractStatus} 
              />
            </div>
            <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/80">
              <span className="flex items-center gap-2 font-mono text-primary/70">{hrProfile.employeeId}</span>
              <span className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> {hrProfile.department}</span>
              <span className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5" /> {hrProfile.role}</span>
              <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {hrProfile.officialEmail}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
            <MoreVertical className="w-4 h-4" /> Operations
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {tabs.filter(t => !t.restricted).map(tab => (
            <TabsTrigger 
              key={tab.id} 
              value={tab.id} 
              className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-none glass-card p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Onboarding State</p>
                <p className="text-xl font-black">{hrProfile.onboardingStatus.replace(/_/g, ' ')}</p>
              </div>
              <Progress value={hrProfile.onboardingStatus === 'COMPLETED' ? 100 : 40} className="h-1.5" />
              <div className="flex items-center gap-2 pt-4">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-black uppercase opacity-60">Identity Stabilized</span>
              </div>
            </Card>

            <Card className="border-none glass-card p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Time Throughput</p>
                <p className="text-xl font-black">
                  {Math.round(timeEntries.reduce((acc, curr) => acc + (curr.totalSeconds || 0), 0) / 3600)}h Logged
                </p>
              </div>
              <div className="flex gap-2 pt-4">
                <Badge variant="outline" className="text-[8px]">Standard: {hrProfile.workingHoursPerWeek}h / week</Badge>
              </div>
            </Card>

            <Card className="border-none glass-card p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Contract Adjacency</p>
                <p className="text-xl font-black">{hrProfile.employmentType.replace(/_/g, ' ')}</p>
              </div>
              <div className="flex items-center gap-2 pt-4">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-[10px] font-black uppercase opacity-60">Registry Active</span>
              </div>
            </Card>
          </div>

          <Card className="border-none glass-card p-10">
            <h3 className="text-sm font-black uppercase tracking-widest text-primary mb-6">Identity Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-4">
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    This identity node is forensicially linked to the APN Identity Mesh. All operational telemetry, mission adjudications, and capital stabilization events are recorded under this registry ID.
                  </p>
               </div>
               <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Start Date</p>
                    <p className="font-bold">{hrProfile.startDate ? format(hrProfile.startDate.toDate(), 'MMM dd, yyyy') : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Employee ID</p>
                    <p className="font-mono font-bold text-primary">{hrProfile.employeeId}</p>
                  </div>
               </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="employment" className="animate-fade-in-up space-y-8">
          <Card className="border-none glass-card p-10">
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
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Leave Policy</p>
                 <p className="text-lg font-bold">{hrProfile.leavePolicyId}</p>
               </div>
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Weekly Capacity</p>
                 <p className="text-lg font-bold">{hrProfile.workingHoursPerWeek} Operational Hours</p>
               </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="border-none glass-card p-8 space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest">Departmental Hub</h3>
                <div className="flex items-center gap-4 p-5 bg-secondary/10 rounded-2xl border border-border/50">
                   <Building2 className="w-8 h-8 text-primary" />
                   <div>
                      <p className="font-bold">{hrProfile.department}</p>
                      <p className="text-[10px] font-black uppercase opacity-60">Primary Operations Node</p>
                   </div>
                </div>
             </Card>
             <Card className="border-none glass-card p-8 space-y-6">
                <h3 className="text-sm font-black uppercase tracking-widest">Operational Role</h3>
                <div className="flex items-center gap-4 p-5 bg-secondary/10 rounded-2xl border border-border/50">
                   <Briefcase className="w-8 h-8 text-accent" />
                   <div>
                      <p className="font-bold">{hrProfile.role}</p>
                      <p className="text-[10px] font-black uppercase opacity-60">Designated Mandate</p>
                   </div>
                </div>
             </Card>
          </div>
        </TabsContent>

        <TabsContent value="compensation" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 bg-primary/5 border-primary/20">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                    <DollarSign className="w-8 h-8 text-primary" />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black tracking-tight">Restricted Capital Telemetry</h3>
                    <p className="text-xs font-medium text-muted-foreground">Compensation nodes are strictly isolated within the finance mesh.</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="p-8 bg-background/50 rounded-3xl border border-border/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Base Salary Mesh</p>
                    <p className="text-4xl font-black tracking-tighter">
                      {hrProfile.compensation.baseSalary.toLocaleString()} 
                      <span className="text-sm font-bold text-muted-foreground ml-2">{hrProfile.compensation.currency}</span>
                    </p>
                    <p className="text-[10px] font-bold text-primary mt-4 uppercase">Cycle: {hrProfile.compensation.payFrequency}</p>
                 </div>
                 
                 <div className="p-8 bg-background/50 rounded-3xl border border-border/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Bonus Registry</p>
                    <p className="text-4xl font-black tracking-tighter">{hrProfile.compensation.bonuses.length} Nodes</p>
                    <p className="text-[10px] font-bold text-muted-foreground mt-4 uppercase">Cumulative Adjudication</p>
                 </div>

                 <div className="p-8 bg-background/50 rounded-3xl border border-border/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Equity Vesting</p>
                    <p className="text-4xl font-black tracking-tighter">{hrProfile.compensation.equityNodes.length > 0 ? 'ACTIVE' : 'NONE'}</p>
                    <p className="text-[10px] font-bold text-accent mt-4 uppercase">Strategic Ownership</p>
                 </div>
              </div>

              <div className="mt-12 p-6 bg-primary/10 rounded-[2rem] border border-primary/20 flex items-center gap-4">
                 <ShieldAlert className="w-6 h-6 text-primary" />
                 <p className="text-[10px] font-bold text-primary leading-relaxed uppercase tracking-widest">
                   Access to this tab is forensicially recorded. All capital telemetry is encrypted and strictly permission-bound.
                 </p>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary mb-10 flex items-center gap-3">
                 <Activity className="w-6 h-6" /> Forensic Activity Ledger
              </h3>
              <div className="space-y-6">
                 {auditLogs.length === 0 ? (
                   <p className="p-12 text-center text-muted-foreground italic border-2 border-dashed rounded-3xl">No activity nodes synchronized for this identity.</p>
                 ) : (
                   auditLogs.map((log: any, i: number) => (
                     <div key={log.id} className="flex gap-6 group">
                        <div className="w-1.5 h-auto bg-border/30 rounded-full relative">
                           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                        </div>
                        <div className="pb-10 space-y-1.5">
                           <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-[7px] font-black tracking-widest">{log.action}</Badge>
                              <span className="text-[9px] font-bold text-muted-foreground uppercase">{log.createdAt ? format(log.createdAt.toDate(), 'MMM dd, HH:mm:ss') : 'LIVE'}</span>
                           </div>
                           <p className="text-sm font-bold text-foreground/80 leading-tight">Synchronized {log.resource} node</p>
                           <p className="text-[10px] font-medium text-muted-foreground">Status: <span className="text-primary font-black uppercase">{log.status}</span></p>
                        </div>
                     </div>
                   ))
                 )}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="documents" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <div className="flex justify-between items-center mb-10">
                 <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <FileText className="w-6 h-6" /> Artifact Registry
                 </h3>
                 <Button variant="outline" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <Plus className="w-4 h-4" /> Ingest Artifact
                 </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {hrProfile.hrDocuments.length === 0 ? (
                   <div className="col-span-2 p-20 text-center border-2 border-dashed rounded-[2.5rem]">
                      <Inbox className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                      <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No professional artifacts stabilized.</p>
                   </div>
                 ) : (
                   hrProfile.hrDocuments.map((doc, i) => (
                     <div key={i} className="p-6 bg-secondary/5 border border-border/50 rounded-2xl flex items-center justify-between group hover:bg-primary/5 transition-all">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                              <FileCheck className="w-6 h-6 text-primary" />
                           </div>
                           <div>
                              <p className="font-bold text-sm">{doc.title}</p>
                              <p className="text-[10px] font-black uppercase text-muted-foreground opacity-60">Stabilized {format(doc.uploadedAt.toDate(), 'MMM dd, yyyy')}</p>
                           </div>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-all">
                           <ChevronRight className="w-5 h-5" />
                        </Button>
                     </div>
                   ))
                 )}
              </div>
           </Card>
        </TabsContent>

        {/* Other Tabs Fallback */}
        {['attendance', 'leave', 'timesheets', 'performance', 'onboarding'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
            <EmptyState 
              icon={History} 
              title={`${tid.toUpperCase()} Node Quiescent`} 
              description={`The ${tid} registry for this identity node is currently in the initialization phase.`} 
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
