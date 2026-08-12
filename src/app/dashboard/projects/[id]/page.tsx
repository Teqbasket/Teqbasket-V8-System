'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Loader2, 
  CheckCircle2,
  Clock,
  Zap,
  Target,
  Rocket,
  Globe,
  Hammer,
  Monitor,
  MessageSquare,
  FileText,
  Layout,
  Star,
  Activity,
  Settings,
  ShieldCheck,
  Plus,
  ClipboardCheck,
  ChevronRight,
  MoreVertical,
  History,
  Mail,
  Inbox,
  Send,
  Paperclip,
  CheckSquare,
  Square,
  UserPlus,
  Timer,
  AlertCircle,
  X,
  SendHorizontal,
  Layers,
  Search,
  Filter
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  updateTaskNode 
} from '@/app/actions/task-management';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

const lifecycleNodes = [
  { id: 'PLANNING', label: 'Planning', icon: Target },
  { id: 'APPROVED', label: 'Approval', icon: Target },
  { id: 'TEAM_ASSIGNMENT', label: 'Team', icon: Target },
  { id: 'READINESS', label: 'Readiness', icon: ClipboardCheck },
  { id: 'ACTIVE', label: 'Activation', icon: Zap },
  { id: 'DEVELOPMENT', label: 'Development', icon: Hammer },
  { id: 'TESTING', label: 'Testing', icon: Monitor },
  { id: 'CLIENT_REVIEW', label: 'Review', icon: MessageSquare },
  { id: 'COMPLETED', label: 'Completion', icon: CheckCircle2 },
  { id: 'DOCUMENTS', label: 'Documents', icon: FileText },
  { id: 'PORTFOLIO_DRAFT', label: 'Portfolio', icon: Layout },
  { id: 'REVIEW_REQUEST', label: 'Feedback', icon: Star },
  { id: 'MONITORING', label: 'DevOps', icon: Activity },
  { id: 'MAINTENANCE', label: 'Maintenance', icon: Settings },
];

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [productionUrl, setProductionUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskComments, setTaskComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  
  const [taskForm, setTaskForm] = useState({ 
    title: '', 
    description: '', 
    priority: 'NORMAL', 
    assignees: [] as string[],
    estimatedHours: 0,
    startDate: '',
    dueDate: '',
    systemId: '',
    checklist: [] as any[],
    projectId: id as string,
    clientId: ''
  });

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', [where('projectId', '==', id)]);
  const { data: staffMembers } = useQueryMesh<any>('staff_members');
  const { data: allProjects } = useQueryMesh<any>('projects');
  const { data: allClients } = useQueryMesh<any>('clients');
  const { data: systems } = useQueryMesh<any>('managed_content', [where('category', '==', 'SYSTEM')]);

  // Sync Task Form Project Context
  useEffect(() => {
    if (project) {
      setTaskForm(prev => ({ ...prev, projectId: project.id, clientId: project.clientId }));
    }
  }, [project]);

  // Real-time task comments listener
  useEffect(() => {
    if (!selectedTask?.id) return;
    const q = query(
      collection(db, 'tasks', selectedTask.id, 'comments'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setTaskComments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedTask?.id]);

  const currentStepIndex = useMemo(() => {
    if (!project) return 0;
    const index = lifecycleNodes.findIndex(node => node.id === project.status);
    return index === -1 ? 0 : index;
  }, [project]);

  const handleCreateTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing(true);
    
    const targetProject = allProjects.find(p => p.id === taskForm.projectId);
    const targetClient = allClients.find(c => c.id === taskForm.clientId);

    const result = await createTaskNode({ 
      ...taskForm, 
      projectTitle: targetProject?.title || 'Unknown',
      clientName: targetClient?.company || 'Unknown'
    });

    if (result.success) {
      toast({ title: "Task Initialized", description: `Node ${result.displayId} propagated.` });
      setIsTaskDialogOpen(false);
      // Reset to current project context
      setTaskForm({ 
        title: '', description: '', priority: 'NORMAL', assignees: [], 
        estimatedHours: 0, startDate: '', dueDate: '', systemId: '', 
        checklist: [], projectId: id as string, clientId: project?.clientId || '' 
      });
    } else {
      toast({ variant: "destructive", title: "Injection Failed", description: result.error });
    }
    setIsProcessing(false);
  };

  const handleProjectChange = (projectId: string) => {
    const selected = allProjects.find(p => p.id === projectId);
    setTaskForm(prev => ({ 
      ...prev, 
      projectId, 
      clientId: selected?.clientId || prev.clientId 
    }));
  };

  const handleClientChange = (clientId: string) => {
    setTaskForm(prev => ({ ...prev, clientId, projectId: '' })); // Reset project when client changes to enforce filtering
  };

  const filteredProjectOptions = useMemo(() => {
    if (!taskForm.clientId) return allProjects;
    return allProjects.filter(p => p.clientId === taskForm.clientId);
  }, [allProjects, taskForm.clientId]);

  const handleToggleCheck = async (taskId: string, itemId: string, completed: boolean) => {
    await toggleChecklistItem(taskId, itemId, completed);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    const res = await addTaskComment(selectedTask.id, newComment, false);
    if (res.success) setNewComment('');
  };

  const handleCompleteMission = async () => {
    if (!user || !productionUrl) return;
    setIsProcessing(true);
    const result = await completeProjectNode(id as string, productionUrl);
    if (result.success) {
      toast({ title: "Mission Stabilized" });
      setIsCompletionDialogOpen(false);
    }
    setIsProcessing(false);
  };

  if (projectLoading) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">{project?.title}</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">{client?.company || 'Resolving Entity...'}</p>
        </div>
        <div className="flex gap-4">
           {hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE) && project?.status !== 'COMPLETED' && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-10 rounded-2xl gap-3 shadow-2xl">
                <Rocket className="w-5 h-5" /> Stabilize Mission
             </Button>
           )}
        </div>
      </div>

      {/* Lifecycle Progress Bar */}
      <Card className="border-none glass-card bg-secondary/5 border border-border/50 overflow-hidden hidden md:block">
         <CardContent className="p-10">
            <div className="relative flex justify-between items-center min-w-[1000px] overflow-x-auto pb-6">
               <div className="absolute top-[27px] left-0 right-0 h-[2px] bg-border/30 z-0 mx-8" />
               <div 
                className="absolute top-[27px] left-0 h-[2px] bg-primary z-0 transition-all duration-1000 mx-8" 
                style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 95}%` }}
               />
               {lifecycleNodes.map((node, idx) => {
                 const isCompleted = idx < currentStepIndex;
                 const isActive = idx === currentStepIndex;
                 const Icon = node.icon;
                 return (
                   <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all",
                        isCompleted ? "bg-primary text-white" : isActive ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground opacity-60"
                      )}>
                         <Icon className="w-6 h-6" />
                      </div>
                      <p className={cn("text-[9px] font-black uppercase tracking-tighter text-center w-20", isActive ? "text-primary" : "text-muted-foreground")}>{node.label}</p>
                   </div>
                 );
               })}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                <Target className="w-4 h-4" /> Mission Control
              </h3>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-black uppercase opacity-60">Registry Progress</span>
                        <span className="text-xl font-black">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-1.5" />
                 </div>
                 
                 <div className="space-y-4 pt-4">
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[9px] font-black uppercase text-muted-foreground">Registry Status</p>
                       <Badge variant="outline" className="mt-1 w-full justify-center py-1.5 bg-background font-black border-primary/20 text-primary">{project.status}</Badge>
                    </div>
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[9px] font-black uppercase text-muted-foreground">Target Terminus</p>
                       <p className="text-sm font-bold mt-1">{project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'No Target Established'}</p>
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                <Users className="w-4 h-4" /> Team Mesh
              </h3>
              <div className="space-y-4">
                 {project.team?.map((uid: string) => {
                    const member = staffMembers.find((s: any) => s.uid === uid);
                    return (
                      <div key={uid} className="flex items-center gap-3">
                         <Avatar className="h-9 w-9 border border-primary/10">
                            <AvatarFallback className="text-[10px] font-bold">{member?.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <div>
                            <p className="text-xs font-bold leading-tight">{member?.name || 'Resolving...'}</p>
                            <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{member?.designation || 'Team Node'}</p>
                         </div>
                      </div>
                    );
                 })}
                 {(!project.team || project.team.length === 0) && <p className="text-[10px] font-medium text-muted-foreground italic">No team nodes assigned.</p>}
              </div>
           </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto">
              <TabsTrigger value="overview" className="px-10 py-3 rounded-[1.5rem] font-bold gap-2"><Layout className="w-4 h-4" /> Overview</TabsTrigger>
              <TabsTrigger value="tasks" className="px-10 py-3 rounded-[1.5rem] font-bold gap-2"><ClipboardCheck className="w-4 h-4" /> Mission Tasks</TabsTrigger>
              <TabsTrigger value="docs" className="px-10 py-3 rounded-[1.5rem] font-bold gap-2"><FileText className="w-4 h-4" /> Artifacts</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="animate-fade-in-up">
               <Card className="border-none glass-card p-12 space-y-12">
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                      <Rocket className="w-6 h-6 text-primary" /> Mission Narrative
                    </h3>
                    <p className="text-lg font-medium text-muted-foreground leading-relaxed">{project.description || 'No narrative established for this mission node.'}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-border/20">
                     <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Technical Endpoints</p>
                        <div className="space-y-3">
                           {project.productionUrl ? (
                             <a href={project.productionUrl} target="_blank" className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl border border-border/50 hover:bg-primary/5 transition-all group">
                                <div className="flex items-center gap-3">
                                   <Globe className="w-4 h-4 text-primary" />
                                   <span className="text-xs font-bold truncate">{project.productionUrl}</span>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-all" />
                             </a>
                           ) : (
                             <div className="p-4 bg-secondary/5 rounded-2xl border border-dashed border-border/50 text-[10px] font-bold text-muted-foreground italic">No production endpoint registered.</div>
                           )}
                        </div>
                     </div>
                     <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Capital Telemetry</p>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-4 bg-secondary/10 rounded-2xl border border-border/50">
                              <p className="text-[8px] font-black uppercase opacity-60">Estimated Cost</p>
                              <p className="text-lg font-black mt-1">${project.cost?.toLocaleString() || '0'}</p>
                           </div>
                           <div className="p-4 bg-secondary/10 rounded-2xl border border-border/50">
                              <p className="text-[8px] font-black uppercase opacity-60">Adjudicated Budget</p>
                              <p className="text-lg font-black mt-1">${project.budget?.toLocaleString() || '0'}</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </Card>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black tracking-tight">Mission Ledger</h3>
                    <p className="text-sm font-medium text-muted-foreground">Orchestrate granular technical deliveries.</p>
                  </div>
                  {!profile?.roles?.includes('CLIENT') && (
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl shadow-primary/20">
                      <Plus className="w-4 h-4" /> Initialize Task Node
                    </Button>
                  )}
               </div>

               {tasksLoading ? (
                 <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
               ) : tasks.length === 0 ? (
                 <EmptyState icon={ClipboardCheck} title="Ledger Quiescent" description="No technical tasks have been initialized for this production mesh." />
               ) : (
                 <div className="grid grid-cols-1 gap-4">
                   {tasks.map((task: any) => (
                     <Card 
                      key={task.id} 
                      onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }}
                      className="border-none glass-card group cursor-pointer hover:bg-primary/[0.02] hover:scale-[1.01] transition-all duration-500 overflow-hidden"
                     >
                        <CardContent className="p-6 md:p-8 flex items-center justify-between">
                           <div className="flex items-center gap-6 flex-1 min-w-0">
                              <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                                task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : 
                                task.priority === 'URGENT' || task.priority === 'CRITICAL' ? "bg-destructive/10 border-destructive/20 text-destructive" :
                                "bg-primary/5 border-primary/20 text-primary group-hover:scale-110"
                              )}>
                                 {task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                              </div>
                              <div className="min-w-0">
                                 <div className="flex items-center gap-3">
                                    <h4 className="text-lg font-black tracking-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                                    <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{task.displayId}</Badge>
                                 </div>
                                 <div className="flex items-center gap-4 mt-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <span className="flex items-center gap-1.5"><StatusIndicator status={task.status === 'APPROVED' ? 'success' : task.status === 'BLOCKED' ? 'error' : 'pending'} label={task.status} showDot={false} /></span>
                                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : 'No Due Date'}</span>
                                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {task.assignees?.length || 0} Assignees</span>
                                 </div>
                              </div>
                           </div>
                           <div className="flex items-center gap-8 shrink-0">
                              <div className="text-right hidden sm:block">
                                 <p className="text-[9px] font-black uppercase opacity-60">Completion Mesh</p>
                                 <div className="flex items-center gap-3 mt-1">
                                    <div className="w-20 h-1 bg-secondary/30 rounded-full overflow-hidden">
                                       <div className="h-full bg-primary" style={{ width: `${task.checklist?.length ? (task.checklist.filter((i: any) => i.completed).length / task.checklist.length) * 100 : 0}%` }} />
                                    </div>
                                    <span className="text-[10px] font-black text-primary">{task.checklist?.filter((i: any) => i.completed).length || 0}/{task.checklist?.length || 0}</span>
                                 </div>
                              </div>
                              <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                           </div>
                        </CardContent>
                     </Card>
                   ))}
                 </div>
               )}
            </TabsContent>

            <TabsContent value="docs" className="animate-fade-in-up">
               <EmptyState icon={FileText} title="Artifact Mesh Quiescent" description="Production blueprints and reports will be forensicially archived here." />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Task Initiation Dialog - ADVANCED */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Plus className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Task Injection</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate high-fidelity technical requirements with intelligent entity resolution.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</Label>
                      <Input placeholder="e.g. Infrastructure Hardening Phase 1" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 text-lg font-bold" />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Node (Client)</Label>
                         <Select value={taskForm.clientId} onValueChange={handleClientChange}>
                            <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Client" /></SelectTrigger>
                            <SelectContent className="rounded-2xl">
                               {allClients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link (Project)</Label>
                         <Select value={taskForm.projectId} onValueChange={handleProjectChange}>
                            <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Select Project" /></SelectTrigger>
                            <SelectContent className="rounded-2xl">
                               {filteredProjectOptions.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Area (System)</Label>
                      <Select value={taskForm.systemId} onValueChange={v => setTaskForm({...taskForm, systemId: v})}>
                         <SelectTrigger className="rounded-2xl h-11"><SelectValue placeholder="Project Area / System" /></SelectTrigger>
                         <SelectContent className="rounded-2xl">
                            {systems.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
                            <SelectItem value="NONE">General Infrastructure</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Assignee Mesh</Label>
                      <div className="flex flex-wrap gap-2 p-3 bg-secondary/10 rounded-2xl min-h-[50px] border border-border/50">
                        {taskForm.assignees.map(uid => (
                          <Badge key={uid} variant="secondary" className="gap-1.5 py-1 px-2 rounded-lg bg-background border-border/50">
                            {staffMembers.find((s: any) => s.uid === uid)?.name}
                            <X className="w-3 h-3 cursor-pointer" onClick={() => setTaskForm({...taskForm, assignees: taskForm.assignees.filter(id => id !== uid)})} />
                          </Badge>
                        ))}
                        <Select onValueChange={v => !taskForm.assignees.includes(v) && setTaskForm({...taskForm, assignees: [...taskForm.assignees, v]})}>
                           <SelectTrigger className="w-fit h-7 border-none bg-primary/10 text-[9px] font-black uppercase px-2"><Plus className="w-3 h-3 mr-1" /> Add Node</SelectTrigger>
                           <SelectContent>
                              {staffMembers.map((s: any) => <SelectItem key={s.uid} value={s.uid}>{s.name}</SelectItem>)}
                           </SelectContent>
                        </Select>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority Protocol</Label>
                         <Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}>
                            <SelectTrigger className="rounded-2xl h-11"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               <SelectItem value="LOW">LOW (NOMINAL)</SelectItem>
                               <SelectItem value="NORMAL">NORMAL (CORE)</SelectItem>
                               <SelectItem value="HIGH">HIGH (ACTION)</SelectItem>
                               <SelectItem value="CRITICAL">CRITICAL (URGENT)</SelectItem>
                               <SelectItem value="URGENT">PLANETARY EMERGENCY</SelectItem>
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Temporal Intensity (Hours)</Label>
                         <Input type="number" placeholder="8.0" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: parseFloat(e.target.value)})} className="h-11 rounded-2xl" />
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Start Terminus</Label>
                         <Input type="date" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} className="h-11 rounded-2xl" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Due Terminus</Label>
                         <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} className="h-11 rounded-2xl" />
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Objective</Label>
                <Textarea placeholder="Define clinical requirements and technical parameters..." className="min-h-[120px] rounded-3xl" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} />
             </div>

             <div className="space-y-6 pt-4 border-t border-border/20">
                <div className="flex justify-between items-center">
                   <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                      <CheckSquare className="w-4 h-4" /> Validation Mesh
                   </Label>
                   <Button variant="ghost" size="sm" onClick={() => setTaskForm({...taskForm, checklist: [...taskForm.checklist, { id: Math.random().toString(36).slice(2), label: '', completed: false }]})} className="text-[9px] font-black uppercase tracking-widest gap-2 bg-secondary/10 px-4 rounded-xl border border-border/50">
                      <Plus className="w-3.5 h-3.5" /> Initialize Node
                   </Button>
                </div>
                <div className="space-y-3">
                   {taskForm.checklist.map((item, idx) => (
                     <div key={item.id} className="flex gap-3 group animate-fade-in-up">
                        <Input 
                          placeholder="Verification node..." 
                          className="flex-1 h-11 rounded-xl bg-secondary/10 border-border/50 focus:border-primary/40" 
                          value={item.label}
                          onChange={e => {
                            const newCheck = [...taskForm.checklist];
                            newCheck[idx].label = e.target.value;
                            setTaskForm({...taskForm, checklist: newCheck});
                          }}
                        />
                        <Button variant="ghost" size="icon" onClick={() => setForm({...taskForm, checklist: taskForm.checklist.filter((_, i) => i !== idx)})} className="h-11 w-11 text-destructive opacity-40 group-hover:opacity-100 transition-all hover:bg-destructive/10 rounded-xl">
                          <X className="w-4 h-4" />
                        </Button>
                     </div>
                   ))}
                   {taskForm.checklist.length === 0 && <p className="text-[10px] font-bold text-muted-foreground italic text-center py-4 border-2 border-dashed border-border/30 rounded-2xl">No validation nodes establishing in this mesh.</p>}
                </div>
             </div>

             <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex gap-6">
                <ShieldCheck className="w-8 h-8 text-primary shrink-0" />
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary">Assurance Protocol</p>
                   <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                      Tasks are restricted to the identity mesh of the selected production link. Assignees will receive immediate neural propagation via the notification kernel.
                   </p>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort Propagation</Button>
             <Button onClick={handleCreateTask} disabled={isProcessing || !taskForm.title || !taskForm.projectId} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ClipboardCheck className="w-4 h-4 mr-2" />}
                Propagate Task Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Detail Hub (Real-time Mesh) */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[85vh]">
          {selectedTask && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row justify-between items-start gap-8">
                 <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-3">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-[0.2em]">{selectedTask.displayId}</Badge>
                       <StatusIndicator status={selectedTask.status === 'APPROVED' ? 'success' : selectedTask.status === 'SUBMITTED' ? 'info' : 'pending'} label={selectedTask.status} />
                    </div>
                    <DialogTitle className="text-4xl font-black tracking-tight leading-none">{selectedTask.title}</DialogTitle>
                    <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                       <span className="flex items-center gap-2"><Target className="w-4 h-4 text-primary" /> {project.title}</span>
                       <span className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-accent" /> {client?.company}</span>
                       <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-orange-500" /> Due: {selectedTask.dueDate || 'Unset'}</span>
                    </div>
                 </div>
                 <div className="flex gap-3">
                    <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl"><Edit3 className="w-5 h-5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsTaskDetailOpen(false)} className="h-12 w-12 rounded-2xl"><X className="w-6 h-6" /></Button>
                 </div>
              </header>

              <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
                 {/* Main Content Area */}
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12 border-r border-border/30">
                    <div className="space-y-4">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Rocket className="w-4 h-4" /> Mission Objective
                       </h3>
                       <div className="text-base font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap bg-secondary/5 p-8 rounded-[2rem] border border-border/50">
                          {selectedTask.description || 'No detailed narrative established for this mission node.'}
                       </div>
                    </div>

                    <div className="space-y-6">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <CheckSquare className="w-4 h-4" /> Validation Checklist
                       </h3>
                       <div className="space-y-3">
                          {selectedTask.checklist?.map((item: any) => (
                            <div 
                              key={item.id} 
                              onClick={() => handleToggleCheck(selectedTask.id, item.id, !item.completed)}
                              className={cn(
                                "flex items-center gap-4 p-5 rounded-2xl border transition-all cursor-pointer group",
                                item.completed ? "bg-green-500/5 border-green-500/20" : "bg-secondary/10 border-border/50 hover:border-primary/30"
                              )}
                            >
                               {item.completed ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <Square className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-all" />}
                               <span className={cn("text-sm font-bold", item.completed && "line-through opacity-40")}>{item.label}</span>
                            </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-6">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Paperclip className="w-4 h-4" /> Technical Artifacts
                       </h3>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {selectedTask.attachments?.map((file: any) => (
                            <Card key={file.id} className="p-4 bg-secondary/5 border-border/50 group hover:bg-primary/5 transition-all cursor-pointer">
                               <div className="flex items-center gap-4">
                                  <FileText className="w-8 h-8 text-primary" />
                                  <div className="min-w-0 flex-1">
                                     <p className="text-xs font-bold truncate">{file.fileName}</p>
                                     <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60">{Math.round(file.size / 1024)} KB</p>
                                  </div>
                               </div>
                            </Card>
                          ))}
                          <button className="flex flex-col items-center justify-center p-8 rounded-[2rem] border-2 border-dashed border-border/50 hover:border-primary/40 hover:bg-primary/5 transition-all group opacity-60">
                             <Plus className="w-6 h-6 mb-2 group-hover:scale-110 transition-all" />
                             <span className="text-[10px] font-black uppercase tracking-widest">Inject Artifact</span>
                          </button>
                       </div>
                    </div>
                 </div>

                 {/* Side Communication Pane */}
                 <div className="w-full xl:w-96 bg-secondary/5 flex flex-col overflow-hidden">
                    <header className="p-6 border-b border-border/30 bg-background/50 backdrop-blur-md flex items-center justify-between">
                       <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-primary" /> Task Mesh Chat
                       </h3>
                       <Badge variant="outline" className="text-[8px] animate-pulse">Live Handshake</Badge>
                    </header>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                       {taskComments.length === 0 ? (
                         <div className="flex flex-col items-center justify-center h-full opacity-20 text-center space-y-4">
                            <Inbox className="w-12 h-12" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Chat mesh quiescent</p>
                         </div>
                       ) : taskComments.map((comment) => (
                         <div key={comment.id} className={cn("space-y-2", comment.authorUid === user?.uid ? "items-end" : "items-start")}>
                            <div className="flex items-center gap-2">
                               <span className="text-[9px] font-black uppercase text-primary/70">{comment.authorName}</span>
                               <span className="text-[8px] font-bold text-muted-foreground opacity-60">{comment.createdAt ? format(comment.createdAt.toDate(), 'HH:mm') : 'Syncing'}</span>
                            </div>
                            <div className={cn(
                              "p-4 rounded-2xl text-xs font-medium leading-relaxed",
                              comment.authorUid === user?.uid ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border/50 rounded-tl-none shadow-sm"
                            )}>
                               {comment.content}
                            </div>
                         </div>
                       ))}
                    </div>

                    <footer className="p-6 border-t border-border/30 bg-background/50">
                       <form onSubmit={handleAddComment} className="relative">
                          <Input 
                            placeholder="Initialize comment node..." 
                            className="pr-12 h-12 rounded-2xl text-xs bg-background shadow-inner"
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                          />
                          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary hover:scale-110 transition-all">
                             <SendHorizontal className="w-5 h-5" />
                          </button>
                       </form>
                    </footer>
                 </div>
              </div>

              <footer className="p-8 border-t border-border/30 bg-background flex flex-col sm:flex-row justify-between items-center gap-6">
                 <div className="flex items-center gap-8">
                    <div className="space-y-1">
                       <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Technical Intensity</p>
                       <div className="flex items-center gap-3">
                          <Timer className="w-4 h-4 text-primary" />
                          <span className="text-xl font-black">{selectedTask.trackedHours || 0}<span className="text-xs ml-1 opacity-40">/ {selectedTask.estimatedHours || 0}h</span></span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex gap-4">
                    {selectedTask.status !== 'APPROVED' && selectedTask.status !== 'SUBMITTED' && (
                       <Button onClick={() => submitTaskForReview(selectedTask.id, 'Production requirements stabilized.')} className="px-10 h-14 rounded-[1.5rem] shadow-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-xs gap-3">
                          <Rocket className="w-5 h-5" /> Dispatch for Review
                       </Button>
                    )}
                    {selectedTask.status === 'SUBMITTED' && hasPermission(APN_PERMISSIONS.TASKS_REVIEW) && (
                       <Button onClick={() => reviewTaskDecision(selectedTask.id, 'approve', 'Technical verification passed.')} className="px-10 h-14 rounded-[1.5rem] shadow-2xl bg-green-500 hover:bg-green-600 text-white font-black uppercase tracking-widest text-xs gap-3">
                          <CheckCircle2 className="w-5 h-5" /> Approve Node
                       </Button>
                    )}
                 </div>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Completion Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20">
                <Rocket className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Mission Stabilization</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Record the final production endpoint to stabilize this mission node.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Live Production Endpoint (URL)</Label>
                <div className="relative">
                   <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <Input 
                    placeholder="https://live-propagation.com" 
                    className="pl-12 h-14 rounded-2xl font-bold"
                    value={productionUrl}
                    onChange={e => setProductionUrl(e.target.value)}
                   />
                </div>
             </div>
             
             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Stabilizing a mission generates a clinical completion report artifact and initializes the review-token handshake for the client identity.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} disabled={isProcessing}>Abort</Button>
             <Button onClick={handleCompleteMission} disabled={isProcessing || !productionUrl} className="px-12 h-14 rounded-2xl shadow-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Rocket className="w-4 h-4 mr-2" />}
                Finalize Stabilization
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
