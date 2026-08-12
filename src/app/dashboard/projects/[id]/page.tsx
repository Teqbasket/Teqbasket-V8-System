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
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  ShieldAlert,
  Banknote,
  Receipt,
  TriangleAlert,
  BarChart3,
  FileSearch,
  ExternalLink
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
import Link from 'link';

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

  // --- FINANCIAL MESH SYNCHRONIZATION ---
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);

  const isStaffMember = profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canSeeFinance = hasPermission(APN_PERMISSIONS.FINANCE_READ);

  useEffect(() => {
    if (project) {
      setTaskForm(prev => ({ ...prev, projectId: project.id, clientId: project.clientId }));
    }
  }, [project]);

  // Real-time task comments listener
  useEffect(() => {
    if (!selectedTask?.id || !user) return;

    markTaskCommentsRead(selectedTask.id);

    const q = query(
      collection(db, 'tasks', selectedTask.id, 'comments'),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      const comments = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const filtered = isStaffMember ? comments : comments.filter((c: any) => !c.isInternal);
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

  // --- FINANCIAL & BUDGET TELEMETRY CALCULATIONS ---
  const financeMetrics = useMemo(() => {
    const totalIncome = projectIncome.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const totalExpenses = projectExpenses.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const grossProfit = totalIncome - totalExpenses;
    const margin = totalIncome > 0 ? (grossProfit / totalIncome) * 100 : 0;
    const outstanding = projectInvoices.filter(i => i.status !== 'PAID').reduce((acc, curr) => acc + (curr.balance || 0), 0);
    const projectCost = project?.cost || 0;
    const totalBudget = project?.budget || 0;
    const threshold = project?.budgetWarningThreshold || 0.8;

    // Category Level Actual vs Budget
    const catBudgets = project?.categoryBudgets || {};
    const categoryActuals: Record<string, number> = {};
    projectExpenses.forEach(exp => {
      const cat = exp.category;
      if (cat) categoryActuals[cat] = (categoryActuals[cat] || 0) + (exp.amount || 0);
    });

    const budgetStatus = totalBudget > 0 ? (totalExpenses / totalBudget) : 0;
    const isAtThreshold = budgetStatus >= threshold;
    const isOverBudget = budgetStatus >= 1.0;

    return { 
      totalIncome, 
      totalExpenses, 
      grossProfit, 
      margin, 
      outstanding, 
      projectCost, 
      totalBudget, 
      categoryActuals, 
      catBudgets,
      budgetStatus: budgetStatus * 100,
      isAtThreshold,
      isOverBudget
    };
  }, [projectIncome, projectExpenses, projectInvoices, project]);

  // --- ARTIFACT MESH AGGREGATION ---
  const financialArtifacts = useMemo(() => {
    const list: any[] = [];
    
    // Invoices
    projectInvoices.forEach(inv => {
      list.push({
        id: inv.id,
        type: 'INVOICE',
        title: `Invoice ${inv.displayId}`,
        date: inv.createdAt?.toDate(),
        url: `/dashboard/finances/invoices/${inv.id}`,
        status: inv.status
      });
    });
    
    // Expense Attachments
    projectExpenses.forEach(exp => {
      if (exp.attachments && exp.attachments.length > 0) {
        exp.attachments.forEach((att: any, idx: number) => {
          list.push({
            id: `${exp.id}-${idx}`,
            type: 'RECEIPT',
            title: att.name || `Receipt: ${exp.vendor}`,
            date: att.uploadedAt?.toDate() || exp.createdAt?.toDate(),
            url: att.url,
            status: 'STABILIZED',
            parentDisplayId: exp.displayId
          });
        });
      }
    });
    
    return list.sort((a, b) => b.date - a.date);
  }, [projectInvoices, projectExpenses]);

  const handleCreateTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing(true);
    const result = await createTaskNode({ 
      ...taskForm, 
      projectTitle: allProjects.find(p => p.id === taskForm.projectId)?.title || 'Unknown',
      clientName: allClients.find(c => c.id === taskForm.clientId)?.company || 'Unknown'
    });
    if (result.success) {
      toast({ title: "Task Initialized" });
      setIsTaskDialogOpen(false);
    }
    setIsProcessing(false);
  };

  const handleAddComment = async (e: React.FormEvent, file?: { url: string, name: string }) => {
    e?.preventDefault();
    if ((!newComment.trim() && !file) || !selectedTask) return;
    const content = newComment.trim();
    setNewComment('');
    const res = await addTaskComment(selectedTask.id, content, isInternalComment, file);
    if (res.success) triggerSound('SENT');
  };

  const handleToggleTimer = async (task: any) => {
    if (!user) return;
    setTimerLoading(true);
    const activeEntry = timeEntries.find((e: any) => e.taskId === task.id);
    const isRunning = activeEntry?.status === 'RUNNING';
    try {
      if (isRunning) { await pauseTimer(user.uid, task.id); triggerSound('RECEIVED'); }
      else { await startTimer(user.uid, task.id, id as string); triggerSound('SENT'); }
    } finally { setTimerLoading(false); }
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
               <div className="absolute top-[27px] left-0 h-[2px] bg-primary z-0 transition-all duration-1000 mx-8" style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 95}%` }} />
               {lifecycleNodes.map((node, idx) => {
                 const isCompleted = idx < currentStepIndex;
                 const isActive = idx === currentStepIndex;
                 return (
                   <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4">
                      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all", isCompleted ? "bg-primary text-white" : isActive ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground opacity-60")}>
                         <node.icon className="w-6 h-6" />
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
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><Target className="w-4 h-4" /> Mission Control</h3>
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
                       <p className="text-sm font-bold mt-1">{project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'No Target'}</p>
                    </div>
                 </div>
              </div>
           </Card>
           
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Capital Telemetry</h3>
              <div className="space-y-6">
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-muted-foreground">Outstanding</span>
                    <span className={cn("font-black text-sm", financeMetrics.outstanding > 0 ? "text-destructive" : "text-green-500")}>
                       ${financeMetrics.outstanding.toLocaleString()}
                    </span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-muted-foreground">Base Cost</span>
                    <span className="font-black text-sm">${financeMetrics.projectCost.toLocaleString()}</span>
                 </div>
                 {isStaffMember && canSeeFinance && (
                   <div className="pt-4 border-t border-border/20">
                      <div className="flex justify-between items-center">
                         <span className="text-[9px] font-black uppercase text-muted-foreground">Margin</span>
                         <Badge variant={financeMetrics.margin > 40 ? 'success' : 'warning'} className="font-black">{financeMetrics.margin.toFixed(1)}%</Badge>
                      </div>
                   </div>
                 )}
              </div>
           </Card>

           {isStaffMember && canSeeFinance && (
             <Card className={cn(
               "border-none glass-card p-8 border-l-4",
               financeMetrics.isOverBudget ? "border-destructive bg-destructive/5" : financeMetrics.isAtThreshold ? "border-orange-500 bg-orange-500/5" : "border-primary"
             )}>
                <h3 className="text-[10px] font-black uppercase tracking-widest text-primary mb-6">Budget Threshold</h3>
                <div className="space-y-4">
                   <div className="flex justify-between items-end mb-1">
                      <span className="text-[10px] font-black uppercase opacity-60">Utilization</span>
                      <span className={cn("text-xl font-black", financeMetrics.isAtThreshold ? "text-orange-600" : "")}>{financeMetrics.budgetStatus.toFixed(1)}%</span>
                   </div>
                   <Progress value={financeMetrics.budgetStatus} className={cn("h-1.5", financeMetrics.isOverBudget ? "[&>div]:bg-destructive" : financeMetrics.isAtThreshold ? "[&>div]:bg-orange-500" : "")} />
                   {financeMetrics.isAtThreshold && (
                     <div className="flex items-center gap-2 pt-2 text-[8px] font-black text-orange-600 uppercase tracking-widest">
                        <TriangleAlert className="w-3 h-3" /> Warning: Threshold Reached
                     </div>
                   )}
                </div>
             </Card>
           )}
        </div>

        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
              <TabsTrigger value="overview" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><Layout className="w-4 h-4" /> Overview</TabsTrigger>
              <TabsTrigger value="tasks" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><ClipboardCheck className="w-4 h-4" /> Mission Tasks</TabsTrigger>
              {isStaffMember && canSeeFinance && (
                <TabsTrigger value="finance" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><TrendingUp className="w-4 h-4" /> Project Finance</TabsTrigger>
              )}
              <TabsTrigger value="docs" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><FileText className="w-4 h-4" /> Artifacts</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="animate-fade-in-up space-y-8">
               <Card className="border-none glass-card p-12 space-y-12">
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Rocket className="w-6 h-6 text-primary" /> Mission Narrative</h3>
                    <p className="text-lg font-medium text-muted-foreground leading-relaxed">{project.description || 'No narrative established.'}</p>
                  </div>
               </Card>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black tracking-tight">Mission Ledger</h3>
                  {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl shadow-primary/20"><Plus className="w-4 h-4" /> Initialize Task Node</Button>
                  )}
               </div>
               <div className="grid grid-cols-1 gap-4">
                 {tasks.map((task: any) => (
                   <Card key={task.id} onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }} className="border-none glass-card group cursor-pointer hover:bg-primary/[0.02] hover:scale-[1.01] transition-all duration-500 overflow-hidden">
                      <CardContent className="p-6 md:p-8 flex items-center justify-between">
                         <div className="flex items-center gap-6 flex-1 min-w-0">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500", task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : task.priority === 'URGENT' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/20 text-primary group-hover:scale-110")}>
                               {task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                            </div>
                            <div className="min-w-0">
                               <h4 className="text-lg font-black tracking-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                               <div className="flex items-center gap-4 mt-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                  <StatusIndicator status={task.status === 'APPROVED' ? 'success' : task.status === 'SUBMITTED' ? 'info' : 'pending'} label={task.status} showDot={false} />
                                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.dueDate || 'No Due Date'}</span>
                               </div>
                            </div>
                         </div>
                         <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </CardContent>
                   </Card>
                 ))}
               </div>
            </TabsContent>

            <TabsContent value="finance" className="animate-fade-in-up space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
                     <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
                     <p className="text-4xl font-black tracking-tighter">${financeMetrics.totalIncome.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Gross Revenue</p>
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <TrendingDown className="w-8 h-8 mb-6 text-destructive" />
                     <p className="text-4xl font-black tracking-tighter text-destructive">${financeMetrics.totalExpenses.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Operational Spend</p>
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <PieChart className="w-8 h-8 mb-6 text-primary" />
                     <p className="text-4xl font-black tracking-tighter">${financeMetrics.grossProfit.toLocaleString()}</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Net Stabilization</p>
                  </Card>
                  <Card className="border-none glass-card p-8">
                     <Zap className="w-8 h-8 mb-6 text-accent" />
                     <p className="text-4xl font-black tracking-tighter">{financeMetrics.margin.toFixed(1)}%</p>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Profit Margin</p>
                  </Card>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                     {/* Category Budget Mesh */}
                     <Card className="border-none glass-card overflow-hidden">
                        <CardHeader className="p-8 border-b border-border/30">
                           <CardTitle className="text-xl font-black flex items-center gap-3"><BarChart3 className="w-6 h-6 text-primary" /> Budget Utilization Mesh</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                           {Object.keys(financeMetrics.catBudgets).length === 0 ? (
                             <p className="text-xs font-bold text-muted-foreground italic">No category allocations established for this mission.</p>
                           ) : (
                             Object.entries(financeMetrics.catBudgets).map(([cat, budget]) => {
                               const actual = financeMetrics.categoryActuals[cat] || 0;
                               const perc = budget > 0 ? (actual / (budget as number) * 100) : 0;
                               const isOver = actual > (budget as number);
                               
                               return (
                                 <div key={cat} className="space-y-3">
                                    <div className="flex justify-between items-end">
                                       <div>
                                          <p className="text-sm font-black">{cat}</p>
                                          <p className="text-[9px] font-bold text-muted-foreground uppercase">Actual: ${actual.toLocaleString()} / Limit: ${(budget as number).toLocaleString()}</p>
                                       </div>
                                       <span className={cn("text-sm font-black", isOver ? "text-destructive" : "")}>{perc.toFixed(0)}%</span>
                                    </div>
                                    <Progress value={Math.min(100, perc)} className={cn("h-1.5", isOver ? "[&>div]:bg-destructive" : perc > 80 ? "[&>div]:bg-orange-500" : "")} />
                                 </div>
                               );
                             })
                           )}
                        </CardContent>
                     </Card>

                     <Card className="border-none glass-card overflow-hidden">
                        <CardHeader className="p-8 border-b border-border/30">
                           <CardTitle className="text-xl font-black flex items-center gap-3"><Banknote className="w-6 h-6 text-primary" /> Financial Registry</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                           <div className="overflow-x-auto">
                              <table className="w-full text-left">
                                 <thead className="bg-secondary/5 border-b border-border/10">
                                    <tr>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Transaction Node</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Value</th>
                                       <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                                    </tr>
                                 </thead>
                                 <tbody className="divide-y divide-border/10">
                                    {[...projectIncome, ...projectExpenses].sort((a, b) => (b.createdAt?.toDate() || 0) - (a.createdAt?.toDate() || 0)).map((entry) => (
                                    <tr key={entry.id} className="hover:bg-secondary/5 transition-all">
                                       <td className="p-6">
                                          <p className="font-bold text-sm">{entry.category}</p>
                                          <p className="text-[9px] font-mono opacity-60 uppercase">{entry.displayId} • {entry.type}</p>
                                       </td>
                                       <td className={cn("p-6 font-black", entry.type === 'INCOME' ? "text-primary" : "text-destructive")}>
                                          {entry.type === 'INCOME' ? '+' : '-'}${entry.amount?.toLocaleString()}
                                       </td>
                                       <td className="p-6"><StatusIndicator status={entry.status === 'APPROVED' ? 'success' : 'pending'} label={entry.status} /></td>
                                    </tr>
                                    ))}
                                 </tbody>
                              </table>
                           </div>
                        </CardContent>
                     </Card>
                  </div>

                  <div className="space-y-8">
                     <Card className="border-none glass-card p-8 bg-destructive/5 border border-destructive/20 shadow-2xl shadow-destructive/10">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive mb-6 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Receivable Risk</h4>
                        <div className="space-y-6">
                           <div>
                              <p className="text-3xl font-black text-destructive">${financeMetrics.outstanding.toLocaleString()}</p>
                              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Outstanding Capital Node</p>
                           </div>
                           <div className="space-y-3">
                              {projectInvoices.filter(i => i.status !== 'PAID').slice(0, 3).map(inv => (
                                <Link key={inv.id} href={`/dashboard/finances/invoices/${inv.id}`}>
                                   <div className="flex justify-between items-center p-3 bg-background/50 rounded-xl border border-destructive/10 hover:border-destructive/30 transition-all">
                                      <span className="text-[10px] font-black font-mono">{inv.displayId}</span>
                                      <span className="text-xs font-bold text-destructive">${inv.balance?.toLocaleString()}</span>
                                   </div>
                                </Link>
                              ))}
                           </div>
                        </div>
                     </Card>

                     <Card className="border-none glass-card overflow-hidden">
                        <CardHeader className="p-8 border-b border-border/30">
                           <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><FileSearch className="w-4 h-4 text-primary" /> Artifact Mesh</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 space-y-2">
                           {financialArtifacts.length === 0 ? (
                             <p className="text-[10px] font-bold text-muted-foreground italic text-center py-8">No linked artifacts resolved.</p>
                           ) : (
                             financialArtifacts.map((art) => (
                               <div 
                                key={art.id} 
                                onClick={() => art.type === 'INVOICE' ? router.push(art.url) : window.open(art.url, '_blank')}
                                className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-transparent hover:border-primary/20 transition-all cursor-pointer group"
                               >
                                  <div className="flex items-center gap-3">
                                     <div className={cn("p-2 rounded-lg", art.type === 'INVOICE' ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent")}>
                                        {art.type === 'INVOICE' ? <Receipt className="w-3.5 h-3.5" /> : <Paperclip className="w-3.5 h-3.5" />}
                                     </div>
                                     <div className="min-w-0">
                                        <p className="text-[10px] font-bold truncate group-hover:text-primary transition-colors">{art.title}</p>
                                        <p className="text-[8px] font-black uppercase opacity-40">{art.date ? format(art.date, 'MMM dd, yyyy') : 'N/A'}</p>
                                     </div>
                                  </div>
                                  <ChevronRight className="w-3 h-3 opacity-20 group-hover:opacity-100 transition-all" />
                               </div>
                             ))
                           )}
                        </CardContent>
                     </Card>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="docs" className="animate-fade-in-up">
               <EmptyState icon={FileText} title="Registry Artifacts" description="Project blueprints, technical reports, and completion documents are archived in the Document Center." actionLabel="View in Document Hub" onAction={() => router.push('/dashboard/documents')} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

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
                    <div className="space-y-4">
                       <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Rocket className="w-4 h-4" /> Objective</h3>
                       <div className="text-base font-medium text-muted-foreground leading-relaxed whitespace-pre-wrap bg-secondary/5 p-8 rounded-[2rem] border border-border/50">{selectedTask.description}</div>
                    </div>
                 </div>
                 <div className="w-full xl:w-[400px] bg-secondary/5 flex flex-col overflow-hidden">
                    <header className="p-6 border-b border-border/30 bg-background/50 backdrop-blur-md flex items-center justify-between">
                       <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" /> Task Mesh Chat</h3>
                    </header>
                    <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={chatScrollRef}>
                       {taskComments.map((comment) => {
                          const isMe = comment.authorUid === user?.uid;
                          return (
                             <div key={comment.id} className={cn("flex flex-col max-w-[90%] gap-2", isMe ? "ml-auto items-end" : "items-start")}>
                                <span className="text-[9px] font-black uppercase text-primary/70">{comment.authorName}</span>
                                <div className={cn("p-4 rounded-2xl text-xs font-medium shadow-sm", isMe ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-card border border-border/50 rounded-tl-none")}>{comment.content}</div>
                                <span className="text-[8px] opacity-40">{comment.createdAt ? format(comment.createdAt.toDate(), 'HH:mm') : 'Syncing'}</span>
                             </div>
                          );
                       })}
                    </div>
                    <footer className="p-6 border-t border-border/30 bg-background/50">
                       <form onSubmit={handleAddComment} className="flex gap-2">
                          <Input placeholder="Enter dispatch..." value={newComment} onChange={e => setNewComment(e.target.value)} className="rounded-xl" />
                          <Button type="submit" size="icon" disabled={!newComment.trim()}><SendHorizontal className="w-4 h-4" /></Button>
                       </form>
                    </footer>
                 </div>
              </div>
              <footer className="p-8 border-t border-border/30 bg-background flex flex-col sm:flex-row justify-between items-center gap-6">
                 <div className="flex items-center gap-8">
                    <Button onClick={() => handleToggleTimer(selectedTask)} disabled={timerLoading} className="h-12 px-8 rounded-2xl shadow-xl font-black uppercase text-[10px] tracking-widest gap-2">
                      {timeEntries.find((e: any) => e.taskId === selectedTask.id && e.status === 'RUNNING') ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      Session Toggle
                    </Button>
                    <p className="text-lg font-black">{selectedTask.trackedHours?.toFixed(2)}h Logged</p>
                 </div>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Task Injection</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Initialize a new mission task node.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</Label><Input placeholder="e.g. Phase 1" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="h-12 text-lg font-bold" /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Objective</Label><Textarea placeholder="Define requirements..." className="min-h-[120px] rounded-3xl" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Abort</Button><Button onClick={handleCreateTask} disabled={isProcessing || !taskForm.title} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">{isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Propagate Task"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Rocket className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Stabilize Mission</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Transition mission to COMPLETED state and generate final delivery artifacts.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Node URL</Label>
                <Input placeholder="https://..." value={productionUrl} onChange={e => setProductionUrl(e.target.value)} className="h-12 rounded-xl" />
             </div>
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Abort</Button>
             <Button 
               onClick={async () => {
                 setIsProcessing(true);
                 await completeProjectNode(id as string, productionUrl);
                 setIsProcessing(false);
                 setIsCompletionDialogOpen(false);
                 toast({ title: "Mission Stabilized" });
               }} 
               disabled={isProcessing || !productionUrl} 
               className="flex-1 shadow-2xl bg-primary"
             >
                Confirm Stability
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

