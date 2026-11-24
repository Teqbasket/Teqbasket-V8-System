'use client';

import React, { useMemo, useState, useEffect } from 'react';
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
  ArrowRight,
  Zap,
  Info,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  AlertCircle,
  FileText,
  BadgeCheck,
  Phone,
  Mail,
  CreditCard,
  X,
  Plus,
  Lock,
  Globe,
  Activity,
  History,
  Smartphone,
  Palette,
  ShoppingCart,
  Copy,
  ListTodo,
  Terminal,
  ExternalLink,
  RotateCcw,
  FileSignature
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { updateProjectOnboardingChecklist } from '@/app/actions/project-management';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';

const ICON_MAP: Record<string, any> = {
  Building2, FileText, ImageIcon: FileText, ListTodo, Palette, Mail, Globe, ShoppingCart, Layers, Lock, BadgeCheck, ClipboardList, FileSignature
};

function OnboardingActivityMesh({ projectId, clientId }: { projectId: string; clientId: string }) {
  // TECHNICAL STABILIZATION: Removed server-side orderBy to prevent index requirement for IN query
  const constraints = useMemo(() => [
    where('resourceId', 'in', [projectId, clientId])
  ], [projectId, clientId]);

  const { data: logs, loading } = useQueryMesh<any>('auditLogs', constraints, 20);

  // Client-side sort for absolute stability across all document states
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
      const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
      return db.getTime() - da.getTime();
    }).slice(0, 5);
  }, [logs]);

  if (loading) return <div className="flex justify-center p-6"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>;
  if (sortedLogs.length === 0) return <p className="text-[10px] font-bold text-muted-foreground uppercase text-center py-4 italic opacity-40">No activity found.</p>;

  return (
    <div className="space-y-3">
      {sortedLogs.map((log: any) => (
        <div className="flex gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/30 group hover:border-primary/20 transition-all" key={log.id}>
          <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50 shrink-0">
             <Activity className="w-4 h-4 text-primary/60" />
          </div>
          <div className="min-w-0 flex-1">
             <div className="flex justify-between items-start gap-2">
                <p className="text-[10px] font-black uppercase text-primary tracking-tight truncate">{log.action?.replace(/_/g, ' ')}</p>
                <span className="text-[8px] font-bold text-muted-foreground whitespace-nowrap">{log.createdAt ? format(log.createdAt.toDate ? log.createdAt.toDate() : new Date(log.createdAt), 'HH:mm') : 'LIVE'}</span>
             </div>
             <p className="text-[11px] font-medium text-muted-foreground leading-snug line-clamp-2 mt-0.5">
                {log.actorEmail} on {log.resource}
             </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * APN Onboarding Hub - STABILIZED v1.4
 * 
 * Clinical viewport for project discovery and readiness.
 * Hardened for absolute data persistence and real-time registry sync.
 */
export default function OnboardingHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isProcessingNode, setIsProcessingNode] = useState<string | null>(null);
  
  const { user } = useUser();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const { data: requirementNodes, loading: loadingRequirements } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'REQUIREMENT'), 
      where('status', '==', 'published'), 
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  const onboardingConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile) return [where('isDeleted', '==', true)];
    
    const constraints = [
      where('status', 'in', ['PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS']),
      where('isDeleted', '==', false)
    ];

    if (!isStaffMember) {
      if (!user.email) return [where('isDeleted', '==', true)];
      constraints.push(where('clientEmail', '==', user.email));
    }

    return constraints;
  }, [isStaffMember, user?.email, user?.uid, profile, permissionsLoaded]);

  // FIXED: Changed !!id to !!user to resolve ReferenceError
  const { data: projects, loading: loadingProjects, error: projectError } = useQueryMesh<any>('projects', onboardingConstraints, 100, permissionsLoaded && !!profile && !!user);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('isDeleted', '==', false)], 500, permissionsLoaded);

  // --- REGISTRY OBSERVER EFFECT ---
  // Ensures the open detail viewport is forensicially synchronized with the live data mesh.
  useEffect(() => {
    if (selectedProject?.id) {
      const updated = projects.find(p => p.id === selectedProject.id);
      if (updated) {
        const clientNode = clients.find(c => c.id === updated.clientId);
        const agreementNode = agreements.find(a => a.projectId === updated.id && !a.isDeleted);
        setSelectedProject({
          ...updated,
          client: clientNode,
          agreement: agreementNode
        });
      }
    }
  }, [projects, clients, agreements]);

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

  const handleOpenDetail = (project: any) => {
    const clientNode = clients.find(c => c.id === project.clientId);
    const agreementNode = agreements.find(a => a.projectId === project.id && !a.isDeleted);
    setSelectedProject({
      ...project,
      client: clientNode,
      agreement: agreementNode
    });
    setIsDetailOpen(true);
  };

  const handleToggleNode = async (projectId: string, nodeKey: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    setIsProcessingNode(nodeKey);
    try {
      const result = await updateProjectOnboardingChecklist(projectId, nodeKey, nextStatus);
      if (result.success) {
        // Technical Note: Local state update is handled by the Registry Observer effect.
        toast({ title: "Registry Stabilized", description: `${nodeKey.replace(/_/g, ' ').toUpperCase()} updated.` });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessingNode(null);
    }
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const isLoading = !permissionsLoaded || loadingProjects || (isStaffMember && loadingClients) || loadingRequirements;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-6">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <ClipboardList className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Syncing Readiness Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Getting Started
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Complete these clinical steps to initialize your project mission.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5 shadow-2xl shadow-primary/5">
           <Layers className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.total}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Projects in Setup</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Target className="w-8 h-8 text-accent mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.planning}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Planning Stage</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Users className="w-8 h-8 text-orange-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.teamPending}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Team</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Zap className="w-8 h-8 text-green-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.ready}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Ready to Start</p>
        </Card>
      </div>

      {projectError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
            <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing onboarding discovery.</p>
          </div>
          {renderDiagnosticPanel(projectError)}
          <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
            <RotateCcw className="w-4 h-4" /> Retry Handshake
          </Button>
        </div>
      ) : (
        <>
          <Card className="border-none glass-card p-6">
            <div className="relative w-full lg:max-w-lg">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search setup list..." 
                className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-6">
            {filteredNodes.length === 0 ? (
              <EmptyState icon={ClipboardList} title="Empty List" description="No projects currently in the setup phase." />
            ) : (
              filteredNodes.map((project) => {
                const clientNode = clients.find(c => c.id === project.clientId);
                const agreementNode = agreements.find(a => a.projectId === project.id && !a.isDeleted);
                
                const checklist = project.onboardingChecklist || {};
                const mandatoryRequirementKeys = requirementNodes.filter((r: any) => r.metadata?.isMandatory).map((r: any) => r.metadata?.onboardingKey);
                
                // Add Agreement to local completion count
                const agreementIsComplete = agreementNode?.status === 'COMPLETED';
                const totalMandatoryNodes = mandatoryRequirementKeys.length + 1;
                const completedCount = mandatoryRequirementKeys.filter((key: string) => checklist[key] === 'COMPLETED').length + (agreementIsComplete ? 1 : 0);
                
                const progressValue = totalMandatoryNodes > 0 ? Math.round((completedCount / totalMandatoryNodes) * 100) : 100;
                
                const pendingNodes = requirementNodes
                  .filter((r: any) => r.metadata?.isMandatory && checklist[r.metadata?.onboardingKey] !== 'COMPLETED')
                  .map((r: any) => r.title.split(' ')[0]);
                
                if (!agreementIsComplete) pendingNodes.push('Agreement');

                const statusSummary = pendingNodes.length === 0 
                  ? 'Ready to Start' 
                  : `Awaiting: ${pendingNodes.slice(0, 2).join(', ')}${pendingNodes.length > 2 ? '...' : ''}`;
                
                return (
                  <Card className="border-none glass-card group hover:bg-primary/[0.02] transition-all duration-500 overflow-hidden" key={project.id}>
                    <CardContent className="p-8">
                      <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                        <div className="flex items-center gap-8 flex-1 min-w-0">
                          <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                             <Building2 className="w-8 h-8 text-primary" />
                          </div>
                          <div className="space-y-3 min-w-0 flex-1">
                            <div className="flex items-center gap-3">
                               <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate uppercase leading-none">{project.title}</h3>
                               <h2 className="text-[10px] font-black uppercase text-muted-foreground opacity-60 ml-2">{project.displayId}</h2>
                            </div>
                            <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                               <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary" /> {clientNode?.company || project.clientName || 'Partner'}</span>
                               <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Created: {project.createdAt ? format(project.createdAt.toDate ? project.createdAt.toDate() : new Date(project.createdAt), 'MMM dd, yyyy') : 'Recently'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="w-full lg:w-72 space-y-3 shrink-0 px-8 border-x border-border/10 hidden xl:block">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-[10px] font-black uppercase text-primary tracking-widest">Setup Progress</span>
                                <span className="text-xl font-black tracking-tighter text-foreground">{progressValue}%</span>
                            </div>
                            <Progress value={progressValue} className="h-1.5 bg-primary/10" />
                            <p className={cn(
                              "text-[9px] font-bold uppercase tracking-widest truncate transition-colors duration-500",
                              progressValue === 100 ? "text-green-500" : "text-muted-foreground"
                            )}>
                               {statusSummary}
                            </p>
                        </div>

                        <div className="flex items-center gap-6">
                           <StatusIndicator label={project.status} status={project.status} />
                           <Button 
                            className="h-12 px-6 rounded-2xl gap-3 font-black uppercase text-[10px] tracking-widest border border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                            onClick={() => handleOpenDetail(project)}
                            variant="ghost" 
                           >
                              Details <Info className="w-4 h-4" />
                           </Button>
                           <Link href={`/dashboard/projects/${project.id}`}>
                              <Button className="h-12 px-8 rounded-2xl gap-3 shadow-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">
                                 Open Hub <ArrowRight className="w-4 h-4" />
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
        </>
      )}

      <Dialog onOpenChange={setIsDetailOpen} open={isDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-0 overflow-hidden flex flex-col h-[90vh]">
          {selectedProject && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                 <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                       <Badge className="text-primary border-primary/20 bg-primary/5 uppercase font-black" variant="outline">{selectedProject.displayId}</Badge>
                       <StatusIndicator label={selectedProject.status} status={selectedProject.status} />
                    </div>
                    <DialogTitle className="text-4xl font-black tracking-tight leading-none">{selectedProject.title}</DialogTitle>
                    <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                       <span className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> {selectedProject.client?.company || selectedProject.clientName || 'Partner'}</span>
                       <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {selectedProject.client?.email || 'Registry Node'}</span>
                    </div>
                 </div>
                 <Button className="rounded-xl h-12 w-12" onClick={() => setIsDetailOpen(false)} size="icon" variant="ghost"><X className="w-6 h-6" /></Button>
              </header>

              <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12 border-r border-border/20">
                    
                    <div className="space-y-8">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <ClipboardList className="w-4 h-4" /> Discovery Readiness Checklist
                       </h3>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* 1. Technical Agreement Node */}
                          <button 
                            className={cn(
                              "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-300 text-left relative overflow-hidden group",
                              selectedProject.agreement?.status === 'COMPLETED' ? "bg-green-500/5 border-green-500/20" : "bg-primary/5 border-primary/20 shadow-xl"
                            )}
                            onClick={() => router.push(`/dashboard/agreements/${selectedProject.agreement?.id || ''}`)}
                          >
                             <div className={cn(
                               "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110",
                               selectedProject.agreement?.status === 'COMPLETED' ? "bg-green-500 text-white border-green-400" : "bg-primary text-white border-primary"
                             )}>
                                {selectedProject.agreement?.status === 'COMPLETED' ? <CheckCircle2 className="w-5 h-5" /> : <FileSignature className="w-5 h-5" />}
                             </div>
                             <div className="space-y-0.5 min-w-0 flex-1">
                               <span className="text-[10px] font-black uppercase tracking-widest leading-none block truncate">Service Agreement</span>
                               <p className={cn("text-[8px] font-black uppercase tracking-[0.2em]", selectedProject.agreement?.status === 'COMPLETED' ? "text-green-600" : "text-primary animate-pulse")}>
                                 {selectedProject.agreement?.status || 'AWAITING DISPATCH'}
                               </p>
                             </div>
                             <Badge className="text-[6px] border-primary/20 text-primary uppercase px-1" variant="outline">MANDATORY</Badge>
                          </button>

                          {/* 2. Requirement Registry Nodes */}
                          {requirementNodes.map((req: any) => {
                            const key = req.metadata?.onboardingKey;
                            const currentStatus = selectedProject.onboardingChecklist?.[key] || 'PENDING';
                            const isComplete = currentStatus === 'COMPLETED';
                            const Icon = ICON_MAP[req.icon] || ClipboardList;

                            return (
                              <button 
                                className={cn(
                                  "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all duration-300 text-left relative overflow-hidden group",
                                  isComplete ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-transparent hover:border-primary/20",
                                  isProcessingNode === key && "animate-pulse cursor-wait"
                                )}
                                disabled={isProcessingNode === key}
                                key={req.id} 
                                onClick={() => handleToggleNode(selectedProject.id, key, currentStatus)}
                              >
                                 <div className={cn(
                                   "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110 shadow-lg",
                                   isComplete ? "bg-green-500 text-white border-green-400" : "bg-background text-muted-foreground border-border/50"
                                 )}>
                                    {isProcessingNode === key ? <Loader2 className="w-4 h-4 animate-spin" /> : isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                                 </div>
                                 <div className="space-y-0.5 min-w-0 flex-1">
                                   <span className="text-[10px] font-black uppercase tracking-widest leading-none block truncate">{req.title}</span>
                                   <p className={cn("text-[8px] font-black uppercase tracking-[0.2em]", isComplete ? "text-green-600" : "text-muted-foreground opacity-40")}>{currentStatus}</p>
                                 </div>
                                 {req.metadata?.isMandatory && !isComplete && <Badge className="text-[6px] border-destructive/20 text-destructive uppercase px-1" variant="outline">MANDATORY</Badge>}
                              </button>
                            );
                          })}
                       </div>
                    </div>

                    <div className="space-y-6">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Zap className="w-4 h-4" /> Project Description
                       </h3>
                       <div className="bg-secondary/5 p-6 rounded-[2rem] border border-border/50 text-sm font-medium leading-relaxed text-muted-foreground italic">
                          {selectedProject.description || "No description provided."}
                       </div>
                    </div>
                 </div>

                 <div className="w-full md:w-80 bg-secondary/5 flex flex-col shrink-0">
                    <header className="p-6 border-b border-border/30 flex items-center gap-3">
                       <History className="w-4 h-4 text-primary" />
                       <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Audit Log</h3>
                    </header>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                       <OnboardingActivityMesh 
                         clientId={selectedProject.clientId} 
                         projectId={selectedProject.id} 
                       />
                    </div>
                    <footer className="p-6 pt-0">
                       <Link href={`/dashboard/projects/${selectedProject.id}`} className="w-full">
                          <Button className="w-full h-12 rounded-xl shadow-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest gap-3">
                             Open Hub <ArrowRight className="w-4 h-4" />
                          </Button>
                       </Link>
                    </footer>
                 </div>
              </div>

              <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5">
                 <Button className="px-10 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-border/50" onClick={() => setIsDetailOpen(false)} variant="ghost">Close Viewport</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • REGISTRY-DRIVEN READINESS MESH
         </p>
      </div>
    </div>
  );
}