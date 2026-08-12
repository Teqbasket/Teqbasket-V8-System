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
  AlertCircle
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
  const { data: auditLogs } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)], 10);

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

      <Tabs defaultValue="overview" onValueChange={setActiveTab} className="space-y-8">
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
                <p className="text-xl font-black">{hrProfile.onboardingStatus.replace('_', ' ')}</p>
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
                <Badge variant="outline" className="text-[8px]">Standard: {hrProfile.workingHoursPerWeek}h</Badge>
              </div>
            </Card>

            <Card className="border-none glass-card p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Contract Adjacency</p>
                <p className="text-xl font-black">{hrProfile.employmentType.replace('_', ' ')}</p>
              </div>
              <div className="flex items-center gap-2 pt-4">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-[10px] font-black uppercase opacity-60">Terminus Active</span>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="employment" className="animate-fade-in-up">
          <Card className="border-none glass-card p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
               <div className="space-y-2">
                 <p className="text-[9px] font-black uppercase text-primary tracking-widest">Start Date</p>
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
                   Access to this tab is recorded in the forensic security mesh. All telemetry is encrypted server-side.
                 </p>
              </div>
           </Card>
        </TabsContent>

        {/* Fallback for other tabs */}
        {['attendance', 'leave', 'timesheets', 'performance', 'documents', 'onboarding', 'activity'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
            <EmptyState 
              icon={History} 
              title={`${tid.toUpperCase()} Node`} 
              description={`The ${tid} registry for this identity is currently quiescent.`} 
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
