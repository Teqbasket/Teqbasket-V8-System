
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
  ArrowRight,
  Loader2,
  DollarSign,
  FileText,
  UserPlus,
  X,
  Edit3,
  Zap,
  ShieldCheck,
  ClipboardCheck,
  CreditCard,
  FileSearch,
  ArrowUpRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { createProjectNode, updateProjectTeam, activateProjectNode } from '@/app/actions/project-management';
import { format } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';

export default function ProjectDesk() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isActivationDialogOpen, setIsActivationDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const { user } = useUser();
  const { toast } = useToast();

  // Registry Synchronization
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects');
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
      const result = await createProjectNode(user.uid, form);
      if (result.success) {
        toast({ title: "Node Stabilized", description: `Project ${result.displayId} has been propagated and team members notified.` });
        setIsDialogOpen(false);
        setForm({
          title: '', description: '', clientId: '', serviceId: '', cost: '', budget: '',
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
      const result = await updateProjectTeam(user.uid, selectedProject.id, editTeam);
      if (result.success) {
        toast({ title: "Team Mesh Synchronized", description: "Project team updated and assignments logged." });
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
      const result = await activateProjectNode(user.uid, selectedProject.id);
      if (result.success) {
        toast({ title: "Mesh Synchronized", description: `Project ${selectedProject.displayId} is now live and client-visible.` });
        setIsActivationDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Activation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const openActivationCheck = (project: any) => {
    setSelectedProject(project);
    setIsActivationDialogOpen(true);
  };

  const filteredProjects = projects.filter((p: any) => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getChecklist = (project: any) => {
    if (!project) return [];
    const client = clients.find((c: any) => c.id === project.clientId);
    
    return [
      { id: 'client_active', label: 'Client Node Active', status: client?.status === 'ACTIVE', detail: client?.status || 'N/A' },
      { id: 'payment', label: 'Financial Handshake', status: project.cost > 0, detail: project.cost > 0 ? 'Cost Stabilized' : 'Missing Capital Node' },
      { id: 'blueprint', label: 'Blueprint & Assets', status: !!project.blueprint || (project.assets?.length > 0), detail: project.blueprint ? 'Ready' : 'Narrative Pending' },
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
            Central orchestration for active production nodes and delivery pipelines.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search Mesh..." 
              className="pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsDialogOpen(true)}
            className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25"
          >
            <Plus className="w-5 h-5" />
            Initiate Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Operational Nodes', value: projects.length.toString(), icon: Layers, color: 'text-primary' },
          { label: 'Planning Phase', value: projects.filter((p: any) => p.status === 'PLANNING').length.toString(), icon: Clock, color: 'text-orange-500' },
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
        <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : filteredProjects.length === 0 ? (
        <Card className="border-none glass-card p-24 text-center">
          <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No project nodes synchronized.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project: any) => (
            <Card key={project.id} className="border-none glass-card hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
              <CardHeader className="p-10 pb-4">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">
                      {project.displayId}
                    </p>
                    <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">
                      {project.title}
                    </CardTitle>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={project.status === 'PLANNING' ? 'secondary' : 'default'}>
                      {project.status}
                    </Badge>
                    <ProjectHealthIndicator project={project} />
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-6 mt-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary" />
                    {clients.find((c: any) => c.id === project.clientId)?.company || 'Unknown Client'}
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
                  <div className="h-4 w-full bg-secondary/30 rounded-full overflow-hidden p-0.5 border border-border/30">
                    <div 
                      className="h-full rounded-full transition-all duration-1000 ease-in-out shadow-lg bg-primary" 
                      style={{ width: `${project.progress}%` }} 
                    />
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-border/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {project.team?.slice(0, 3).map((uid: string) => {
                        const m = staff.find((s: any) => s.uid === uid);
                        return (
                          <div key={uid} className="w-10 h-10 rounded-full border-2 border-background bg-secondary/80 flex items-center justify-center text-[10px] font-bold overflow-hidden" title={m?.name}>
                            {m?.photoURL ? <img src={m.photoURL} alt="" /> : (m?.name?.charAt(0) || 'U')}
                          </div>
                        );
                      })}
                      {project.team?.length > 3 && (
                        <div className="w-10 h-10 rounded-full border-2 border-background bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">
                          +{project.team.length - 3}
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedProject(project); setEditTeam(project.team || []); setIsTeamDialogOpen(true); }}
                      className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all"
                      title="Manage Team"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    {project.status === 'PLANNING' && (
                      <Button 
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); openActivationCheck(project); }}
                        variant="outline" 
                        className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary hover:bg-primary/5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Activate Node
                      </Button>
                    )}
                    <Link 
                      href={`/dashboard/projects/${project.id}`}
                      className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary hover:gap-3 transition-all"
                    >
                      Control Node <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Project Initiation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a clinical production node within the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</label>
                  <Input 
                    placeholder="e.g. Global ERP Integration" 
                    value={form.title} 
                    onChange={e => setForm({...form, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Entity (Client)</label>
                  <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue placeholder="Select existing client" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      {clients.map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Narrative</label>
                  <Textarea 
                    placeholder="Describe mission objectives..." 
                    className="min-h-[120px]"
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Node Cost</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input className="pl-12" placeholder="0.00" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Allocated Budget</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input className="pl-12" placeholder="0.00" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Start Date</label>
                    <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Date</label>
                    <Input type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Operational Status</label>
                  <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      <SelectItem value="PLANNING">PLANNING (Hidden from Client)</SelectItem>
                      <SelectItem value="APPROVED">APPROVED</SelectItem>
                      <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Team Execution Mesh</label>
                <Badge variant="outline" className="text-[9px]">{form.team.length} Assigned</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {staff.map((member: any) => (
                  <div 
                    key={member.id} 
                    onClick={() => {
                      const exists = form.team.includes(member.uid);
                      setForm({...form, team: exists ? form.team.filter(id => id !== member.uid) : [...form.team, member.uid]});
                    }}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-2xl border-2 cursor-pointer transition-all",
                      form.team.includes(member.uid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50"
                    )}
                  >
                    <Checkbox checked={form.team.includes(member.uid)} className="rounded-full" />
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold">
                        {member.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold leading-none">{member.name}</p>
                        <p className="text-[8px] uppercase font-black opacity-50 mt-1">{member.designation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Abort Mission</Button>
            <Button 
              onClick={handleInitiate} 
              disabled={isProcessing || !form.title || !form.clientId} 
              className="px-12 shadow-2xl"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
              Stabilize Project Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Team Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Manage Team Mesh</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate personnel assignments for project {selectedProject?.displayId}.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {staff.map((member: any) => (
                  <div 
                    key={member.id} 
                    onClick={() => {
                      const exists = editTeam.includes(member.uid);
                      setEditTeam(exists ? editTeam.filter(id => id !== member.uid) : [...editTeam, member.uid]);
                    }}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all",
                      editTeam.includes(member.uid) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50"
                    )}
                  >
                    <Checkbox checked={editTeam.includes(member.uid)} className="rounded-full" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-xs">
                        {member.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold leading-tight">{member.name}</p>
                        <p className="text-[9px] uppercase font-black text-muted-foreground mt-1">{member.designation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsTeamDialogOpen(false)} disabled={isProcessing}>Cancel</Button>
            <Button 
              onClick={handleUpdateTeam} 
              disabled={isProcessing} 
              className="px-12 shadow-2xl"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Synchronize Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activation Readiness Dialog */}
      <Dialog open={isActivationDialogOpen} onOpenChange={setIsActivationDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight">Activation Readiness</DialogTitle>
            <DialogDescription className="text-lg font-medium">Verify all clinical parameters before promoting mission to client portal.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-4">
            {activationChecklist.map((check) => (
              <div key={check.id} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-border/50">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center border",
                    check.status ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-orange-500/10 border-orange-500/20 text-orange-500"
                  )}>
                    {check.status ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{check.label}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{check.detail}</p>
                  </div>
                </div>
                {!check.status && (
                  <Badge variant="warning" className="text-[8px] animate-pulse">Action Required</Badge>
                )}
              </div>
            ))}
          </div>

          <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-3">
             <div className="flex items-center gap-3">
                <AlertCircle className="w-4 h-4 text-primary" />
                <p className="text-xs font-black uppercase tracking-widest text-primary">Activation Impact</p>
             </div>
             <p className="text-[10px] font-bold text-muted-foreground leading-relaxed">
                By activating this node, the project becomes immediately visible to the client portal. 
                Assigned team members and the client will receive automated notification handshakes.
             </p>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsActivationDialogOpen(false)} disabled={isProcessing}>Abort</Button>
            <Button 
              onClick={handleActivate} 
              disabled={isProcessing || !isReadyForActivation} 
              className="px-12 shadow-2xl bg-primary"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
              Synchronize Live Mesh
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
