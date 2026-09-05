'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { 
  ClipboardList, 
  Search, 
  Loader2, 
  Briefcase, 
  Users, 
  Target, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  ArrowUpRight,
  Zap,
  Info,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Onboarding Command Center
 * Orchestrates initial client engagement and technical discovery cycles.
 */

const ONBOARDING_STAGES = [
  { id: 'PLANNING', label: 'Initial Planning', icon: Target, color: 'text-primary' },
  { id: 'APPROVED', label: 'Mission Approved', icon: CheckCircle2, color: 'text-green-500' },
  { id: 'TEAM_ASSIGNMENT', label: 'Staff Selection', icon: Users, color: 'text-accent' },
  { id: 'READINESS', label: 'Technical Readiness', icon: ClipboardCheck, color: 'text-orange-500' },
];

export default function OnboardingHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const isClient = profile?.roles?.includes('CLIENT');

  // Registry Constraints: Focus on early-lifecycle projects
  const onboardingConstraints = useMemo(() => [
    where('status', 'in', ['PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS']),
    where('isDeleted', '==', false)
  ], []);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', onboardingConstraints, 100, permissionsLoaded);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded);

  const stats = useMemo(() => {
    return {
      total: projects.length,
      planning: projects.filter(p => p.status === 'PLANNING').length,
      ready: projects.filter(p => p.status === 'READINESS').length,
      teamPending: projects.filter(p => !p.team || p.team.length === 0).length,
    };
  }, [projects]);

  const filteredNodes = useMemo(() => {
    return projects.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  if (!permissionsLoaded || loadingProjects || loadingClients) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Synchronizing Onboarding Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Onboarding Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrating technical discovery and mission initialization cycles.
          </p>
        </div>
      </div>

      {/* Telemetry Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5">
           <Layers className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.total}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Onboarding Nodes</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Target className="w-8 h-8 text-accent mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.planning}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Initial Planning</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Users className="w-8 h-8 text-orange-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.teamPending}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Staff Assignment Required</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Zap className="w-8 h-8 text-green-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.ready}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Technical Readiness</p>
        </Card>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full lg:max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Onboarding Registry..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {filteredNodes.length === 0 ? (
          <EmptyState 
            icon={ClipboardList} 
            title="Registry Quiescent" 
            description="No clients or projects are currently in the onboarding mesh." 
          />
        ) : (
          filteredNodes.map((project) => {
            const clientNode = clients.find(c => c.id === project.clientId);
            const stageIndex = ONBOARDING_STAGES.findIndex(s => s.id === project.status);
            const readinessProgress = ((stageIndex + 1) / ONBOARDING_STAGES.length) * 100;

            return (
              <Card key={project.id} className="border-none glass-card group hover:bg-primary/[0.02] transition-all duration-500 overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="flex items-center gap-8 flex-1 min-w-0">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                         <Building2 className="w-8 h-8 text-primary" />
                      </div>
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center gap-3">
                           <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate uppercase">{project.title}</h3>
                           <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{project.displayId}</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                           <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5" /> {clientNode?.company || 'Resolving Entity...'}</span>
                           <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Initialized: {format(project.createdAt.toDate(), 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full lg:w-96 space-y-4">
                       <div className="flex justify-between items-end">
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Readiness Mesh</p>
                          <p className="text-sm font-black">{Math.round(readinessProgress)}%</p>
                       </div>
                       <Progress value={readinessProgress} className="h-1.5" />
                       <div className="flex justify-between items-center text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                          <span>Stage: {project.status.replace(/_/g, ' ')}</span>
                          <StatusIndicator status={project.status} label={project.status} showDot={false} />
                       </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                       <Link href={`/dashboard/projects/${project.id}`}>
                          <Button className="h-12 px-8 rounded-2xl gap-3 shadow-xl bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest">
                             Manage Discovery <ArrowUpRight className="w-4 h-4" />
                          </Button>
                       </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <div className="flex items-center justify-center gap-6">
            <div className="h-[1px] w-24 bg-border" />
            <ShieldCheck className="w-6 h-6 text-primary" />
            <div className="h-[1px] w-24 bg-border" />
         </div>
         <p className="text-[8px] font-black uppercase tracking-[0.5em] px-4">
            APN-ONBOARDING-MESH • REGISTRY STABILIZATION NODE • V8 COMMAND
         </p>
      </div>
    </div>
  );
}
