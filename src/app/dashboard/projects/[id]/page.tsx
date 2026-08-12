'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  Filter,
  Play,
  Pause,
  StopCircle,
  Download,
  File,
  Eye,
  EyeOff,
  User,
  AtSign,
  Shield,
  ThumbsUp,
  ThumbsDown,
  ArrowUpRight
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, collection, query, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db, storage } from '@/core/firebase/client';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
import { Switch } from '@/components/ui/switch';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { useAudio } from '@/hooks/use-audio';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { startTimer, pauseTimer } from '@/app/actions/time-tracking';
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
  const { triggerSound } = useAudio();
  const { profile, hasPermission } = usePermissions();
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [timerLoading, setTimerLoading] = useState(false);
  
  const [productionUrl, setProductionUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskComments, setTaskComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);
  const [uploadingFile, setUploadingFile] = useState<{ name: string, progress: number } | null>(null);
  
  const [submissionReport, setSubmissionReport] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');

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
  
  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ]);

  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');

  useEffect(() => {
    if (project) {
      setTaskForm(prev => ({ ...prev, projectId: project.id, clientId: project.clientId }));
    }
  }, [project]);

  // Real-time task comments listener with clinical unread stabilization
  useEffect(() => {
    if (!selectedTask?.id || !user) return;

    markTaskCommentsRead(selectedTask.id);

    const q = query(
      collection(db, 'tasks', selectedTask.id, 'comments'),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      const comments = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      
      // Clinical filter: Client nodes cannot see internal narratives
      const filtered = isStaffMember 
        ? comments 
        : comments.filter((c: any) => !c.isInternal);
        
      setTaskComments(filtered);
      setTimeout(() => chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });

    return () => unsub();
  }, [selectedTask?.id, user?.uid, isStaffMember]);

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
      setTaskForm({ 
        title: '', description: '', priority: 'NORMAL', assignees: [], 
        estimatedHours: 0, startDate: '', dueDate: '', systemId: '', 
        checklist: [], projectId: id as string, clientId: project?.clientId || '' 
      });
    }
    setIsProcessing(false);
  };

  const handleSubmitReview = async () => {
    if (!selectedTask || !submissionReport) return;
    setIsProcessing(true);
    const res = await submitTaskForReview(selectedTask.id, submissionReport);
    if (res.success) {
      toast({ title: "Mission Node Submitted", description: "Oversight mesh notified." });
      setIsSubmitDialogOpen(false);
      setIsTaskDetailOpen(false);
      setSubmissionReport('');
    }
    setIsProcessing(false);
  };

  const handleReviewDecision = async (decision: 'approve' | 'request_changes') => {
    if (!selectedTask || !reviewFeedback) return;
    setIsProcessing(true);
    const res = await reviewTaskDecision(selectedTask.id, decision, reviewFeedback);
    if (res.success) {
      toast({ title: "Decision Stabilized", description: `Task node ${decision}d.` });
      setIsReviewDialogOpen(false);
      setIsTaskDetailOpen(false);
      setReviewFeedback('');
    }
    setIsProcessing(false);
  };

  const handleAddComment = async (e: React.FormEvent, file?: { url: string, name: string }) => {
    e?.preventDefault();
    if ((!newComment.trim() && !file) || !selectedTask) return;
    
    const content = newComment.trim();
    setNewComment('');
    
    const res = await addTaskComment(selectedTask.id, content, isInternalComment, file);
    if (res.success) {
      triggerSound('SENT');
    } else {
      toast({ variant: 'destructive', title: 'Dispatch Failed', description: res.error });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedTask || !user) return;

    setUploadingFile({ name: file.name, progress: 0 });
    try {
      const storageRef = ref(storage, `tasks/${selectedTask.id}/chat/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await handleAddComment(null as any, { url, name: file.name });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Upload Failed' });
    } finally {
      setUploadingFile(null);
    }
  };

  const handleToggleTimer = async (task: any) => {
    if (!user) return;
    setTimerLoading(true);
    const activeEntry = timeEntries.find((e: any) => e.taskId === task.id);
    const isRunning = activeEntry?.status === 'RUNNING';

    try {
      if (isRunning) {
        await pauseTimer(user.uid, task.id);
        triggerSound('RECEIVED');
      } else {
        await startTimer(user.uid, task.id, id as string);
        triggerSound('SENT');
      }
    } finally {
      setTimerLoading(false);
    }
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
               </Card>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black tracking-tight">Mission Ledger</h3>
                  {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl shadow-primary/20">
                      <Plus className="w-4 h-4" /> Initialize Task Node
                    </Button>
                  )}
               </div>

               <div className="grid grid-cols-1 gap-4">
                 {tasks.map((task: any) => {
                   const isBeingTimed = timeEntries?.some((e: any) => e.taskId === task.id && e.status === 'RUNNING');
                   return (
                     <Card 
                      key={task.id} 
                      onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }}
                      className={cn(
                        "border-none glass-card group cursor-pointer hover:bg-primary/[0.02] hover:scale-[1.01] transition-all duration-500 overflow-hidden",
                        isBeingTimed && "ring-2 ring-primary"
                      )}
                     >
                        <CardContent className="p-6 md:p-8 flex items-center justify-between">
                           <div className="flex items-center gap-6 flex-1 min-w-0">
                              <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                                task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : 
                                task.priority === 'URGENT' || task.priority === 'CRITICAL' ? "bg-destructive/10 border-destructive/20 text-destructive" :
                                "bg-primary/5 border-primary/20 text-primary group-hover:scale-110",
                                isBeingTimed && "animate-pulse"
                              )}>
                                 {isBeingTimed ? <Timer className="w-6 h-6 animate-spin-slow" /> : task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                              </div>
                              <div className="min-w-0">
                                 <h4 className="text-lg font-black tracking-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                                 <div className="flex items-center gap-4 mt-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <span className="flex items-center gap-1.5"><StatusIndicator status={task.status === 'APPROVED' ? 'success' : task.status === 'SUBMITTED' ? 'info' : 'pending'} label={task.status} showDot={false} /></span>
                                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.dueDate || 'No Due Date'}</span>
                                 </div>
                              </div>
                           </div>
                           <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </CardContent>
                     </Card>
                   );
                 })}
               </div>
            </TabsContent>

            <TabsContent value="docs" className="animate-fade-in-up">
               <EmptyState icon={FileText} title="Artifact Mesh Quiescent" description="Production blueprints and reports will be forensicially archived here." />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Task Injection Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Task Injection</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate high-fidelity technical requirements.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</Label>
                <Input placeholder="e.g. Infrastructure Hardening Phase 1" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 text-lg font-bold" />
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Objective</Label>
                <Textarea placeholder="Define requirements..." className="min-h-[120px] rounded-3xl" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} />
             </div>
          </div>
          <DialogFooter>
             <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button>
             <Button onClick={handleCreateTask} disabled={isProcessing || !taskForm.title} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Propagate Task"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Detail Hub (Communication Mesh Integrated) */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[85vh]">
          {selectedTask && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row justify-between items-start gap-8">
                 <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-3">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedTask.displayId}</Badge>
                       <StatusIndicator status={selectedTask.status === 'APPROVED' ? 'success' : selectedTask.status === 'SUBMITTED' ? 'info' : 'pending'} label={selectedTask.status} />
                    </div>
                    <DialogTitle className="text-4xl font-black tracking-tight leading-none">{selectedTask.title}</DialogTitle>
                 </div>
                 <Button variant="ghost" size="icon" onClick={() => setIsTaskDetailOpen(false)} className="h-12 w-12 rounded-2xl"><X className="w-6 h-6" /></Button>
              </header>

              <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12 border-r border-border/30">
                    {selectedTask.status === 'CHANGES_REQUESTED' && (
                       <div className="p-6 bg-destructive/5 border border-destructive/20 rounded-[2rem] space-y-3">
                          <h4 className="text-[10px] font-black uppercase text-destructive tracking-widest flex items-center gap-2">
                             <AlertCircle className="w-4 h-4" /> Revision Narrative
                          </h4>
                          <p className="text-sm font-bold text-destructive/80 leading-relaxed italic">"{selectedTask.reviewFeedback}"</p>
                       </div>
                    )}

                    <div className="space-y-4">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Rocket className="w-4 h-4" /> Objective</h3>
                       <div className="text-base font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap bg-secondary/5 p-8 rounded-[2rem] border border-border/50">
                          {selectedTask.description}
                       </div>
                    </div>

                    <div className="space-y-6">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><CheckSquare className="w-4 h-4" /> Checklist</h3>
                       <div className="space-y-3">
                          {selectedTask.checklist?.map((item: any) => (
                            <div key={item.id} className="flex items-center gap-4 p-5 bg-secondary/10 rounded-2xl border border-border/50">
                               {item.completed ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <Square className="w-6 h-6 text-muted-foreground" />}
                               <span className={cn("text-sm font-bold", item.completed && "line-through opacity-40")}>{item.label}</span>
                            </div>
                          ))}
                       </div>
                    </div>

                    {selectedTask.status === 'SUBMITTED' && (
                       <div className="space-y-4">
                          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Submission Report</h3>
                          <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/20 text-sm font-medium leading-relaxed italic">
                             {selectedTask.submissionReport}
                          </div>
                       </div>
                    )}
                 </div>

                 {/* Communication Mesh Sidebar */}
                 <div className="w-full xl:w-[400px] bg-secondary/5 flex flex-col overflow-hidden">
                    <header className="p-6 border-b border-border/30 bg-background/50 backdrop-blur-md flex items-center justify-between">
                       <div className="space-y-1">
                          <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-primary" /> Task Mesh Chat
                          </h3>
                          {isStaffMember && (
                            <div className="flex items-center gap-2 mt-2">
                               <Switch checked={isInternalComment} onCheckedChange={setIsInternalComment} className="scale-75" />
                               <span className={cn("text-[8px] font-black uppercase tracking-tighter", isInternalComment ? "text-primary" : "text-muted-foreground")}>
                                 {isInternalComment ? 'Internal Only' : 'Client Visible'}
                               </span>
                            </div>
                          )}
                       </div>
                    </header>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-secondary/10" ref={chatScrollRef}>
                       {taskComments.length === 0 ? (
                         <div className="flex flex-col items-center justify-center h-full opacity-20 text-center space-y-4">
                            <MessageSquare className="w-12 h-12" />
                            <p className="text-[10px] font-black uppercase tracking-widest">No dispatches recorded.</p>
                         </div>
                       ) : (
                         taskComments.map((comment) => {
                           const isMe = comment.authorUid === user?.uid;
                           const isAllRead = selectedTask.assignees?.every((p: string) => comment.readBy?.includes(p));

                           return (
                             <div key={comment.id} className={cn("flex flex-col max-w-[90%] gap-2", isMe ? "ml-auto items-end" : "items-start")}>
                                <div className="flex items-center gap-2 px-1">
                                   <span className="text-[9px] font-black uppercase text-primary/70">{comment.authorName}</span>
                                   {comment.isInternal && <Shield className="w-2.5 h-2.5 text-primary opacity-40" title="Internal Dispatch" />}
                                </div>
                                
                                <div className={cn(
                                  "p-4 rounded-2xl text-xs font-medium leading-relaxed shadow-sm",
                                  isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border/50 rounded-tl-none"
                                )}>
                                   {comment.fileUrl ? (
                                      <div className="flex items-center gap-4 p-2 bg-black/5 rounded-xl">
                                         <File className="w-5 h-5" />
                                         <span className="text-[10px] font-bold truncate max-w-[120px]">{comment.fileName}</span>
                                         <Button variant="ghost" size="icon" className="h-7 w-7 text-white" onClick={() => window.open(comment.fileUrl)}>
                                            <Download className="w-3.5 h-3.5" />
                                         </Button>
                                      </div>
                                   ) : (
                                      comment.content
                                   )}
                                </div>

                                <div className="flex items-center gap-2 px-1 opacity-40">
                                   <span className="text-[8px] font-bold">{comment.createdAt ? format(comment.createdAt.toDate(), 'HH:mm') : 'Syncing'}</span>
                                   {isMe && isStaffMember && (isAllRead ? <CheckCircle2 className="w-2.5 h-2.5 text-primary" /> : <Clock className="w-2.5 h-2.5" />)}
                                </div>
                             </div>
                           );
                         })
                       )}
                       {uploadingFile && (
                         <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 animate-pulse">
                            <p className="text-[9px] font-black uppercase text-primary mb-2">Propagating Artifact: {uploadingFile.name}</p>
                            <Progress value={uploadingFile.progress} className="h-1" />
                         </div>
                       )}
                    </div>

                    <footer className="p-6 border-t border-border/30 bg-background/50">
                       <form onSubmit={handleAddComment} className="space-y-4">
                          <div className="relative group">
                             <Textarea 
                              placeholder="Inject communication node..." 
                              className="pr-12 min-h-[80px] rounded-2xl text-xs bg-background shadow-inner resize-none focus:ring-1 focus:ring-primary/20"
                              value={newComment}
                              onChange={e => setNewComment(e.target.value)}
                             />
                             <div className="absolute right-2 bottom-2 flex items-center gap-1">
                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => fileInputRef.current?.click()}>
                                   <Paperclip className="w-4 h-4 opacity-40 hover:opacity-100" />
                                </Button>
                                <Button type="submit" size="icon" className="h-8 w-8 rounded-lg" disabled={!newComment.trim()}>
                                   <SendHorizontal className="w-4 h-4" />
                                </Button>
                             </div>
                          </div>
                          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                       </form>
                    </footer>
                 </div>
              </div>

              <footer className="p-8 border-t border-border/30 bg-background flex flex-col sm:flex-row justify-between items-center gap-6">
                 <div className="flex items-center gap-8">
                    <Button 
                      onClick={() => handleToggleTimer(selectedTask)} 
                      disabled={timerLoading}
                      className="h-12 px-8 rounded-2xl shadow-xl font-black uppercase text-[10px] tracking-widest gap-2"
                    >
                      {timeEntries.find((e: any) => e.taskId === selectedTask.id && e.status === 'RUNNING') ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      Session Toggle
                    </Button>
                    <div className="text-right">
                       <p className="text-[9px] font-black uppercase opacity-40">Intensity (Logged)</p>
                       <p className="text-lg font-black">{selectedTask.trackedHours?.toFixed(2)}h</p>
                    </div>
                 </div>

                 <div className="flex gap-4">
                    {selectedTask.assignees?.includes(user?.uid) && (selectedTask.status === 'TODO' || selectedTask.status === 'IN_PROGRESS' || selectedTask.status === 'CHANGES_REQUESTED') && (
                       <Button onClick={() => setIsSubmitDialogOpen(true)} className="h-12 px-10 rounded-2xl shadow-2xl bg-primary gap-2 font-black uppercase text-[10px] tracking-widest">
                          <Send className="w-4 h-4" /> Submit Completion
                       </Button>
                    )}
                    {isStaffMember && selectedTask.status === 'SUBMITTED' && hasPermission(APN_PERMISSIONS.TASKS_REVIEW) && (
                       <Button onClick={() => setIsReviewDialogOpen(true)} className="h-12 px-10 rounded-2xl shadow-2xl bg-primary gap-2 font-black uppercase text-[10px] tracking-widest">
                          <ShieldCheck className="w-4 h-4" /> Adjudicate Node
                       </Button>
                    )}
                 </div>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Submission Dialog */}
      <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Technical Submission</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Inject your completion narrative and artifacts for executive review.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Completion Narrative</Label>
                <Textarea 
                  placeholder="Detail the technical delivery and specific outputs..." 
                  className="min-h-[200px] rounded-[2rem] p-6"
                  value={submissionReport}
                  onChange={e => setSubmissionReport(e.target.value)}
                />
             </div>
             <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest bg-primary/5 p-4 rounded-xl border border-primary/10">
                Ensure all checklists are stabilized and relevant artifacts are attached to the task mesh before final propagation.
             </p>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsSubmitDialogOpen(false)} disabled={isProcessing} className="flex-1">Abort</Button>
             <Button onClick={handleSubmitReview} disabled={isProcessing || !submissionReport} className="flex-1 shadow-2xl">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Stabilize Submission"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Mission Adjudication</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Record an executive decision for this technical submission.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Review Feedback Mesh</Label>
                <Textarea 
                  placeholder="Provide clinical feedback or approval justification..." 
                  className="min-h-[150px] rounded-[2rem] p-6"
                  value={reviewFeedback}
                  onChange={e => setReviewFeedback(e.target.value)}
                />
             </div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsReviewDialogOpen(false)} disabled={isProcessing} className="flex-1">Abort</Button>
             <Button variant="destructive" onClick={() => handleReviewDecision('request_changes')} disabled={isProcessing || !reviewFeedback} className="flex-1 gap-2">
                <ThumbsDown className="w-4 h-4" /> Request Revisions
             </Button>
             <Button onClick={() => handleReviewDecision('approve')} disabled={isProcessing || !reviewFeedback} className="bg-green-500 hover:bg-green-600 flex-1 gap-2 shadow-2xl">
                <ThumbsUp className="w-4 h-4" /> Approve Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
