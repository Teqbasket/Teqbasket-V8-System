
'use client';

import React from 'react';
import { 
  Briefcase, 
  Layers, 
  Plus, 
  Search, 
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  MoreVertical,
  Calendar,
  Users,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { generateAPNId } from '@/lib/id-generator';

const mockProjects = [
  { id: 1, name: 'Global ERP Infrastructure', client: 'Nexus Corp', progress: 75, status: 'Active', team: 6, deadline: 'Dec 12, 2025', serial: 882 },
  { id: 2, name: 'Fintech Mobile Interface', client: 'Apex Finance', progress: 32, status: 'At Risk', team: 4, deadline: 'Oct 05, 2025', serial: 914, risk: true },
  { id: 3, name: 'Hyper-Scale Commerce', client: 'RetailFlow', progress: 95, status: 'Testing', team: 8, deadline: 'Nov 20, 2025', serial: 765 },
  { id: 4, name: 'Blockchain Asset Vault', client: 'Crypta Inc', progress: 12, status: 'Onboarding', team: 3, deadline: 'Jan 15, 2026', serial: 991 },
];

export default function ProjectDesk() {
  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Project Desk
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Central orchestration for active production nodes and delivery pipelines.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl soft-shadow group">
            <Filter className="w-4 h-4 mr-2 text-primary" />
            Mesh Filter
          </button>
          <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25">
            <Plus className="w-5 h-5" />
            Initiate Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Operational Nodes', value: '12', icon: Layers, color: 'text-primary' },
          { label: 'Pending Delivery', value: '4', icon: Clock, color: 'text-orange-500' },
          { label: 'Stabilized Nodes', value: '104', icon: CheckCircle2, color: 'text-green-500' },
          { label: 'Risk Telemetry', value: '1', icon: AlertCircle, color: 'text-destructive' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none glass-card p-6">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-xl bg-background border border-border/50", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-black tracking-tighter">{stat.value}</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {mockProjects.map((project) => (
          <Card key={project.id} className="border-none glass-card hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
            {project.risk && (
              <div className="absolute top-0 right-0 p-4">
                <div className="flex items-center gap-2 bg-destructive/10 text-destructive px-3 py-1.5 rounded-full border border-destructive/20 animate-pulse">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Risk Node Detected</span>
                </div>
              </div>
            )}
            <CardHeader className="p-10 pb-4">
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">
                    {generateAPNId('PRJ', project.serial)}
                  </p>
                  <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">
                    {project.name}
                  </CardTitle>
                </div>
                <button className="p-2 rounded-xl hover:bg-secondary/50 transition-all opacity-0 group-hover:opacity-100">
                  <MoreVertical className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-6 mt-2">
                <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Briefcase className="w-4 h-4 text-primary" />
                  {project.client}
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Users className="w-4 h-4 text-accent" />
                  {project.team} Nodes
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  {project.deadline}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-10 pt-6">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <p className="text-[11px] font-black uppercase tracking-widest text-primary">Propagation Status</p>
                  <p className="text-xl font-black tracking-tighter">{project.progress}%</p>
                </div>
                <div className="h-4 w-full bg-secondary/30 rounded-full overflow-hidden p-0.5 border border-border/30">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-1000 ease-in-out shadow-lg",
                      project.risk ? 'bg-destructive' : 'bg-primary'
                    )} 
                    style={{ width: `${project.progress}%` }} 
                  />
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-border/20 flex items-center justify-between">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-secondary/80 flex items-center justify-center text-[10px] font-bold">
                      SM
                    </div>
                  ))}
                  <div className="w-10 h-10 rounded-full border-2 border-background bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">
                    +{project.team - 3}
                  </div>
                </div>
                <button className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all">
                  Open Control Node <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
