
'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Layers, 
  Plus, 
  Search, 
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Users,
  ArrowRight,
  Loader2,
  DollarSign,
  FileText,
  Zap,
  ShieldCheck,
  Monitor,
  Smartphone,
  Code,
  Activity,
  MessageSquare,
  ClipboardCheck,
  CreditCard,
  Paperclip,
  GitBranch,
  Settings,
  MoreVertical,
  ChevronRight,
  ExternalLink,
  History,
  FileSignature
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  
  // High-Fidelity Data Synchronization
  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: staff } = useQueryMesh<any>('staff_members');
  const { data: activity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);

  if (projectLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Production Node...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <EmptyState 
        icon={Layers}
        title="Production Node Not Found"
        description="The requested project registry entry does not exist or has been clinically purged from the mesh."
        actionLabel="Return to Project Desk"
        onAction={() => router.push('/dashboard/projects')}
      />
    );
  }

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'files', label: 'Files', icon: Paperclip },
    { id: 'blueprint', label: 'Blueprint', icon: Code },
    { id: 'desktop', label: 'Desktop View', icon: Monitor },
    { id: 'mobile', label: 'Mobile View', icon: Smartphone },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'agreement', label: 'Agreement', icon: FileSignature },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'changes', label: 'Changes', icon: GitBranch },
    { id: 'devops', label: 'DevOps', icon: Zap },
    { id: 'activity', label: 'Activity', icon: History },
    { id: 'completion', label: 'Completion', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Header Node */}
      <div className="flex flex-col gap-8">
        <button 
          onClick={() => router.back()}
          className="w-fit flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Project Desk
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                {project.displayId}
              </span>
              <StatusIndicator 
                status={project.status === 'ACTIVE' ? 'success' : project.status === 'PLANNING' ? 'pending' : 'info'} 
                label={project.status} 
              />
              <ProjectHealthIndicator project={project} />
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
              {project.title}
            </h1>
            <p className="text-muted-foreground text-lg font-medium flex items-center gap-2">
              <span className="font-black uppercase text-[10px] tracking-widest opacity-60">Entity Node:</span>
              <span className="text-primary font-bold">{client?.company || 'Resolving...'}</span>
            </p>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
              <Settings className="w-4 h-4" /> Node Config
            </Button>
            <Button className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/20">
              <Zap className="w-4 h-4" /> Operations
            </Button>
          </div>
        </div>
      </div>

      {/* Main Orchestration Mesh */}
      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {tabItems.map(item => (
            <TabsTrigger 
              key={item.id} 
              value={item.id} 
              className="px-5 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <ProjectHealthIndicator project={project} showExplanation />
              
              <Card className="border-none glass-card p-10 space-y-8">
                <div className="space-y-6">
                  <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Mission Narrative
                  </h3>
                  <p className="text-muted-foreground font-medium text-lg leading-relaxed">
                    {project.description || "No mission narrative established for this production node."}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-border/20">
                  <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Team Execution Mesh</h4>
                    <div className="space-y-4">
                      {project.team?.length > 0 ? project.team.map((uid: string) => {
                        const m = staff.find((s: any) => s.uid === uid);
                        return (
                          <div key={uid} className="flex items-center gap-4 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                            <Avatar className="h-10 w-10 border border-primary/20">
                              <AvatarFallback className="font-bold text-xs">{m?.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-sm">{m?.name || 'Assigned Node'}</p>
                              <p className="text-[9px] font-black uppercase tracking-widest text-primary/70">{m?.designation || 'Specialist'}</p>
                            </div>
                          </div>
                        );
                      }) : <p className="text-xs font-bold text-muted-foreground italic">No personnel assigned to this node.</p>}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Production Telemetry</h4>
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Current Progress</span>
                          <span className="text-xl font-black">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} className="h-3" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                          <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">Target Date</p>
                          <p className="text-xs font-bold">{project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'TBD'}</p>
                        </div>
                        <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                          <p className="text-[9px] font-black uppercase tracking-widest text-accent mb-1">Priority Node</p>
                          <p className="text-xs font-bold">{project.priority}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border-none glass-card p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Monitor className="w-5 h-5 text-primary" />
                    </div>
                    <h4 className="font-black uppercase tracking-widest text-xs">Desktop Node</h4>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Internal preview access for workstation environments.</p>
                  <Button variant="outline" className="w-full rounded-xl text-[10px] uppercase font-black tracking-widest h-10">Launch Preview</Button>
                </Card>
                <Card className="border-none glass-card p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-accent" />
                    </div>
                    <h4 className="font-black uppercase tracking-widest text-xs">Mobile Node</h4>
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Internal preview access for cellular environments.</p>
                  <Button variant="outline" className="w-full rounded-xl text-[10px] uppercase font-black tracking-widest h-10">Launch Preview</Button>
                </Card>
              </div>
            </div>

            <div className="space-y-8">
              <Card className="border-none glass-card bg-primary text-primary-foreground p-10 space-y-6 shadow-2xl shadow-primary/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Node Status
                </h4>
                <div className="space-y-6">
                  <div className="flex justify-between border-b border-white/10 pb-4">
                    <span className="text-[10px] font-black uppercase opacity-60">Status Phase</span>
                    <span className="text-sm font-black">{project.status}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/10 pb-4">
                    <span className="text-[10px] font-black uppercase opacity-60">Capital Node</span>
                    <span className="text-sm font-black">${project.cost?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[10px] font-black uppercase opacity-60">Personnel</span>
                    <span className="text-sm font-black">{project.team?.length || 0} Nodes</span>
                  </div>
                </div>
                <Button variant="glass" className="w-full mt-4 h-12 font-black uppercase tracking-widest text-[10px]">Generate Telemetry Report</Button>
              </Card>

              <Card className="border-none glass-card p-10 space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Strategic Blueprint</h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                    <Code className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs font-bold">Tech Stack Mesh</p>
                      <p className="text-[9px] font-medium text-muted-foreground">V8 Runtime • Edge Propagation</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                    <ShieldCheck className="w-5 h-5 text-accent" />
                    <div>
                      <p className="text-xs font-bold">Security Audit</p>
                      <p className="text-[9px] font-medium text-muted-foreground">AES-256 Validated</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="blueprint" className="animate-fade-in-up">
          <Card className="border-none glass-card p-12 space-y-8">
             <div className="space-y-4">
                <h3 className="text-3xl font-black tracking-tight">Technical Blueprint</h3>
                <p className="text-muted-foreground font-medium">System architecture and logic definitions for {project.displayId}.</p>
             </div>
             <div className="p-8 bg-secondary/10 rounded-[2rem] font-mono text-sm leading-relaxed border border-border/50">
                {project.blueprint || "No technical blueprint has been stabilized for this production node."}
             </div>
          </Card>
        </TabsContent>

        <TabsContent value="desktop" className="animate-fade-in-up">
           <div className="aspect-video w-full bg-secondary/20 rounded-[3rem] border-8 border-background shadow-2xl flex flex-col items-center justify-center space-y-6 overflow-hidden">
              <Monitor className="w-24 h-24 text-muted-foreground/20" />
              <div className="text-center space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Desktop Preview Node</p>
                <p className="text-xs font-medium text-muted-foreground/60">Registry URL: {project.desktopPreviewUrl || 'Pending Propagation'}</p>
              </div>
              <Button disabled variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px]">
                 <ExternalLink className="w-3.5 h-3.5" /> Initialize External Mesh
              </Button>
           </div>
        </TabsContent>

        <TabsContent value="mobile" className="animate-fade-in-up">
           <div className="max-w-sm mx-auto aspect-[9/19] bg-secondary/20 rounded-[4rem] border-8 border-background shadow-2xl flex flex-col items-center justify-center space-y-6 overflow-hidden">
              <Smartphone className="w-20 h-20 text-muted-foreground/20" />
              <div className="text-center space-y-2 px-8">
                <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Mobile Preview Node</p>
                <p className="text-xs font-medium text-muted-foreground/60">Target: {project.mobilePreviewUrl || 'Pending'}</p>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up">
          <Card className="border-none glass-card overflow-hidden">
             <div className="p-10 border-b border-border/20 bg-secondary/10 flex justify-between items-center">
                <h3 className="text-xl font-black uppercase tracking-widest">Forensic Activity Ledger</h3>
                <Badge variant="outline">{activity.length} Events Captured</Badge>
             </div>
             <div className="divide-y divide-border/20">
                {activity.length > 0 ? activity.map((event: any) => (
                  <div key={event.id} className="p-8 hover:bg-secondary/5 transition-all flex items-start gap-6">
                    <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10 mt-1">
                      <History className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-1 flex-1">
                       <div className="flex justify-between items-start">
                          <p className="font-bold text-lg">{event.action.replace(/_/g, ' ')}</p>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            {format(event.createdAt.toDate(), 'MMM dd, HH:mm')}
                          </span>
                       </div>
                       <p className="text-sm text-muted-foreground font-medium">Actor: {event.actorEmail}</p>
                       <p className="text-[10px] font-mono text-primary/70 mt-2">{event.displayId}</p>
                    </div>
                  </div>
                )) : (
                  <div className="p-20 text-center text-muted-foreground font-black uppercase tracking-widest text-xs">No forensic events stabilized.</div>
                )}
             </div>
          </Card>
        </TabsContent>

        {/* Fallback for other tabs */}
        {tabItems.filter(t => !['overview', 'blueprint', 'desktop', 'mobile', 'activity'].includes(t.id)).map(item => (
          <TabsContent key={item.id} value={item.id} className="animate-fade-in-up">
            <EmptyState 
              icon={item.icon}
              title={`${item.label} Mesh`}
              description={`The ${item.label.toLowerCase()} orchestration node is currently being stabilized within the ecosystem.`}
              actionLabel={`Initialize ${item.label}`}
              onAction={() => {}}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
