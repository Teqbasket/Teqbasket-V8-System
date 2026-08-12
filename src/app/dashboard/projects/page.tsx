'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Layers, 
  Plus, 
  Search, 
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Users,
  Loader2,
  DollarSign,
  UserPlus,
  Edit3,
  Zap,
  ArrowUpRight,
  TrendingUp,
  TriangleAlert,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { generateAPNId } from '@/lib/id-generator';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createProjectNode, updateProjectTeam, activateProjectNode } from '@/app/actions/project-management';
import { format, differenceInDays } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { where } from 'firebase/firestore';
import { EmptyState } from '@/components/shared/empty-state';

const BUDGET_CATEGORIES = [
  'Contractor',
  'Hosting',
  'SSL',
  'Software',
  'Design Asset',
  'API',
  'Marketing',
  'Travel',
  'Other'
];

export default function ProjectDesk() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isActivationDialogOpen, setIsActivationDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission } = usePermissions();

  const isClient = profile?.roles?.includes('CLIENT');

  // Registry Synchronization with Client Isolation Mesh
  const projectConstraints = useMemo(() => {
    const base = [where('isDeleted', '==', false)];
    if (isClient) {
      base.push(where('clientId', '==', user?.uid || ''));
      base.push(where('status', '!=', 'PLANNING'));
    }
    return base;
  }, [isClient, user?.uid]);

  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', projectConstraints);
  const { data: clients } = useQueryMesh<any>('clients');
  const { data: staff } = useQueryMesh<any>('staff_members');

  // Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    clientId: '',
    serviceId: '',
    cost: '',
    budget: '',
    budgetWarningThreshold: '0.8',
    categoryBudgets: {} as Record<string, string>,
    startDate: '',
    targetDate: '',
    priority: 'NORMAL',
    status: 'PLANNING',
    team: [] as string[]
  });

  const [editTeam, setEditTeam] = useState<string[]>([]);

  const handleInitiate = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      // Clean category budgets
      const cleanCategoryBudgets: Record<string, number> = {};
      Object.entries(form.categoryBudgets).forEach(([cat, val]) => {
        if (val) cleanCategoryBudgets[cat] = parseFloat(val);
      });

      const payload = {
        ...form,
        cost: parseFloat(form.cost) || 0,
        budget: parseFloat(form.budget) || 0,
        budgetWarningThreshold: parseFloat(form.budgetWarningThreshold) || 0.8,
        categoryBudgets: cleanCategoryBudgets
      };

      const result = await createProjectNode(payload);
      if (result.success) {
        toast({ title: "Node Stabilized", description: `Project ${result.displayId} has been propagated.` });
        setIsDialogOpen(false);
        setForm({
          title: '', description: '', clientId: '', serviceId: '', cost: '', budget: '',
          budgetWarningThreshold: '0.8', categoryBudgets: {},
          startDate: '', targetDate: '', priority: 'NORMAL', status: 'PLANNING', team: []
        });
      } else {
        toast({ variant: "destructive", title: "Propagation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateTeam = async () => {
    if (!user || !selectedProject) return;
    setIsProcessing(true);
    try {
      const result = await updateProjectTeam(selectedProject.id, editTeam);
      if (result.success) {
        toast({ title: "Team Mesh Synchronized", description: "Project team updated." });
        setIsTeamDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleActivate = async () => {
    if (!user || !selectedProject) return;
    setIsProcessing(true);
    try {
      const result = await activateProjectNode(selectedProject.id);
      if (result.success) {
        toast({ title: "Mesh Synchronized", description: "Project is now live." });
        setIsActivationDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Activation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProjects = projects.filter((p: any) => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getChecklist = (project: any) => {
    if (!project) return [];
    const clientNode = clients.find((c: any) => c.id === project.clientId);
    return [
      { id: 'client_active', label: 'Client Node Active', status: clientNode?.status === 'ACTIVE', detail: clientNode?.status || 'N/A' },
      { id: 'payment', label: 'Financial Handshake', status: project.cost > 0, detail: project.cost > 0 ? 'Cost Stabilized' : 'Missing Capital Node' },
      { id: 'team', label: 'Team Mesh Assigned', status: project.team?.length > 0, detail: `${project.team?.length || 0} Assigned` },
      { id: 'timeline', label: 'Target Date Established', status: !!project.targetDate, detail: project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'Missing' },
    ];
  };

  const activationChecklist = getChecklist(selectedProject);
  const isReadyForActivation = activationChecklist.every(c => c.status);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Project Desk
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            {isClient ? 'Synchronized access to your active production missions.' : 'Central orchestration for active production nodes and delivery pipelines.'}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search Mesh..." className="pl-12" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {!isClient && hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <button 
              onClick={() => setIsDialogOpen(true)}
              className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] transition-all text-sm font-bold gap-2 shadow-2xl"
            >
              <Plus className="w-5 h-5" /> Initiate Project
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Operational Nodes', value: projects.length.toString(), icon: Layers, color: 'text-primary' },
          { label: 'In Production', value: projects.filter((p: any) => p.status === 'ACTIVE').length.toString(), icon: Zap, color: 'text-accent' },
          { label: 'Stabilized Nodes', value: projects.filter((p: any) => p.status === 'COMPLETED').length.toString(), icon: CheckCircle2, color: 'text-green-500' },
          { label: 'Risk Telemetry', value: projects.filter((p: any) => {
            const days = p.targetDate ? differenceInDays(p.targetDate.toDate(), new Date()) : 100;
            return days < 0 && p.status !== 'COMPLETED';
          }).length.toString(), icon: AlertCircle, color: 'text-destructive' },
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

      {loadingProjects ? (
        <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState icon={Briefcase} title="Registry Empty" description={isClient ? "No active projects found for your identity node." : "No project nodes synchronized."} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project: any) => (
            <Card key={project.id} className="border-none glass-card hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
              <CardHeader className="p-10 pb-4">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{project.displayId}</p>
                    <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{project.title}</CardTitle>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={project.status === 'PLANNING' ? 'secondary' : 'default'}>{project.status}</Badge>
                    <ProjectHealthIndicator project={project} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 mt-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary" />
                    {clients.find((c: any) => c.id === project.clientId)?.company || 'Resolving...'}
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Users className="w-4 h-4 text-accent" />
                    {project.team?.length || 0} Nodes
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    {project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'No Deadline'}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[11px] font-black uppercase tracking-widest text-primary">Propagation Status</p>
                    <p className="text-xl font-black tracking-tighter">{project.progress}%</p>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="mt-10 pt-8 border-t border-border/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {project.team?.slice(0, 3).map((uid: string) => (
                        <Avatar key={uid} className="h-10 w-10 border-2 border-background">
                           <AvatarFallback className="text-[10px] font-bold">{staff.find((s: any) => s.uid === uid)?.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    {!isClient && (
                      <button onClick={() => { setSelectedProject(project); setEditTeam(project.team || []); setIsTeamDialogOpen(true); }} className="p-2 rounded-xl hover:bg-primary/10 text-primary">
                        <UserPlus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                    {!isClient && project.status === 'PLANNING' && (
                      <Button onClick={() => { setSelectedProject(project); setIsActivationDialogOpen(true); }} variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest">
                        <Zap className="w-3.5 h-3.5" /> Activate
                      </Button>
                    )}
                    <Link href={`/dashboard/projects/${project.id}`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">
                      Control Node <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog (Staff Only) */}
      {!isClient && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight">Project Initiation</DialogTitle>
              <DialogDescription className="text-lg font-medium">Orchestrate a clinical production node within the APN mesh.</DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Briefcase className="w-4 h-4" /> Identity & Scope</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission Title</Label>
                      <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Entity (Client)</Label>
                      <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Client" /></SelectTrigger>
                         <SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission Narrative</Label>
                      <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-[1.5rem]" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Start Date</Label>
                           <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Date</Label>
                           <Input type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><DollarSign className="w-4 h-4" /> Capital & Budget Mesh</h3>
                     
                     <div className="grid grid-cols-2 gap-6 p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Fee (Cost)</Label>
                           <Input type="number" placeholder="0.00" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} className="h-12 rounded-xl bg-background" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Total Limit (Budget)</Label>
                           <Input type="number" placeholder="0.00" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} className="h-12 rounded-xl bg-background font-black" />
                        </div>
                     </div>

                     <div className="space-y-6">
                        <div className="flex justify-between items-center px-1">
                           <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Category Allocations</h4>
                           <div className="flex items-center gap-3">
                              <Label className="text-[9px] font-black uppercase opacity-60">Alert Threshold</Label>
                              <Select value={form.budgetWarningThreshold} onValueChange={v => setForm({...form, budgetWarningThreshold: v})}>
                                 <SelectTrigger className="h-8 w-20 rounded-lg text-[10px] font-black"><SelectValue /></SelectTrigger>
                                 <SelectContent className="rounded-xl">
                                    <SelectItem value="0.7">70%</SelectItem>
                                    <SelectItem value="0.8">80%</SelectItem>
                                    <SelectItem value="0.9">90%</SelectItem>
                                    <SelectItem value="1.0">100%</SelectItem>
                                 </SelectContent>
                              </Select>
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                           {BUDGET_CATEGORIES.map(cat => (
                             <div key={cat} className="space-y-1.5">
                                <Label className="text-[9px] font-black uppercase opacity-40 ml-1">{cat}</Label>
                                <Input 
                                  type="number" 
                                  placeholder="0.00" 
                                  value={form.categoryBudgets[cat] || ''} 
                                  onChange={e => setForm({
                                    ...form, 
                                    categoryBudgets: { ...form.categoryBudgets, [cat]: e.target.value }
                                  })}
                                  className="h-10 rounded-xl bg-secondary/5 text-xs"
                                />
                             </div>
                           ))}
                        </div>
                     </div>

                     <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/20 flex gap-3">
                        <TriangleAlert className="w-4 h-4 text-orange-500 shrink-0" />
                        <p className="text-[9px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                          Warnings will be dispatched to authorized executives when expenditure reaches {parseFloat(form.budgetWarningThreshold)*100}% of allocations.
                        </p>
                     </div>
                  </div>
               </div>
            </div>
            <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
              <Button onClick={handleInitiate} disabled={isProcessing || !form.title || !form.clientId} className="px-12 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
                Propagate Mission Node
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Activation Checklist (Staff Only) */}
      {!isClient && (
        <Dialog open={isActivationDialogOpen} onOpenChange={setIsActivationDialogOpen}>
          <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight text-center">Activation Readiness</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Confirm all nodes are stabilized before promoting to client visible portal.</DialogDescription>
            </DialogHeader>
            <div className="py-8 space-y-4">
              {activationChecklist.map((check) => (
                <div key={check.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-border/50">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-8 h-8 rounded-full flex items-center justify-center border", check.status ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-orange-500/10 border-orange-500/20 text-orange-500")}>
                      {check.status ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    </div>
                    <div><p className="text-sm font-bold">{check.label}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{check.detail}</p></div>
                  </div>
                </div>
              ))}
            </div>
            <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsActivationDialogOpen(false)}>Abort</Button>
              <Button onClick={handleActivate} disabled={isProcessing || !isReadyForActivation} className="px-12 shadow-2xl bg-primary">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                Synchronize Live Mesh
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Team Assignment Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Team Mesh Assignment</DialogTitle>
            <DialogDescription className="text-lg font-medium text-center">Select personnel nodes for project assignment.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
            {staff.map((member: any) => (
              <div key={member.uid} className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarFallback className="font-black">{member.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold">{member.name}</p>
                    <p className="text-[10px] font-black uppercase text-muted-foreground">{member.designation}</p>
                  </div>
                </div>
                <Checkbox 
                  checked={editTeam.includes(member.uid)} 
                  onCheckedChange={(checked) => {
                    if (checked) setEditTeam([...editTeam, member.uid]);
                    else setEditTeam(editTeam.filter(id => id !== member.uid));
                  }} 
                />
              </div>
            ))}
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsTeamDialogOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleUpdateTeam} disabled={isProcessing} className="px-12 shadow-2xl">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
