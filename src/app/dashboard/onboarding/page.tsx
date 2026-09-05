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
  AlertCircle,
  FileText,
  BadgeCheck,
  Phone,
  Mail,
  CreditCard,
  X,
  Plus,
  Lock,
  Globe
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

/**
 * APN Onboarding Command Center - LINKED DISCOVERY v2.2
 * Orchestrates initial client engagement with identity-bound persistent checklists.
 */

const ONBOARDING_NODES = [
  { id: 'business_info', label: 'Business Info Received', icon: Building2 },
  { id: 'branding_assets', label: 'Branding Assets Received', icon: Layers },
  { id: 'infrastructure', label: 'Domain/Hosting Access', icon: Globe },
  { id: 'required_access', label: 'Required Access Received', icon: Lock },
  { id: 'content', label: 'Content Received', icon: FileText },
  { id: 'requirements', label: 'Requirements Confirmed', icon: BadgeCheck },
];

export default function OnboardingHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isProcessingNode, setIsProcessingNode] = useState<string | null>(null);
  
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isClient = profile?.roles?.includes('CLIENT');

  // Registry Constraints: Focus on early-lifecycle projects
  const onboardingConstraints = useMemo(() => [
    where('status', 'in', ['PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS']),
    where('isDeleted', '==', false)
  ], []);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', onboardingConstraints, 100, permissionsLoaded);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded);
  const { data: bookings } = useQueryMesh<any>('bookings', [], 100, permissionsLoaded);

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
    const bookingNode = bookings.find(b => b.displayId === project.displayId || b.id === project.bookingId);
    
    setSelectedProject({
      ...project,
      client: clientNode,
      booking: bookingNode
    });
    setIsDetailOpen(true);
  };

  const handleToggleNode = async (projectId: string, nodeKey: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    setIsProcessingNode(nodeKey);
    try {
      const result = await updateProjectOnboardingChecklist(projectId, nodeKey, nextStatus);
      if (result.success) {
        // Update local state for immediate visual feedback in the dialog
        setSelectedProject((prev: any) => ({
          ...prev,
          onboardingChecklist: {
            ...(prev.onboardingChecklist || {}),
            [nodeKey]: nextStatus
          }
        }));
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setIsProcessingNode(null);
    }
  };

  if (!permissionsLoaded || loadingProjects || loadingClients) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-6">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <ClipboardList className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
        </div>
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
        <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5 shadow-2xl shadow-primary/5">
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
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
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
            const checklist = project.onboardingChecklist || {};
            const completedCount = Object.values(checklist).filter(v => v === 'COMPLETED').length;
            const progressValue = Math.round((completedCount / ONBOARDING_NODES.length) * 100);
            
            const pendingNodes = ONBOARDING_NODES
              .filter(node => checklist[node.id] !== 'COMPLETED')
              .map(node => node.label.split(' ')[0]);
            const statusSummary = pendingNodes.length === 0 
              ? 'Mission Readiness Verified' 
              : `Awaiting: ${pendingNodes.join(', ')}`;
            
            return (
              <Card key={project.id} className="border-none glass-card group hover:bg-primary/[0.02] transition-all duration-500 overflow-hidden">
                <CardContent className="p-8">
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="flex items-center gap-8 flex-1 min-w-0">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                         <Building2 className="w-8 h-8 text-primary" />
                      </div>
                      <div className="space-y-3 min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                           <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate uppercase leading-none">{project.title}</h3>
                           <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{project.displayId}</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                           <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary" /> {clientNode?.company || 'Resolving Entity...'}</span>
                           <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {project.createdAt ? format(project.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Telemetry Node */}
                    <div className="w-full lg:w-72 space-y-3 shrink-0 px-8 border-x border-border/10 hidden xl:block">
                        <div className="flex justify-between items-end mb-1">
                            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Discovery Progress</span>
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
                       <StatusIndicator status={project.status} label={project.status} />
                       <Button 
                        onClick={() => handleOpenDetail(project)}
                        variant="ghost" 
                        className="h-12 px-6 rounded-2xl gap-3 font-black uppercase text-[10px] tracking-widest border border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                       >
                          Quick Discovery <Info className="w-4 h-4" />
                       </Button>
                       <Link href={`/dashboard/projects/${project.id}`}>
                          <Button className="h-12 px-8 rounded-2xl gap-3 shadow-xl bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest">
                             Launch Project <ArrowRight className="w-4 h-4" />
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

      {/* Discovery Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-0 overflow-hidden flex flex-col h-[85vh]">
          {selectedProject && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                 <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedProject.displayId}</Badge>
                       <StatusIndicator status={selectedProject.status} label={selectedProject.status} />
                    </div>
                    <DialogTitle className="text-4xl font-black tracking-tight leading-none">{selectedProject.title}</DialogTitle>
                    <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                       <span className="flex items-center gap-2"><Building2 className="w-3.5 h-3.5" /> {selectedProject.client?.company}</span>
                       <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {selectedProject.client?.email}</span>
                    </div>
                 </div>
                 <Button variant="ghost" size="icon" onClick={() => setIsDetailOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
              </header>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
                 {/* Detail Progress HUD */}
                 <div className="p-8 bg-background border border-border/50 rounded-[2.5rem] shadow-2xl flex items-center justify-between gap-12">
                    <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                                <Activity className="w-4 h-4" /> Readiness Level
                            </h3>
                            <span className="text-2xl font-black tracking-tighter text-primary">
                                {Math.round((Object.values(selectedProject.onboardingChecklist || {}).filter(v => v === 'COMPLETED').length / ONBOARDING_NODES.length) * 100)}%
                            </span>
                        </div>
                        <Progress value={(Object.values(selectedProject.onboardingChecklist || {}).filter(v => v === 'COMPLETED').length / ONBOARDING_NODES.length) * 100} className="h-2" />
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status Summary</p>
                        <Badge variant="outline" className="font-black uppercase tracking-widest bg-secondary/10">
                            {Object.values(selectedProject.onboardingChecklist || {}).filter(v => v === 'COMPLETED').length === ONBOARDING_NODES.length 
                                ? 'Stabilized' 
                                : 'Synchronizing'}
                        </Badge>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Zap className="w-4 h-4" /> Mission Objective
                       </h3>
                       <div className="bg-secondary/5 p-6 rounded-[2rem] border border-border/50 text-sm font-medium leading-relaxed text-muted-foreground italic">
                          {selectedProject.description || "Mission narrative pending synchronization."}
                       </div>
                    </div>
                    
                    <div className="space-y-6">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Target className="w-4 h-4" /> Partner Identity
                       </h3>
                       <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 space-y-4">
                          <div className="flex items-center gap-4">
                             <Avatar className="h-10 w-10 border-2 border-primary/10">
                                <AvatarFallback className="font-black bg-white/50">{selectedProject.client?.name?.charAt(0)}</AvatarFallback>
                             </Avatar>
                             <div>
                                <p className="font-bold text-sm">{selectedProject.client?.name}</p>
                                <p className="text-[10px] font-black uppercase text-muted-foreground">Lead Liaison</p>
                             </div>
                          </div>
                          <div className="pt-2 flex gap-4">
                             <Button variant="outline" size="sm" className="flex-1 text-[8px] font-black uppercase rounded-xl h-9 border-border/50"><Phone className="w-3 h-3 mr-2" /> Call</Button>
                             <Button variant="outline" size="sm" className="flex-1 text-[8px] font-black uppercase rounded-xl h-9 border-border/50"><Mail className="w-3 h-3 mr-2" /> Message</Button>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* 6-Node Readiness Mesh with Toggle Protocol */}
                 <div className="space-y-8">
                    <div className="flex justify-between items-end">
                       <div className="space-y-1">
                          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                             <ClipboardList className="w-4 h-4" /> Discovery Adjacency Mesh
                          </h3>
                          <p className="text-[10px] font-medium text-muted-foreground">Calibrate technical readiness for production handoff.</p>
                       </div>
                       <Badge variant="secondary" className="font-black text-[9px] px-4 py-1 rounded-full uppercase tracking-widest border border-border/50">Staff Command Mode</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                       {ONBOARDING_NODES.map((node) => {
                         const currentStatus = selectedProject.onboardingChecklist?.[node.id] || 'PENDING';
                         const isComplete = currentStatus === 'COMPLETED';
                         
                         return (
                           <button 
                            key={node.id} 
                            onClick={() => handleToggleNode(selectedProject.id, node.id, currentStatus)}
                            disabled={isProcessingNode === node.id}
                            className={cn(
                              "flex flex-col items-center justify-center p-8 rounded-[2rem] border-2 transition-all duration-500 text-center gap-4 relative overflow-hidden group",
                              isComplete ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-border/50",
                              isProcessingNode === node.id && "animate-pulse cursor-wait"
                            )}
                           >
                              <div className={cn(
                                "w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500 group-hover:scale-110 shadow-xl",
                                isComplete ? "bg-green-500 text-white border-green-400" : "bg-background text-muted-foreground border-border/50"
                              )}>
                                 {isProcessingNode === node.id ? (
                                   <Loader2 className="w-6 h-6 animate-spin" />
                                 ) : isComplete ? (
                                   <CheckCircle2 className="w-6 h-6" />
                                 ) : (
                                   <node.icon className="w-6 h-6" />
                                 )}
                              </div>
                              <div className="space-y-1 relative z-10">
                                <span className="text-[10px] font-black uppercase tracking-widest leading-tight">{node.label}</span>
                                <p className={cn(
                                  "text-[8px] font-black uppercase tracking-[0.2em]",
                                  isComplete ? "text-green-600" : "text-muted-foreground opacity-40"
                                )}>
                                  {currentStatus}
                                </p>
                              </div>
                              
                              {/* Atmospheric Glow */}
                              <div className={cn(
                                "absolute inset-0 transition-opacity duration-700",
                                isComplete ? "bg-gradient-to-br from-green-500/5 via-transparent to-transparent opacity-100" : "opacity-0"
                              )} />
                           </button>
                         );
                       })}
                    </div>
                 </div>

                 {/* Associated Assets (Links) */}
                 {selectedProject.booking && (
                    <div className="space-y-6">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <CreditCard className="w-4 h-4" /> Capital & Strategy Mesh
                       </h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Card className="border-none bg-secondary/5 p-6 flex items-center justify-between group hover:bg-secondary/10 transition-all rounded-[1.5rem] border border-border/50">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-background flex items-center justify-center border border-border/50">
                                   <Briefcase className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                   <p className="text-[10px] font-black uppercase text-muted-foreground">Selected Plan</p>
                                   <p className="font-bold text-sm uppercase">{selectedProject.booking.packageName || "Standard Discovery"}</p>
                                </div>
                             </div>
                             <Badge variant="outline" className="font-black text-[9px] bg-background border-primary/20 text-primary">${selectedProject.booking.authoritativeAmount || '---'}</Badge>
                          </Card>
                          <Card className="border-none bg-secondary/5 p-6 flex items-center justify-between group hover:bg-secondary/10 transition-all rounded-[1.5rem] border border-border/50">
                             <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-10 h-10 rounded-xl flex items-center justify-center border",
                                  selectedProject.booking.paymentStatus === 'succeeded' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-orange-500/10 border-orange-500/20 text-orange-500"
                                )}>
                                   {selectedProject.booking.paymentStatus === 'succeeded' ? <BadgeCheck className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                </div>
                                <div>
                                   <p className="text-[10px] font-black uppercase text-muted-foreground">Settlement Node</p>
                                   <p className="font-bold text-sm uppercase">{selectedProject.booking.paymentStatus || 'None'}</p>
                                </div>
                             </div>
                             <Button variant="ghost" size="icon" className="rounded-xl h-8 w-8"><ArrowUpRight className="w-4 h-4" /></Button>
                          </Card>
                       </div>
                    </div>
                 )}
              </div>

              <DialogFooter className="p-8 md:p-12 border-t border-border/30 bg-secondary/5">
                 <Button variant="ghost" onClick={() => setIsDetailOpen(false)} className="px-10 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest border-border/50">Close Discovery</Button>
                 <Link href={`/dashboard/projects/${selectedProject.id}`}>
                    <Button className="px-12 h-14 rounded-2xl shadow-2xl bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest gap-3">
                       Open Production Hub <ArrowRight className="w-4 h-4" />
                    </Button>
                 </Link>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <div className="flex items-center justify-center gap-6">
            <div className="h-[1px] w-24 bg-border" />
            <ShieldCheck className="w-6 h-6 text-primary" />
            <div className="h-[1px] w-24 bg-border" />
         </div>
         <p className="text-[8px] font-black uppercase tracking-[0.5em] px-4">
            APN-ONBOARDING-MESH • PERSISTENT CHECKLIST SYNC • REGISTRY STABILIZED
         </p>
      </div>
    </div>
  );
}
