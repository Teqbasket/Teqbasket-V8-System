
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
  ExternalLink,
  ImageIcon,
  Link as LinkIcon,
  BadgeCheck,
  Lock,
  Binary,
  Save,
  Upload,
  RotateCcw,
  Cloud,
  RefreshCcw
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db, storage } from '@/core/firebase/client';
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
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { useAudio } from '@/hooks/use-audio';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { completeProjectNode, updateProjectShowcase, publishProjectNode } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { startTimer, pauseTimer } from '@/app/actions/time-tracking';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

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
  const logoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [timerLoading, setTimerLoading] = useState(false);
  
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastLogoFile, setLastLogoFile] = useState<File | null>(null);

  const [projectUploadProgress, setProjectUploadProgress] = useState(0);
  const [projectUploadError, setProjectUploadError] = useState<string | null>(null);
  const [lastProjectFile, setLastProjectFile] = useState<File | null>(null);
  
  const [productionUrl, setProductionUrl] = useState('');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskComments, setTaskComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(true);

  const [showcaseForm, setShowcaseForm] = useState({
    publicDisplayName: '',
    clientLogo: '',
    tagline: '',
    portfolioLink: '',
    linkType: 'PRODUCTION_URL' as any,
    isEnabled: false,
    isApproved: false,
    displayOrder: 0,
    technologies: [] as string[]
  });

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
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [], 100);
  const { data: allProjects } = useQueryMesh<any>('projects', [], 100);
  const { data: allClients } = useQueryMesh<any>('clients', [], 100);
  const { data: techStack } = useQueryMesh<any>('managed_content', [where('category', '==', 'TECHNOLOGY'), where('status', '==', 'published')]);
  
  // --- LICENSE SYNC MESH ---
  const { data: entitlements, loading: loadingEntitlements } = useQueryMesh<any>('purchase_entitlements', [where('projectId', '==', id)], 1);
  const entitlement = entitlements?.[0];

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('userId', '==', user?.uid || ''),
    where('date', '==', format(new Date(), 'yyyy-MM-dd'))
  ]);

  useEffect(() => {
    if (project?.showcaseMetadata) {
      setShowcaseForm({
        publicDisplayName: project.showcaseMetadata.publicDisplayName || '',
        clientLogo: project.showcaseMetadata.clientLogo || '',
        tagline: project.showcaseMetadata.tagline || '',
        portfolioLink: project.showcaseMetadata.portfolioLink || '',
        linkType: project.showcaseMetadata.linkType || 'PRODUCTION_URL',
        isEnabled: project.showcaseMetadata.isEnabled || false,
        isApproved: project.showcaseMetadata.isApproved || false,
        displayOrder: project.showcaseMetadata.displayOrder || 0,
        technologies: project.showcaseMetadata.technologies || []
      });
    }
  }, [project]);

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

  const financeMetrics = useMemo(() => {
    const totalIncome = projectIncome.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const totalExpenses = projectExpenses.reduce((acc, curr) => acc + (curr.amount || 0) + (curr.taxAmount || 0), 0);
    const grossProfit = totalIncome - totalExpenses;
    const margin = totalIncome > 0 ? (grossProfit / totalIncome) * 100 : 0;
    const outstanding = projectInvoices.filter(i => i.status !== 'PAID').reduce((acc, curr) => acc + (curr.balance || 0), 0);
    const projectCost = project?.cost || 0;
    const totalBudget = project?.budget || 0;
    const threshold = project?.budgetWarningThreshold || 0.8;

    const budgetStatus = totalBudget > 0 ? (totalExpenses / totalBudget) : 0;
    const isAtThreshold = budgetStatus >= threshold;
    const isOverBudget = budgetStatus >= 1.0;

    // Internal Margin Telemetry
    const estInternalCost = project?.internalEstimatedCost || 0;
    const estProfit = projectCost - estInternalCost;
    const estMargin = projectCost > 0 ? (estProfit / projectCost) * 100 : 0;

    return { 
      totalIncome, totalExpenses, grossProfit, margin, outstanding, projectCost, totalBudget, 
      budgetStatus: budgetStatus * 100, isAtThreshold, isOverBudget,
      estInternalCost, estProfit, estMargin
    };
  }, [projectIncome, projectExpenses, projectInvoices, project]);

  const handleCreateTask = async () => {
    if (!user || !taskForm.projectId) return;
    setIsProcessing(true);
    const result = await createTaskNode({ 
      ...taskForm, 
      projectTitle: allProjects.find(p => p.id === taskForm.projectId)?.title || 'Unknown',
      clientName: allClients.find(c => c.id === taskForm.clientId)?.company || 'Unknown'
    });
    if (result.success) {
      toast({ title: "Task Created" });
      setIsTaskDialogOpen(false);
    }
    setIsProcessing(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    const content = newComment.trim();
    setNewComment('');
    const res = await addTaskComment(selectedTask.id, content, isInternalComment);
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

  const performLogoUpload = async (file: File) => {
    setUploadError(null);
    setUploadProgress(1);
    const localUrl = URL.createObjectURL(file);
    setShowcaseForm(prev => ({ ...prev, clientLogo: localUrl }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `projects/logos/${project.id}/${timestamp}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}.webp`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);
      
      uploadTask.on('state_changed',
        (snap) => setUploadProgress(Math.max((snap.bytesTransferred / snap.totalBytes) * 100, 1)),
        (err) => { setUploadError(err.message); setUploadProgress(0); },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setShowcaseForm(prev => ({ ...prev, clientLogo: url }));
          setUploadProgress(0);
          setUploadError(null);
          toast({ title: "Logo Synchronized" });
          URL.revokeObjectURL(localUrl);
        }
      );
    } catch (err: any) { setUploadError(err.message); setUploadProgress(0); }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !project) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Logo exceeds 2MB limit." });
      return;
    }
    setLastLogoFile(file);
    performLogoUpload(file);
  };

  const performProjectImageUpload = async (file: File) => {
    setProjectUploadError(null);
    setProjectUploadProgress(1);
    const localUrl = URL.createObjectURL(file);
    // Temporary UI update
    await updateDoc(doc(db, 'projects', project.id), { image: localUrl });

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `projects/visuals/${project.id}/${timestamp}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}.webp`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snap) => setProjectUploadProgress(Math.max((snap.bytesTransferred / snap.totalBytes) * 100, 1)),
        (err) => { setProjectUploadError(err.message); setProjectUploadProgress(0); },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          await updateDoc(doc(db, 'projects', project.id), {
            image: url,
            updatedAt: serverTimestamp()
          });
          setProjectUploadProgress(0);
          setProjectUploadError(null);
          toast({ title: "Project Visual Synchronized" });
          URL.revokeObjectURL(localUrl);
        }
      );
    } catch (err: any) { setProjectUploadError(err.message); setProjectUploadProgress(0); }
  };

  const handleProjectImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !project) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Project visual exceeds 2MB limit." });
      return;
    }
    setLastProjectFile(file);
    performProjectImageUpload(file);
  };

  const handleUpdateShowcase = async () => {
    if (!project) return;
    setIsProcessing(true);
    try {
      const result = await updateProjectShowcase(project.id, showcaseForm);
      if (result.success) toast({ title: "Showcase Updated" });
    } finally { setIsProcessing(false); }
  };

  const handlePublish = async () => {
    if (!project) return;
    setIsProcessing(true);
    try {
      const result = await publishProjectNode(project.id);
      if (result.success) toast({ title: "Project Published" });
    } finally { setIsProcessing(false); }
  };

  const handleRetrySync = async () => {
    if (!entitlement?.id) return;
    setIsProcessing(true);
    try {
      const result = await retryEntitlementSyncAction(entitlement.id);
      if (result.success) {
        toast({ title: "Sync Synchronized", description: "Handshake propagated to License Platform." });
      } else {
        toast({ variant: "destructive", title: "Sync Refused", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleTechnology = (techId: string) => {
    const current = showcaseForm.technologies || [];
    const updated = current.includes(techId) ? current.filter(id => id !== techId) : [...current, techId];
    setShowcaseForm({ ...showcaseForm, technologies: updated });
  };

  if (projectLoading) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">{project?.title}</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">{client?.company || 'Loading Entity...'}</p>
        </div>
        <div className="flex gap-4">
           {hasPermission(APN_PERMISSIONS.PROJECTS_COMPLETE) && project?.status !== 'COMPLETED' && project?.status !== 'PUBLISHED' && (
             <Button onClick={() => setIsCompletionDialogOpen(true)} className="h-14 px-10 rounded-2xl gap-3 shadow-2xl">
                <Rocket className="w-5 h-5" /> Complete Project
             </Button>
           )}
        </div>
      </div>

      <Card className="border-none glass-card bg-secondary/5 border border-border/50 overflow-hidden hidden md:block">
         <CardContent className="p-10">
            <div className="relative flex justify-between items-center min-w-[1000px] overflow-x-auto pb-6">
               <div className="absolute top-[27px] left-0 right-0 h-[2px] bg-border/30 z-0 mx-8" />
               <div className="absolute top-[27px] left-0 h-[2px] bg-primary z-0 transition-all duration-1000 mx-8" style={{ width: `${(currentStepIndex / (lifecycleNodes.length - 1)) * 95}%` }} />
               {lifecycleNodes.map((node, idx) => (
                 <div key={node.id} className="relative z-10 flex flex-col items-center gap-4 px-4">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-background transition-all", idx < currentStepIndex ? "bg-primary text-white" : idx === currentStepIndex ? "bg-background border-primary text-primary shadow-xl scale-110" : "bg-secondary text-muted-foreground opacity-60")}>
                       <node.icon className="w-6 h-6" />
                    </div>
                    <p className={cn("text-[9px] font-black uppercase tracking-tighter text-center w-20", idx === currentStepIndex ? "text-primary" : "text-muted-foreground")}>{node.label}</p>
                 </div>
               ))}
            </div>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-1 space-y-8">
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><Target className="w-4 h-4" /> Progress</h3>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] font-black uppercase opacity-60">Completion</span>
                        <span className="text-xl font-black tracking-tighter">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-1.5" />
                 </div>
                 <div className="space-y-4 pt-4">
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[9px] font-black uppercase text-muted-foreground">Status</p>
                       <Badge variant="outline" className="mt-1 w-full justify-center py-1.5 bg-background font-black border-primary/20 text-primary">{project.status}</Badge>
                    </div>
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                       <p className="text-[9px] font-black uppercase text-muted-foreground">Target Date</p>
                       <p className="text-sm font-bold mt-1">{project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'Not set'}</p>
                    </div>
                 </div>
              </div>
           </Card>
           
           <Card className="border-none glass-card p-8">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Finances</h3>
              <div className="space-y-6">
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-muted-foreground">Outstanding</span>
                    <span className={cn("font-black text-sm", financeMetrics.outstanding > 0 ? "text-destructive" : "text-green-500")}>
                       ${financeMetrics.outstanding.toLocaleString()}
                    </span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-muted-foreground">Project Fee</span>
                    <span className="font-black text-sm">${financeMetrics.projectCost.toLocaleString()}</span>
                 </div>
              </div>
           </Card>

           <Card className="border-none glass-card p-8 border-l-4 border-primary">
              <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                 <Cloud className="w-4 h-4" /> License Platform
              </h3>
              <div className="space-y-6">
                 <div className="space-y-1.5">
                    <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Sync Status</p>
                    <StatusIndicator 
                      status={!project.requiresLicense ? 'SECONDARY' : (entitlement?.syncStatus || 'not_sent')} 
                      label={!project.requiresLicense ? 'Not Required' : (entitlement?.syncStatus === 'not_sent' ? 'Not Sent' : entitlement?.syncStatus === 'synced' ? 'Synced' : entitlement?.syncStatus === 'failed' ? 'Failed' : 'Processing')} 
                    />
                 </div>

                 {entitlement?.syncStatus === 'synced' && (
                    <div className="space-y-4 pt-4 border-t border-border/10 animate-fade-in-up">
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Platform Reference</p>
                          <p className="text-[10px] font-mono font-bold truncate opacity-80">{entitlement.licensePlatformReferenceId || 'SYNC_NODE_V8'}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Last Handshake</p>
                          <p className="text-[10px] font-bold opacity-60">
                             {entitlement.lastSyncAt ? format(entitlement.lastSyncAt.toDate(), 'MMM dd, HH:mm') : '---'}
                          </p>
                       </div>
                    </div>
                 )}

                 {entitlement?.syncStatus === 'failed' && (
                    <div className="space-y-4 pt-4 border-t border-border/10 animate-fade-in-up">
                       <div className="p-3 bg-destructive/10 rounded-xl border border-destructive/20 flex gap-2 items-start">
                          <AlertCircle className="w-3.5 h-3.5 text-destructive shrink-0" />
                          <p className="text-[9px] font-bold text-destructive leading-tight uppercase">
                             {entitlement.lastSyncError || 'Handshake rejected by Platform.'}
                          </p>
                       </div>
                       <Button 
                        onClick={handleRetrySync} 
                        disabled={isProcessing}
                        variant="outline" 
                        size="sm" 
                        className="w-full rounded-xl gap-2 font-black uppercase text-[8px] h-9 border-destructive/20 text-destructive hover:bg-destructive/5"
                       >
                          <RefreshCcw className="w-3 h-3" /> Retry Sync
                       </Button>
                    </div>
                 )}
              </div>
           </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
              <TabsTrigger value="overview" className="px-8 py-3 rounded-xl font-bold gap-2">Overview</TabsTrigger>
              <TabsTrigger value="tasks" className="px-8 py-3 rounded-xl font-bold gap-2">Tasks</TabsTrigger>
              {isStaffMember && canSeeFinance && <TabsTrigger value="finance" className="px-8 py-3 rounded-xl font-bold gap-2">Finance</TabsTrigger>}
              {isStaffMember && <TabsTrigger value="showcase" className="px-8 py-3 rounded-xl font-bold gap-2">Showcase</TabsTrigger>}
              <TabsTrigger value="docs" className="px-8 py-3 rounded-xl font-bold gap-2">Documents</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="animate-fade-in-up space-y-8">
               <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <Card className="xl:col-span-2 border-none glass-card p-10 space-y-10">
                     <div className="space-y-6">
                        <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Rocket className="w-6 h-6 text-primary" /> Description</h3>
                        <p className="text-lg font-medium text-muted-foreground leading-relaxed">{project.description || 'No project description.'}</p>
                     </div>
                  </Card>

                  <Card className="border-none glass-card p-8 space-y-8">
                     <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Project Visual</h3>
                     <div className="relative aspect-[3/2] w-full bg-secondary/10 rounded-2xl overflow-hidden border border-border/50 group/img shadow-inner">
                        {project.image ? (
                          <Image src={project.image} alt="" fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center opacity-20"><ImageIcon className="w-12 h-12" /></div>
                        )}
                        {projectUploadProgress > 0 && (
                           <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                              <Loader2 className="w-6 h-6 animate-spin text-primary" />
                              <span className="text-[10px] font-black text-primary">{Math.round(projectUploadProgress)}%</span>
                           </div>
                        )}
                        {projectUploadError && (
                          <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                             <ShieldAlert className="w-10 h-10 text-destructive" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                           {projectUploadError ? (
                             <Button variant="outline" size="sm" onClick={() => lastProjectFile && performProjectImageUpload(lastProjectFile)} className="text-white border-white/50 hover:bg-white/10 rounded-xl font-black text-[9px] uppercase tracking-widest gap-2">
                                <RotateCcw className="w-3.5 h-3.5" /> Retry
                             </Button>
                           ) : (
                             <Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="text-white border-white/50 hover:bg-white/10 rounded-xl font-black text-[9px] uppercase tracking-widest">
                               Replace Visual
                             </Button>
                           )}
                        </div>
                     </div>
                     <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleProjectImageUpload} />
                     {projectUploadError && <p className="text-[9px] font-bold text-destructive text-center uppercase tracking-widest">{projectUploadError}</p>}
                  </Card>
               </div>
            </TabsContent>

            <TabsContent value="tasks" className="animate-fade-in-up space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black tracking-tight">Project Tasks</h3>
                  {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-2xl gap-2 h-12 shadow-xl"><Plus className="w-4 h-4" /> Add Task</Button>
                  )}
               </div>
               <div className="grid grid-cols-1 gap-4">
                 {tasks.map((task: any) => (
                   <Card key={task.id} onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }} className="border-none glass-card group cursor-pointer hover:bg-primary/[0.02] hover:scale-[1.01] transition-all duration-500">
                      <CardContent className="p-6 md:p-8 flex items-center justify-between">
                         <div className="flex items-center gap-6 flex-1 min-w-0">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border", task.status === 'APPROVED' ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-primary/5 border-primary/20 text-primary")}>
                               {task.status === 'APPROVED' ? <CheckCircle2 className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                            </div>
                            <div className="min-w-0">
                               <h4 className="text-lg font-black tracking-tight truncate group-hover:text-primary transition-colors">{task.title}</h4>
                               <div className="flex items-center gap-4 mt-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                  <StatusIndicator status={task.status} label={task.status} showDot={false} />
                                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {task.dueDate || 'No date'}</span>
                               </div>
                            </div>
                         </div>
                         <ChevronRight className="w-5 h-5 opacity-20 group-hover:opacity-100 transition-all" />
                      </CardContent>
                   </Card>
                 ))}
               </div>
            </TabsContent>

            {isStaffMember && canSeeFinance && (
              <TabsContent value="finance" className="animate-fade-in-up space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Card className="border-none glass-card p-10 space-y-10 bg-primary/[0.02] border-primary/10">
                       <div className="flex justify-between items-start">
                          <div className="space-y-1">
                             <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 font-headline">
                                <ShieldCheck className="w-6 h-6 text-primary" /> Internal Margin View
                             </h3>
                             <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Restricted Personnel Access Only</p>
                          </div>
                          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest text-primary border-primary/30">CONFIDENTIAL</Badge>
                       </div>

                       <div className="grid grid-cols-2 gap-x-12 gap-y-10">
                          <div className="space-y-1">
                             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Selling Total (Net)</p>
                             <p className="text-3xl font-black tracking-tighter">${financeMetrics.projectCost.toLocaleString()}</p>
                          </div>
                          <div className="space-y-1 text-right">
                             <p className="text-[10px] font-black uppercase tracking-widest text-accent">Estimated Internal Cost</p>
                             <p className="text-3xl font-black tracking-tighter text-accent">${financeMetrics.estInternalCost.toLocaleString()}</p>
                          </div>
                          <div className="space-y-1">
                             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Estimated Profit</p>
                             <p className={cn("text-3xl font-black tracking-tighter", financeMetrics.estProfit >= 0 ? "text-green-500" : "text-destructive")}>
                                ${financeMetrics.estProfit.toLocaleString()}
                             </p>
                          </div>
                          <div className="space-y-1 text-right">
                             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Profit Margin %</p>
                             <div className="flex flex-col items-end gap-1">
                                <span className={cn("text-3xl font-black tracking-tighter", financeMetrics.estMargin >= 20 ? "text-green-500" : "text-orange-500")}>
                                   {financeMetrics.estMargin.toFixed(1)}%
                                </span>
                                <Progress value={Math.min(100, Math.max(0, financeMetrics.estMargin))} className="h-1.5 w-24" />
                             </div>
                          </div>
                       </div>

                       <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/50 flex gap-4">
                          <Info className="w-5 h-5 text-primary shrink-0" />
                          <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                             This telemetry node is clinically isolated from the client portal. It is synthesized using the internal production estimation mesh and registry cost items.
                          </p>
                       </div>
                    </Card>

                    <Card className="border-none glass-card p-10 space-y-10">
                        <div className="space-y-1">
                           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 font-headline">
                              <BarChart3 className="w-6 h-6 text-primary" /> Budget Utilization
                           </h3>
                           <p className="text-sm font-medium text-muted-foreground">Monitoring approved expenses against mission budget.</p>
                        </div>

                        <div className="space-y-6">
                           <div className="space-y-2">
                              <div className="flex justify-between items-end mb-1">
                                 <span className="text-[10px] font-black uppercase opacity-60">Budget Burndown</span>
                                 <span className={cn("text-xl font-black", financeMetrics.isOverBudget ? "text-destructive" : "")}>{financeMetrics.budgetStatus.toFixed(1)}%</span>
                              </div>
                              <Progress value={Math.min(100, financeMetrics.budgetStatus)} className={cn("h-2", financeMetrics.isOverBudget && "[&>div]:bg-destructive")} />
                           </div>

                           <div className="grid grid-cols-2 gap-6 pt-4">
                              <div className="p-5 bg-secondary/5 rounded-[1.5rem] border border-border/50">
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Total Budget</p>
                                 <p className="text-xl font-black mt-1">${financeMetrics.totalBudget.toLocaleString()}</p>
                              </div>
                              <div className="p-5 bg-secondary/5 rounded-[1.5rem] border border-border/50">
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Actual Spent</p>
                                 <p className="text-xl font-black mt-1">${financeMetrics.totalExpenses.toLocaleString()}</p>
                              </div>
                           </div>
                        </div>

                        {financeMetrics.isAtThreshold && (
                           <div className="p-6 bg-orange-500/5 rounded-3xl border border-orange-500/20 flex gap-4">
                              <TriangleAlert className="w-6 h-6 text-orange-500 animate-pulse" />
                              <p className="text-[10px] font-black text-orange-800 uppercase tracking-widest leading-relaxed">
                                 Budget Alert: This mission has exceeded {project.budgetWarningThreshold * 100}% of its allocated production capital.
                              </p>
                           </div>
                        )}
                    </Card>
                 </div>
              </TabsContent>
            )}

            <TabsContent value="showcase" className="animate-fade-in-up space-y-8">
               <Card className="border-none glass-card p-12 space-y-10">
                  <div className="flex justify-between items-start">
                     <div className="space-y-2">
                        <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><Globe className="w-6 h-6 text-primary" /> Showcase Settings</h3>
                        <p className="text-sm font-medium text-muted-foreground">Configure how this project appears on the public website.</p>
                     </div>
                     <div className="flex items-center gap-3 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                        <Label htmlFor="showcase-enabled" className="text-[10px] font-black uppercase tracking-widest">Show in Portfolio</Label>
                        <Switch id="showcase-enabled" checked={showcaseForm.isEnabled} onCheckedChange={(c) => setShowcaseForm({...showcaseForm, isEnabled: c})} />
                     </div>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                     <div className="space-y-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Public Name</Label>
                           <Input value={showcaseForm.publicDisplayName} onChange={e => setShowcaseForm({...showcaseForm, publicDisplayName: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Tagline</Label>
                           <Input value={showcaseForm.tagline} onChange={e => setShowcaseForm({...showcaseForm, tagline: e.target.value})} />
                        </div>
                        <div className="space-y-4">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Client Logo</Label>
                           <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-2xl border border-border/50">
                              <div className="relative w-16 h-16 bg-background rounded-xl flex items-center justify-center overflow-hidden border border-border/50 shadow-inner">
                                 {showcaseForm.clientLogo ? <Image src={showcaseForm.clientLogo} alt="" fill className="object-contain p-2" /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                                 {uploadProgress > 0 && (
                                    <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                       <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                       <span className="text-[8px] font-black text-primary">{Math.round(uploadProgress)}%</span>
                                    </div>
                                 )}
                                 {uploadError && (
                                    <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                                       <ShieldAlert className="w-5 h-5 text-destructive" />
                                    </div>
                                 )}
                              </div>
                              {uploadError ? (
                                <Button variant="outline" size="sm" onClick={() => lastLogoFile && performLogoUpload(lastLogoFile)} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest gap-2">
                                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                                </Button>
                              ) : (
                                <Button variant="outline" size="sm" onClick={() => logoInputRef.current?.click()} disabled={uploadProgress > 0} className="rounded-xl h-10 px-4 text-[10px] uppercase font-black tracking-widest"><Upload className="w-3.5 h-3.5 mr-2" /> Upload Logo</Button>
                              )}
                              <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                           </div>
                           {uploadError && <p className="text-[9px] font-bold text-destructive uppercase tracking-widest">{uploadError}</p>}
                        </div>
                     </div>
                     <div className="space-y-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Link Type</Label>
                           <Select value={showcaseForm.linkType} onValueChange={(v: any) => setShowcaseForm({...showcaseForm, linkType: v})}>
                              <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                 <SelectItem value="PRODUCTION_URL">Live URL</SelectItem>
                                 <SelectItem value="CUSTOM">Custom Link</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                        <Button onClick={handleUpdateShowcase} disabled={isProcessing || uploadProgress > 0} className="w-full h-12 rounded-xl uppercase font-black tracking-widest text-[10px] shadow-lg"><Save className="w-4 h-4 mr-2" /> Save Showcase Attributes</Button>
                        {(project.status === 'COMPLETED' || project.status === 'PUBLISHED') && showcaseForm.isEnabled && (
                          <Button onClick={handlePublish} disabled={isProcessing} variant="secondary" className="w-full h-12 rounded-xl uppercase font-black tracking-widest text-[10px] shadow-lg"><Globe className="w-4 h-4 mr-2" /> Publish Now</Button>
                        )}
                     </div>
                  </div>
               </Card>
            </TabsContent>

            <TabsContent value="docs" className="animate-fade-in-up">
               <EmptyState icon={FileText} title="Project Documents" description="All project-related artifacts are stored in the Document Center." actionLabel="Go to Documents" onAction={() => router.push('/dashboard/documents')} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[80vh]">
          {selectedTask && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                 <div className="space-y-2 flex-1">
                    <Badge variant="outline" className="text-primary border-primary/20 uppercase font-black">{selectedTask.displayId}</Badge>
                    <DialogTitle className="text-3xl font-black">{selectedTask.title}</DialogTitle>
                 </div>
                 <Button variant="ghost" size="icon" onClick={() => setIsTaskDetailOpen(false)} className="rounded-xl"><X className="w-6 h-6" /></Button>
              </header>
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                 <div className="flex-1 overflow-y-auto p-8 space-y-8 border-r border-border/30">
                    <div className="space-y-4">
                       <h3 className="text-xs font-black uppercase text-primary">Task Description</h3>
                       <p className="text-sm font-medium leading-relaxed bg-secondary/5 p-6 rounded-2xl">{selectedTask.description}</p>
                    </div>
                 </div>
                 <div className="w-full md:w-80 flex flex-col bg-secondary/5">
                    <header className="p-4 border-b border-border/30 font-black text-[10px] uppercase">Task Messages</header>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={chatScrollRef}>
                       {taskComments.map((c) => (
                         <div key={c.id} className={cn("p-3 rounded-xl text-xs", c.authorUid === user?.uid ? "bg-primary text-primary-foreground ml-4" : "bg-card border border-border/50 mr-4")}>
                            <p className="font-bold text-[9px] mb-1">{c.authorName}</p>
                            {c.content}
                         </div>
                       ))}
                    </div>
                    <footer className="p-4 border-t border-border/30">
                       <form onSubmit={handleAddComment} className="flex gap-2">
                          <Input placeholder="Message..." value={newComment} onChange={e => setNewComment(e.target.value)} className="h-9 text-xs rounded-lg" />
                          <Button type="submit" size="icon" className="h-9 w-9 rounded-lg"><SendHorizontal className="w-4 h-4" /></Button>
                       </form>
                    </footer>
                 </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-2xl font-black">Add New Task</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-6">
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Title</Label><Input value={taskForm.title} onChange={e => setTaskForm({...form, title: e.target.value})} /></div>
             <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Description</Label><Textarea value={taskForm.description} onChange={e => setTaskForm({...form, description: e.target.value})} /></div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)}>Cancel</Button><Button onClick={handleCreateTask} disabled={isProcessing || !taskForm.title} className="shadow-2xl">Create Task Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12 text-center">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black">Complete Project</DialogTitle>
             <DialogDescription>Move this project to the finished registry and set the live URL.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-4">
             <Input placeholder="Live Production URL (https://...)" value={productionUrl} onChange={e => setProductionUrl(e.target.value)} className="h-12 text-center rounded-xl" />
          </div>
          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1">Cancel</Button>
             <Button onClick={async () => { setIsProcessing(true); await completeProjectNode(id as string, productionUrl); setIsProcessing(false); setIsCompletionDialogOpen(false); toast({ title: "Project Completed" }); }} disabled={isProcessing || !productionUrl} className="flex-1 shadow-2xl">Confirm Completion</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
