
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  FileSignature,
  UserPlus,
  X,
  Target,
  Timer,
  TriangleAlert,
  ThumbsUp,
  RotateCcw,
  Play,
  Pause,
  StopCircle,
  TrendingUp,
  TrendingDown,
  PieChart,
  ArrowUpRight,
  CheckCircle,
  Flag,
  Send,
  Lock,
  User,
  Mail,
  Inbox,
  Rocket,
  Globe2,
  Star,
  CheckCircle2 as CheckCircle2Icon,
  MessageCircle,
  XCircle,
  Hammer,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy, query, collection, onSnapshot, limit } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format, isBefore } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { db } from '@/core/firebase/client';
import type { TaskStatus, EmailMessage, ProjectStatus } from '@/types/domain';
import { completeProjectNode, publishProjectNode } from '@/app/actions/project-management';
import { createTaskNode, submitTaskForReview, reviewTask } from '@/app/actions/task-management';
import Link from 'next/link';

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission } = usePermissions();
  
  const isClient = profile?.roles?.includes('CLIENT');
  const canComplete = hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE);
  const canPublish = hasPermission(APN_PERMISSIONS.PROJECTS_PUBLISH);
  const canReviewTasks = hasPermission(APN_PERMISSIONS.TASKS_REVIEW);

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: emails, loading: emailsLoading } = useQueryMesh<EmailMessage>('emails', [where('projectId', '==', id)]);
  const { data: timelineEvents } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: invoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: reviews } = useQueryMesh<any>('reviews', [where('projectId', '==', id)]);
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', [where('projectId', '==', id)]);
  const { data: staff } = useQueryMesh<any>('staff_members');

  // UI State
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [productionUrl, setProductionUrl] = useState('');
  
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'NORMAL', assignees: [] as string[] });
  const [reviewForm, setReviewForm] = useState({ decision: 'approve' as 'approve' | 'request_changes', feedback: '' });

  // 14-Node Definitive Lifecycle Configuration
  const lifecycleNodes = [
    { id: 'PLANNING', label: 'Planning', icon: Target },
    { id: 'APPROVED', label: 'Approval', icon: ThumbsUp },
    { id: 'TEAM_ASSIGNMENT', label: 'Team', icon: UserPlus },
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

  const currentStepIndex = useMemo(() => {
    if (!project) return 0;
    const index = lifecycleNodes.findIndex(node => node.id === project.status);
    if (project.status === 'PUBLISHED' || project.status === 'ARCHIVED') return lifecycleNodes.length - 1;
    return index === -1 ? 0 : index;
  }, [project]);

  const handleCreateTask = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await createTaskNode({
        ...taskForm,
        projectId: id,
        projectTitle: project.title,
        status: 'TODO'
      });
      if (result.success) {
        toast({ title: "Task Initialized", description: "Mission node propagated to team mesh." });
        setIsTaskDialogOpen(false);
        setTaskForm({ title: '', description: '', priority: 'NORMAL', assignees: [] });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitTask = async (taskId: string) => {
    setIsProcessing(true);
    try {
      const result = await submitTaskForReview(taskId);
      if (result.success) {
        toast({ title: "Mission Item Submitted", description: "Node waiting for clinical adjudication." });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReviewTask = async () => {
    if (!selectedTask) return;
    setIsProcessing(true);
    try {
      const result = await reviewTask(selectedTask.id, reviewForm.decision, reviewForm.feedback);
      if (result.success) {
        toast({ title: "Review Stabilized", description: `Task clinically ${reviewForm.decision === 'approve' ? 'approved' : 'returned for iterations'}.` });
        setIsReviewDialogOpen(false);
        setReviewForm({ decision: 'approve', feedback: '' });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompleteMission = async () => {
    if (!user || !productionUrl) return;
    setIsProcessing(true);
    try {
      const result = await completeProjectNode(id as string, productionUrl);
      if (result.success) {
        toast({ title: "Mission Successfully Stabilized", description: "Project completion reports and DevOps assets generated." });
        setIsCompletionDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublishMission = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await publishProjectNode(id as string);
      if (result.success) {
        toast({ title: "Mission Propagated", description: "Project has been clinically published to the global registry." });
      } else {
        toast({ variant: "destructive", title: "Publication Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'documents', label: 'Documents', icon: Paperclip },
    { id: 'activity', label: 'Activity', icon: History },
  ];

  if (projectLoading) return <div className="flex items-center justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  const pendingAgreement = agreements.find(a => a.status === 'SENT' || a.status === 'VIEWED');

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Registry
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-5xl font-black tracking-tighter text-gradient leading-none">{project?.title}</h1>
            <Badge variant={['COMPLETED', 'PUBLISHED', 'STABILIZED'].includes(project?.status) ? 'success' : 'default'}>{project?.status.replace('_', ' ')}</Badge>
          </div>
          <p className="text-muted-foreground text-lg font-medium">{client?.company}</p>
        </div>

        <div className="flex gap-4">
           {canComplete && !['COMPLETED', 'PUBLISHED', 'MONITORING', 'MAINTENANCE'].includes(project?.status) && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-xs">
                <Rocket className="w-5 h-5" /> Complete Mission
             </Button>
           )}
           {canPublish && project?.status === 'COMPLETED' && (
             <Button onClick={handlePublishMission} disabled={isProcessing} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl bg-green-600 text-white font-black uppercase tracking-widest text-xs">
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe2 className="w-5 h-5" />}
                Publish Node
             </Button>
           )}
        </div>
      </div>

      {/* 14-Node Lifecycle Roadmap */}
      <Card className="border-none glass-card bg-secondary/5 border border-border/50 overflow-hidden">
         <CardContent className="p-10">
            <div className="relative flex justify-between items-center min-w-[1200px] overflow-x-auto pb-6 custom-scrollbar">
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
                   <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4 group">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all duration-500",
                        isCompleted ? "bg-primary text-white" : isActive ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground border-border/50 opacity-60"
                      )}>
                         {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                      </div>
                      <div className="text-center w-24">
                         <p className={cn(
                           "text-[9px] font-black uppercase tracking-tighter leading-tight transition-all",
                           isActive ? "text-primary scale-110" : "text-muted-foreground opacity-60 group-hover:opacity-100"
                         )}>
                           {node.label}
                         </p>
                      </div>
                   </div>
                 );
               })}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6">Mission Control</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-end mb-1">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Mesh</span>
                    <span className="text-lg font-black">{project.progress}%</span>
                 </div>
                 <Progress value={project.progress} className="h-1.5" />
                 <div className="pt-4 space-y-3">
                    <ProjectHealthIndicator project={project} className="w-full justify-between" />
                    <div className="flex items-center gap-2 p-3 bg-secondary/10 rounded-xl">
                       <Clock className="w-4 h-4 text-muted-foreground" />
                       <span className="text-[10px] font-bold uppercase tracking-tighter">
                          Due: {project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'UNSET'}
                       </span>
                    </div>
                 </div>
              </div>
           </Card>

           <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary ml-1">Action Registry</h3>
              {pendingAgreement && (
                <Link href={`/dashboard/agreements/${pendingAgreement.id}`} className="block">
                  <Card className="border-none glass-card p-6 bg-orange-500/5 border-orange-500/20 hover:bg-orange-500/10 transition-all group">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center"><FileSignature className="w-5 h-5 text-orange-500" /></div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[10px] font-black uppercase text-orange-600">Pending Execution</p>
                           <p className="text-sm font-bold truncate group-hover:text-orange-700 transition-colors">Sign Strategic Instrument</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-orange-500" />
                     </div>
                  </Card>
                </Link>
              )}
           </div>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
              {tabItems.map(item => (
                <TabsTrigger key={item.id} value={item.id} className="px-5 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary font-bold gap-2">
                  <item.icon className="w-4 h-4" /> {item.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="overview" className="animate-fade-in-up space-y-8">
               <Card className="border-none glass-card p-10">
                 <div className="space-y-6">
                    <h3 className="text-2xl font-black tracking-tight">Mission Narrative</h3>
                    <p className="text-muted-foreground leading-relaxed text-lg">{project.description}</p>
                 </div>
               </Card>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center px-4">
                  <h3 className="text-xl font-black tracking-tight flex items-center gap-3"><ClipboardCheck className="w-6 h-6 text-primary" /> Mission Workspace</h3>
                  {!isClient && <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-10 gap-2 text-xs font-black uppercase tracking-widest"><Plus className="w-4 h-4" /> Add Task</Button>}
               </div>

               {tasksLoading ? <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div> : tasks.length === 0 ? <EmptyState icon={ClipboardCheck} title="Workspace Clean" description="No active tasks have been synchronized for this cycle." /> : (
                 <div className="space-y-3">
                    {tasks.map((task: any) => {
                       const isAssignee = task.assignees?.includes(user?.uid);
                       const canReview = canReviewTasks && task.status === 'SUBMITTED';

                       return (
                        <Card key={task.id} className="border-none glass-card group transition-all">
                          <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                            <div className="flex items-center gap-6 min-w-0">
                               <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/5 border-primary/20 text-primary")}>
                                  {task.status === 'APPROVED' ? <CheckCircle2Icon className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                               </div>
                               <div>
                                  <p className="font-bold text-sm leading-tight">{task.title}</p>
                                  <div className="flex items-center gap-3 mt-1">
                                     <StatusIndicator status={task.status === 'APPROVED' ? 'success' : task.status === 'SUBMITTED' ? 'info' : task.status === 'CHANGES_REQUESTED' ? 'warning' : 'pending'} label={task.status} />
                                     <Badge variant="outline" className="text-[7px] border-border/50 uppercase tracking-tighter">{task.priority}</Badge>
                                  </div>
                               </div>
                            </div>
                            
                            <div className="flex items-center gap-4 shrink-0">
                               {isAssignee && task.status !== 'SUBMITTED' && task.status !== 'APPROVED' && (
                                 <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => handleSubmitTask(task.id)}
                                  disabled={isProcessing}
                                  className="text-[9px] font-black uppercase tracking-widest rounded-lg h-9 gap-2 border-primary/20 text-primary"
                                 >
                                   <Send className="w-3.5 h-3.5" /> Submit for Review
                                 </Button>
                               )}
                               {canReview && task.status === 'SUBMITTED' && (
                                 <Button 
                                  size="sm" 
                                  onClick={() => { setSelectedTask(task); setIsReviewDialogOpen(true); }}
                                  className="text-[9px] font-black uppercase tracking-widest rounded-lg h-9 gap-2 shadow-lg"
                                 >
                                   <ShieldCheck className="w-3.5 h-3.5" /> Adjudicate
                                 </Button>
                               )}
                               <Button variant="ghost" size="icon" className="rounded-lg h-9 w-9 border border-border/50 opacity-40 hover:opacity-100"><MoreVertical className="w-4 h-4" /></Button>
                            </div>
                          </CardContent>
                        </Card>
                       );
                    })}
                 </div>
               )}
            </TabsContent>

            <TabsContent value="emails" className="animate-fade-in-up">
               {emailsLoading ? <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div> : emails.length === 0 ? <EmptyState icon={Mail} title="No Linked Dispatches" description="No corporate email nodes have been clinically anchored to this mission." /> : (
                 <div className="space-y-4">
                    {emails.map(msg => (
                      <Card key={msg.id} className="border-none glass-card p-6 group hover:bg-primary/5 transition-all">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-4">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                                 {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                              </div>
                              <div>
                                 <p className="font-bold text-sm">{msg.subject}</p>
                                 <p className="text-[10px] font-black uppercase text-muted-foreground">{format(msg.timestamp?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}</p>
                              </div>
                           </div>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed ml-14">{msg.body}</p>
                      </Card>
                    ))}
                 </div>
               )}
            </TabsContent>

            <TabsContent value="activity" className="animate-fade-in-up">
               <Card className="border-none glass-card p-10 space-y-12">
                  {timelineEvents.map((ev: any, i: number) => (
                    <div key={i} className="flex gap-8 relative group">
                       {i !== timelineEvents.length - 1 && <div className="absolute left-[27px] top-14 bottom-[-48px] w-[2px] bg-border/30" />}
                       <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0 border border-border/50 group-hover:bg-primary/5 group-hover:border-primary/20 transition-all"><Activity className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" /></div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">{ev.action?.replace(/_/g, ' ')}</p>
                          <p className="text-lg font-bold text-foreground leading-tight">{ev.actorEmail} stabilized a mission node.</p>
                          <p className="text-xs font-medium text-muted-foreground">{ev.createdAt ? format(ev.createdAt.toDate(), 'MMMM dd, yyyy HH:mm:ss') : 'Just now'}</p>
                       </div>
                    </div>
                  ))}
               </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Task Initiation Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-10">
          <DialogHeader className="space-y-2"><DialogTitle className="text-2xl font-black">Add Mission Task</DialogTitle></DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-1.5"><label className="text-[10px] font-black uppercase ml-1">Task Title</label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} /></div>
             <div className="space-y-1.5"><label className="text-[10px] font-black uppercase ml-1">Narrative</label><Textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                   <label className="text-[10px] font-black uppercase ml-1">Priority</label>
                   <Select value={taskForm.priority} onValueChange={v => setTaskForm({...taskForm, priority: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                         <SelectItem value="NORMAL">Normal</SelectItem>
                         <SelectItem value="HIGH">High</SelectItem>
                         <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button><Button onClick={handleCreateTask} disabled={isProcessing}>Initialize Task</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Task Adjudication Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-10">
          <DialogHeader className="space-y-2 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20"><ShieldCheck className="w-8 h-8 text-primary" /></div>
             <DialogTitle className="text-2xl font-black">Mission Adjudication</DialogTitle>
             <DialogDescription className="text-sm font-medium">Verify execution quality for task {selectedTask?.displayId}.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase ml-1">Decision Mesh</label>
                <Select value={reviewForm.decision} onValueChange={(v: any) => setReviewForm({...reviewForm, decision: v})}>
                   <SelectTrigger className="h-14 rounded-2xl text-lg font-bold"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-2xl">
                      <SelectItem value="approve">Stabilize (Approve)</SelectItem>
                      <SelectItem value="request_changes">Request Refinement</SelectItem>
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase ml-1">Feedback Narrative</label>
                <Textarea placeholder="Provide clinical feedback for the assignee..." value={reviewForm.feedback} onChange={e => setReviewForm({...reviewForm, feedback: e.target.value})} className="min-h-[120px] rounded-[1.5rem]" />
             </div>
          </div>
          <DialogFooter className="pt-6 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsReviewDialogOpen(false)}>Abort</Button>
             <Button onClick={handleReviewTask} disabled={isProcessing} className="px-12 shadow-2xl">Record Decision</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Completion Stabilization Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
         <DialogContent className="glass-card border-none max-xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4 text-center">
               <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto border border-primary/20"><Rocket className="w-10 h-10 text-primary" /></div>
               <DialogTitle className="text-3xl font-black tracking-tight">Mission Stabilization</DialogTitle>
               <DialogDescription className="text-lg font-medium">Capture the final production endpoint to complete the delivery handshake.</DialogDescription>
            </DialogHeader>
            <div className="py-8 space-y-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Approved Production URL</label>
                  <div className="relative">
                     <Globe2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                     <Input placeholder="https://www.example.com" className="pl-12 h-14 text-lg font-bold rounded-2xl" value={productionUrl} onChange={e => setProductionUrl(e.target.value)} />
                  </div>
               </div>
            </div>
            <DialogFooter className="pt-8 border-t border-border/20">
               <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)}>Abort</Button>
               <Button onClick={handleCompleteMission} disabled={isProcessing || !productionUrl} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                  Finalize Stabilization
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}
