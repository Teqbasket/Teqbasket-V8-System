'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  Banknote,
  BarChart3,
  Bell,
  Binary,
  Box,
  Briefcase, 
  Building2,
  Calculator,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Cloud,
  Code,
  Cpu,
  CreditCard,
  Download,
  DollarSign,
  Edit3, 
  ExternalLink,
  Eye,
  EyeOff,
  File as FileIconLucide,
  FileCheck,
  FileCode,
  FileEdit,
  FileSearch,
  FileText,
  Filter,
  Globe,
  Hammer,
  Headset,
  HelpCircle,
  History as HistoryIcon,
  ImageIcon,
  Inbox,
  Info,
  Layers,
  Layout,
  LayoutGrid,
  Lightbulb,
  Lock,
  Loader2, 
  Mail, 
  Megaphone,
  MessageSquare,
  Monitor,
  MonitorCheck,
  MoreVertical,
  Palette,
  Paperclip,
  Pause,
  PieChart,
  Play,
  Plus,
  PlusCircle,
  RefreshCcw,
  Rocket,
  RotateCcw,
  Save,
  Scale,
  Search,
  SearchCode,
  Send,
  SendHorizontal,
  Settings,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ShoppingCart,
  Square,
  Star,
  StopCircle,
  Target, 
  ThumbsDown,
  ThumbsUp,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Upload,
  User, 
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
  Zap,
  Gavel,
  Stethoscope,
  Terminal,
  Receipt,
  SearchX,
  Workflow,
  ListTodo,
  Timer as TimerIcon,
  Flag,
  Check,
  Hash,
  Type,
  Link as LinkIcon,
  Bold,
  Italic,
  Underline,
  List,
  BellRing,
  Circle,
  CalendarDays,
  FileSignature,
  PenTool,
  PhoneCall,
  HardDrive,
  Copy,
  Mountain
} from 'lucide-react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  addDoc, 
  serverTimestamp, 
  where, 
  limit as firestoreLimit 
} from 'firebase/firestore';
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { GlassCard, GlassSurface } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday, isToday, isTomorrow, endOfDay, differenceInDays, addDays } from 'date-fns';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { generateAPNId } from '@/lib/id-generator';
import { completeProjectNode, updateProjectShowcase, publishProjectNode, updateProjectTeam } from '@/app/actions/project-management';
import { 
  createTaskNode, 
  updateTaskNode,
  submitTaskForReview, 
  reviewTaskDecision, 
  toggleChecklistItem, 
  addTaskComment,
  markTaskCommentsRead
} from '@/app/actions/task-management';
import { clockInNode, clockOutNode, startTimer, pauseTimer, updateTimeManual } from '@/app/actions/time-tracking';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { propagateMediaToRemote, verifyAndResolveAssetNode } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { stabilizeProjectCase, stabilizeProjectVersion, purgeProjectCase, addCaseActivity } from '@/app/actions/project-history-ops';
import { useQueryMesh, useFetchMesh, useDocMesh } from '@/hooks/use-db-client';
import { usePresence } from '@/hooks/use-presence';

// --- REGISTRY CONSTANTS ---
const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low', color: 'text-blue-500' },
  { id: 'NORMAL', label: 'Normal', color: 'text-primary' },
  { id: 'HIGH', label: 'High', color: 'text-orange-500' },
  { id: 'URGENT', label: 'Urgent', color: 'text-destructive' },
  { id: 'CRITICAL', label: 'Critical', color: 'text-destructive' }
];

const LIFECYCLE_NODES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

const TargetIcon = Target;

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, TargetIcon: Target, Code, Binary, Briefcase,
  HistoryIcon: HistoryIcon, Hash, Type, LinkIcon: LinkIcon, Settings2, HelpCircle
};

export default function ProjectDetailNode() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const [activeTab, setActiveTab] = useState('overview');
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    setHasMounted(true);
    setCurrentTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  // Task specific state
  const [taskView, setTaskView] = useState<'board' | 'list'>('list');
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('ALL');
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [correctionForm, setCorrectionForm] = useState({ hours: '', reason: '' });
  
  const [tempChecklistItem, setTempChecklistItem] = useState('');
  const artifactInputRef = useRef<HTMLInputElement>(null);

  // Case specific state
  const [isCaseDialogOpen, setIsCaseDialogOpen] = useState(false);
  const [isCaseDetailOpen, setIsCaseDetailOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [caseForm, setCaseForm] = useState<any>({
    title: '',
    type: 'BUG_FIX',
    category: '',
    subcategory: '',
    description: '',
    priority: 'NORMAL',
    reportedAt: format(new Date(), 'yyyy-MM-dd'),
    assignedStaff: [],
    status: 'OPEN',
    customerNotes: '',
    internalNotes: '',
    fixSummary: '',
    versionNumber: '',
    changeLog: '',
    billingType: 'NO_CHARGE',
    quoteAmount: '0',
    paymentStatus: 'NO_CHARGE',
    transactionRef: '',
    accessPermissions: [],
    attachments: []
  });

  // Completion & Registry State
  const [isCompletionDialogOpen, setIsCompletionDialogOpen] = useState(false);
  const [completionForm, setCompletionForm] = useState({ liveApplicationUrl: '' });

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- TEMPORAL RESOLUTION KERNEL ---
  const resolveDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  const tasksConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !id) return [where('isDeleted', '==', true)];
    const constraints = [where('projectId', '==', id), where('isDeleted', '==', false)];
    if (!isStaffMember) constraints.push(where('clientId', '==', user.uid));
    constraints.push(orderBy('createdAt', 'desc'));
    return constraints;
  }, [id, isStaffMember, user?.uid, profile, permissionsLoaded]);

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', tasksConstraints, 200, permissionsLoaded && !!id);
  const { data: staffMembers } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded);
  const { data: cases } = useQueryMesh<any>(`projects/${id}/cases`, [where('isDeleted', '==', false), orderBy('reportedAt', 'desc')], 50, !!id);
  const { data: versions } = useQueryMesh<any>(`projects/${id}/versions`, [where('isDeleted', '==', false), orderBy('capturedAt', 'desc')], 50, !!id);
  const { data: projectIncome } = useQueryMesh<any>('income', [where('projectId', '==', id)]);
  const { data: projectExpenses } = useQueryMesh<any>('expenses', [where('projectId', '==', id)]);
  const { data: projectInvoices } = useQueryMesh<any>('invoices', [where('projectId', '==', id)]);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('projectId', '==', id)]);
  const { data: projectDocs } = useQueryMesh<any>('documents', [where('projectId', '==', id)]);
  const { data: domains } = useQueryMesh<any>('domains', [where('projectId', '==', id)]);
  const { data: chatRooms } = useQueryMesh<any>('chatRooms', [where('projectId', '==', id)]);
  
  // STABILIZED SELECTORS
  const { data: allProjects } = useFetchMesh<any>('projects', [], 100, permissionsLoaded && isStaffMember);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember && hasMounted);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE')], 100);
  const { data: projectLogs } = useQueryMesh<any>('auditLogs', [
    where('resourceId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], 50, !!id);
  
  const { data: requirements } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'REQUIREMENT'),
    where('status', '==', 'published')
  ]);

  const { data: timeEntries } = useQueryMesh<any>('timeEntries', [
    where('projectId', '==', id),
    where('userId', '==', user?.uid || '')
  ], 50, !!user && !!id);

  const activeTimer = useMemo(() => 
    timeEntries.find(e => e.status === 'RUNNING' && e.type === 'TASK'),
    [timeEntries]
  );

  const serviceNode = useMemo(() => 
    services.find((s: any) => s.id === project?.serviceId),
    [services, project?.serviceId]
  );

  const [taskForm, setTaskForm] = useState<any>({ 
    title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id,
    clientId: '', systemId: 'CORE', checklist: [], attachments: [], dependencies: [],
    internalBudgetItems: [], estimatedHours: '', startDate: '', dueDate: ''
  });

  const handleProjectSelect = (projId: string) => {
    const proj = allProjects.find((p: any) => p.id === projId) || project;
    if (proj) {
      setTaskForm(prev => ({
        ...prev,
        projectId: projId,
        clientId: proj.clientId
      }));
    }
  };

  const handleClientSelect = (clientId: string) => {
    setTaskForm(prev => ({ ...prev, clientId, projectId: '' }));
  };

  const handleAddChecklistItem = () => {
    if (!tempChecklistItem.trim()) return;
    const newItem = {
      id: Math.random().toString(36).slice(2),
      label: tempChecklistItem.trim(),
      completed: false
    };
    setTaskForm(prev => ({
      ...prev,
      checklist: [...(prev.checklist || []), newItem]
    }));
    setTempChecklistItem('');
  };

  const handleToggleChecklistItemInForm = (itemId: string) => {
    setTaskForm(prev => ({
      ...prev,
      checklist: (prev.checklist || []).map(item => 
        item.id === itemId ? { ...item, completed: !item.completed } : item
      )
    }));
  };

  const handleRemoveChecklistItem = (itemId: string) => {
    setTaskForm(prev => ({
      ...prev,
      checklist: (prev.checklist || []).filter(item => item.id !== itemId)
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;

    setIsProcessing('uploading_attachment');
    const currentAttachments = [...(taskForm.attachments || [])];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 100 * 1024 * 1024) { 
           toast({ variant: "destructive", title: "Scale Violation", description: `${file.name} exceeds 100MB.` });
           continue;
        }

        const formData = new FormData();
        formData.append('file', file);
        
        const result = await propagateMediaToRemote(formData, 'MEDIA');
        if (result.success && result.url) {
          currentAttachments.push({
            id: Math.random().toString(36).slice(2),
            fileName: file.name,
            url: result.url,
            size: file.size,
            mimeType: file.type,
            uploadedBy: user.uid,
            uploadedAt: new Date().toISOString()
          });
        }
      }
      setTaskForm(prev => ({ ...prev, attachments: currentAttachments }));
      toast({ title: "Attachments Stabilized" });
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title?.toLowerCase().includes(taskSearchQuery.toLowerCase()) || 
                          t.displayId?.toLowerCase().includes(taskSearchQuery.toLowerCase());
      const matchesStatus = taskStatusFilter === 'ALL' || t.status === taskStatusFilter;
      const matchesPriority = taskPriorityFilter === 'ALL' || t.priority === taskPriorityFilter;
      const matchesAssignee = taskAssigneeFilter === 'ALL' || t.assignees?.includes(taskAssigneeFilter);
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, taskSearchQuery, taskStatusFilter, taskPriorityFilter, taskAssigneeFilter]);

  const handleTitleChangeLocal = (title: string) => {
    setTaskForm((prev: any) => ({ ...prev, title }));
  };

  const handleAddBudgetItem = () => {
    setTaskForm((prev: any) => ({
      ...prev,
      internalBudgetItems: [...(prev.internalBudgetItems || []), { id: Math.random().toString(36).slice(2), label: '', amount: '0' }]
    }));
  };

  const handleSave = async () => {
    if (!user || !taskForm.projectId) return;

    if (!taskForm.title.trim() || !taskForm.description.trim()) {
      toast({ variant: "destructive", title: "Validation Error", description: "Title and Technical Narrative are mandatory." });
      return;
    }

    setIsProcessing('save');
    try {
      const projectNode = allProjects.find(p => p.id === taskForm.projectId) || project;
      const payload = {
        ...taskForm,
        clientId: projectNode?.clientId || taskForm.clientId,
        clientName: projectNode?.clientName || client?.company || 'Unknown',
        projectTitle: projectNode?.title || 'Unknown',
        estimatedHours: parseFloat(taskForm.estimatedHours) || 0
      };

      const result = selectedTask 
        ? await updateTaskNode(selectedTask.id, payload)
        : await createTaskNode(payload);

      if (result.success) { 
        toast({ title: result.displayId ? "Registry Node Updated" : "Task Initialized" }); 
        setIsTaskDialogOpen(false); 
        setTaskForm({ 
          title: '', description: '', priority: 'NORMAL', status: 'TODO', assignees: [], projectId: id, 
          internalBudgetItems: [], estimatedHours: '', startDate: '', dueDate: '', 
          clientId: '', systemId: 'CORE', checklist: [], attachments: [], dependencies: []
        });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } finally { setIsProcessing(false); }
  };

  const handleSaveCase = async () => {
    if (!user || !id) return;
    setIsProcessing('save_case');
    try {
      const result = await stabilizeProjectCase(id, {
        ...caseForm,
        projectId: id,
        clientId: project?.clientId,
      });

      if (result.success) {
        toast({ title: "Case Stabilized", description: "Discovery incident recorded in registry." });
        setIsCaseDialogOpen(false);
        setCaseForm({
          title: '', type: 'BUG_FIX', category: '', subcategory: '', description: '', priority: 'NORMAL', 
          reportedAt: format(new Date(), 'yyyy-MM-dd'), assignedStaff: [], status: 'OPEN', 
          customerNotes: '', internalNotes: '', fixSummary: '', versionNumber: '', changeLog: '',
          billingType: 'NO_CHARGE', quoteAmount: '0', paymentStatus: 'NO_CHARGE', transactionRef: '',
          accessPermissions: [], attachments: []
        });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await startTimer(user.uid, taskId, id);
      toast({ title: "Timer Started", description: "Identity node recording productivity." });
    } finally { setIsProcessing(false); }
  };

  const handlePauseTimer = async (taskId: string) => {
    if (!user) return;
    setIsProcessing(`timer-${taskId}`);
    try {
      await pauseTimer(user.uid, taskId);
      toast({ title: "Timer Paused", description: "Node state preserved in ledger." });
    } finally { setIsProcessing(false); }
  };

  const handleCorrection = async () => {
    if (!user || !selectedTask) return;
    setIsProcessing('correction');
    try {
      const res = await updateTimeManual(
        user.uid, 
        `manual-corr-${Date.now()}`, 
        parseFloat(correctionForm.hours) * 3600, 
        correctionForm.reason
      );
      if (res.success) {
        toast({ title: "Time Corrected", description: "Registry audit log updated." });
        setIsCorrectionDialogOpen(false);
        setCorrectionForm({ hours: '', reason: '' });
      } else {
        toast({ variant: 'destructive', title: 'Correction Refused', description: res.error });
      }
    } finally { setIsProcessing(false); }
  };

  const handleReviewDecision = async (taskId: string, decision: 'approve' | 'request_changes', feedback: string) => {
    setIsProcessing(taskId);
    try {
       const res = await reviewTaskDecision(taskId, decision, feedback);
       if (res.success) toast({ title: "Decision Stabilized" });
    } finally { setIsProcessing(false); }
  };

  const calculatedProgress = useMemo(() => {
    if (!tasks || tasks.length === 0) return project?.progress || 0;
    const completed = tasks.filter((t: any) => ['DONE', 'APPROVED'].includes(t.status)).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks, project?.progress]);

  const projectMembers = useMemo(() => {
    if (!project?.team || staffMembers.length === 0) return [];
    return staffMembers.filter((s: any) => project.team.includes(s.uid || s.id));
  }, [project?.team, staffMembers]);

  const workloadMesh = useMemo(() => {
    const mesh: Record<string, number> = {};
    tasks.forEach(t => {
      if (['IN_PROGRESS', 'TODO', 'READY'].includes(t.status)) {
        t.assignees?.forEach((uid: string) => {
          mesh[uid] = (mesh[uid] || 0) + 1;
        });
      }
    });
    return mesh;
  }, [tasks]);

  const toggleStaffMember = (uid: string) => {
    setTaskForm((prev: any) => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  const toggleCaseStaff = (uid: string) => {
    setCaseForm((prev: any) => {
      const current = prev.assignedStaff || [];
      const updated = current.includes(uid) 
        ? current.filter((id: string) => id !== uid) 
        : [...current, uid];
      return { ...prev, assignedStaff: updated };
    });
  };

  if (projectLoading || !permissionsLoaded) {
    return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <EmptyState icon={SearchX} title="Node Not Resolved" description="The requested project registry entry does not exist or has been clinically purged." actionLabel="Return to Project Desk" onAction={() => router.push('/dashboard/projects')} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-fade-in-up">
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Link href="/dashboard/projects" className="hover:text-primary transition-colors">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary">{project?.displayId}</span>
        </nav>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div>
              <h1 className="text-4xl font-black tracking-tighter text-gradient leading-[0.9] uppercase font-headline">{project?.title}</h1>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Mission Control Hub</p>
           </div>
           <div className="flex items-center gap-3">
              <Button variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 border-border/50">
                 <Edit3 className="w-4 h-4" /> Edit
              </Button>
              <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl gap-2 font-black uppercase text-[10px] h-11 bg-primary text-white shadow-xl">
                 <Plus className="w-4 h-4" /> Add Task
              </Button>
              <DropdownMenu>
                 <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="rounded-xl h-11 px-4 border-border/50 font-black uppercase text-[10px] tracking-widest gap-2">
                       More <ChevronDown className="w-4 h-4" />
                    </Button>
                 </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-56 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => setIsCompletionDialogOpen(true)} className="rounded-xl gap-3 font-bold text-xs"><Rocket className="w-4 h-4" /> Finalize Mission</DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs">
                       <Link href={`/dashboard/projects/${id}/report`}><FileText className="w-4 h-4" /> Completion Report</Link>
                    </DropdownMenuItem>
                 </DropdownMenuContent>
              </DropdownMenu>
           </div>
        </div>
      </div>

      <Card className="border-none glass-card shadow-2xl overflow-hidden rounded-[2.5rem]">
        <CardContent className="p-6">
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 items-center">
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Entity</Label>
                 <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold truncate">{client?.company || project?.clientName}</p>
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Status</Label>
                 <StatusIndicator status={project?.status} label={project?.status} className="h-6" />
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Priority</Label>
                 <Badge variant={project?.priority === 'CRITICAL' ? 'destructive' : 'secondary'} className="h-6 font-black text-[9px] px-3">{project?.priority}</Badge>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Progress</Label>
                 <div className="flex flex-col gap-1">
                    <p className="text-xs font-black leading-none">{calculatedProgress}%</p>
                    <Progress value={calculatedProgress} className="h-1" />
                 </div>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Terminus</Label>
                 <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <p className="text-xs font-bold">{project?.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'TBD'}</p>
                 </div>
              </div>
              <div className="space-y-1.5 col-span-2">
                 <Label className="text-[8px] font-black opacity-40 uppercase">Assigned Team</Label>
                 <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                       {projectMembers.slice(0, 4).map((member: any) => (
                         <Avatar key={member.id} className="h-8 w-8 border-2 border-background shadow-lg">
                            <AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                       ))}
                    </div>
                    {projectMembers.length > 4 && <span className="text-[9px] font-black opacity-40">+{projectMembers.length - 4} more</span>}
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-secondary/30 p-1 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto no-scrollbar mb-8">
           {[
             { id: 'overview', label: 'Overview' },
             { id: 'timeline', label: 'Timeline' },
             { id: 'tasks', label: 'Tasks' },
             { id: 'cases', label: 'Cases' },
             { id: 'team', label: 'Team' },
             { id: 'files', label: 'Files' },
             { id: 'blueprint', label: 'Blueprint' },
             { id: 'finance', label: 'Finance', permission: APN_PERMISSIONS.FINANCE_READ },
             { id: 'invoices', label: 'Invoices' },
             { id: 'agreement', label: 'Agreement' },
             { id: 'communication', label: 'Communication' },
             { id: 'changes', label: 'Changes' },
             { id: 'devops', label: 'DevOps' },
             { id: 'activity', label: 'Activity' },
             { id: 'completion', label: 'Completion' },
           ].filter(tab => !tab.permission || hasPermission(tab.permission)).map(tab => (
             <TabsTrigger 
               key={tab.id} 
               value={tab.id} 
               className="px-6 py-2.5 rounded-xl font-bold transition-all text-[11px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary"
             >
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up mt-0 space-y-8">
           {/* High-fidelity 11-card mesh as specified in docs/PROJECT_HUB_MEMORY.md */}
           
           {(tasks.some(t => ['URGENT', 'CRITICAL'].includes(t.priority) && !['DONE', 'APPROVED'].includes(t.status))) && (
             <div className="p-8 bg-destructive/5 border-2 border-destructive/20 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 animate-fade-in-up">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center border border-destructive/20 shadow-2xl animate-pulse">
                      <ShieldAlert className="w-8 h-8 text-destructive" />
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-2xl font-black uppercase tracking-tight text-destructive">Mission Critical Alerts</h4>
                      <p className="text-sm font-medium text-destructive/70">Personnel attention required for high-intensity nodes.</p>
                   </div>
                </div>
                <Button variant="outline" className="rounded-2xl border-destructive/30 text-destructive font-black uppercase text-xs" onClick={() => setActiveTab('tasks')}>View Critical Nodes</Button>
             </div>
           )}

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {/* 01. Mission Progress */}
              <GlassCard className="p-8 flex flex-col items-center text-center space-y-6">
                 <div className="w-full flex justify-between items-center mb-2">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Mission Progress</h3>
                    <button onClick={() => setActiveTab('timeline')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Timeline <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary/20" />
                       <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="282.7" strokeDashoffset={282.7 - (282.7 * calculatedProgress) / 100} className="text-primary transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-3xl font-black tracking-tighter">{calculatedProgress}%</span>
                       <span className="text-[7px] font-black uppercase text-muted-foreground">Complete</span>
                    </div>
                 </div>
                 <div className="w-full space-y-4">
                    <div className="flex justify-between items-center bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                       <span className="text-[10px] font-black text-green-700 uppercase tracking-widest flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> On Track
                       </span>
                       <span className="text-[8px] font-black text-green-700/60 uppercase">NODE: STABLE</span>
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <span className="text-[8px] font-black uppercase tracking-widest opacity-40">Client Visibility</span>
                       <Badge variant="success" className="text-[7px] h-5 px-2">PUBLIC</Badge>
                    </div>
                    <div className="p-4 bg-primary/5 rounded-[1.5rem] border border-primary/10 flex justify-between items-center">
                       <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                          <div className="text-left">
                             <p className="text-[9px] font-black text-primary uppercase leading-none">Node Health: Stable</p>
                             <p className="text-[7px] font-bold text-primary/40 uppercase mt-0.5">Performance Signals</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[7px] font-black uppercase opacity-30">Sync:</p>
                          <p className="text-[8px] font-mono font-bold">{currentTime}</p>
                       </div>
                    </div>
                 </div>
                 <div className="grid grid-cols-3 gap-2 w-full pt-2">
                    <Button variant="outline" className="h-10 rounded-xl flex-col p-0 gap-0 border-border/50 hover:border-primary/30" onClick={() => setIsTaskDialogOpen(true)}>
                       <Plus className="w-3 h-3 text-primary" />
                       <span className="text-[7px] font-black uppercase">Tasks</span>
                    </Button>
                    <Button variant="outline" className="h-10 rounded-xl flex-col p-0 gap-0 border-border/50 hover:border-destructive/30" onClick={() => setIsCaseDialogOpen(true)}>
                       <Plus className="w-3 h-3 text-destructive" />
                       <span className="text-[7px] font-black uppercase">Blocker</span>
                    </Button>
                    <Button variant="outline" className="h-10 rounded-xl flex-col p-0 gap-0 border-border/50 hover:border-accent/30" onClick={() => setActiveTab('team')}>
                       <Plus className="w-3 h-3 text-accent" />
                       <span className="text-[7px] font-black uppercase">Team</span>
                    </Button>
                 </div>
              </GlassCard>

              {/* 02. Upcoming Milestones */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Calendar className="w-5 h-5 text-primary" /> Upcoming Milestones
                    </h3>
                    <button onClick={() => setActiveTab('timeline')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       View Timeline <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="relative group">
                       <div className="absolute inset-0 bg-primary/5 rounded-full blur-2xl scale-150 opacity-0 group-hover:opacity-100 transition-opacity" />
                       <Mountain className="w-24 h-24 text-primary/10 group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-xl font-black uppercase tracking-tight">No milestones added yet.</h4>
                       <p className="text-sm font-medium text-muted-foreground leading-relaxed max-w-[240px] mx-auto">Add a milestone to define key delivery checkpoints for this project.</p>
                    </div>
                    <Button onClick={() => setIsTaskDialogOpen(true)} className="rounded-xl h-11 px-10 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl shadow-primary/20">
                       <Plus className="w-4 h-4 mr-2" /> Add Milestone
                    </Button>
                 </div>
              </Card>

              {/* 03. Capital Status */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <DollarSign className="w-5 h-5 text-primary" /> Capital / Finance Status
                    </h3>
                    <button onClick={() => setActiveTab('finance')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Finance <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="space-y-10 flex-1">
                    <div className="space-y-4">
                       <div className="flex justify-between items-end">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Settled Ratio</p>
                          <p className="text-2xl font-black">0%</p>
                       </div>
                       <Progress value={0} className="h-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 shadow-inner">
                          <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Billed</p>
                          <p className="text-3xl font-black tracking-tighter">$0</p>
                       </div>
                       <div className="p-6 bg-secondary/5 rounded-3xl border border-border/50 shadow-inner">
                          <p className="text-[9px] font-black uppercase text-green-600 tracking-widest mb-1">Paid</p>
                          <p className="text-3xl font-black tracking-tighter text-green-600">$0</p>
                       </div>
                    </div>
                 </div>
              </Card>

              {/* 04. DevOps Health */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Globe className="w-5 h-5 text-primary" /> DevOps Health
                    </h3>
                    <button onClick={() => setActiveTab('devops')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to DevOps <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2rem] bg-secondary/10 flex items-center justify-center border-2 border-dashed border-border/50">
                       <HardDrive className="w-10 h-10 text-muted-foreground/30" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No infrastructure noded yet.</h4>
                       <p className="text-xs font-medium text-muted-foreground leading-relaxed max-w-[200px] mx-auto">Add infrastructure nodes to monitor health and deployments.</p>
                    </div>
                 </div>
              </Card>

              {/* 05. Artifact Registry */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <FileText className="w-5 h-5 text-primary" /> Artifact Registry
                    </h3>
                    <button onClick={() => setActiveTab('files')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Files <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="space-y-3 flex-1">
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex items-center justify-between group hover:border-primary/20 transition-all cursor-pointer shadow-sm">
                       <div className="flex items-center gap-4 min-w-0">
                          <FileIconLucide className="w-5 h-5 text-primary opacity-40 shrink-0" />
                          <span className="text-[11px] font-bold uppercase truncate">AGREEMENT ARTIFACTS.pdf</span>
                       </div>
                       <Download className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4 bg-secondary/5 rounded-2xl border border-border/40 flex items-center justify-between group hover:border-primary/20 transition-all cursor-pointer shadow-sm">
                       <div className="flex items-center gap-4 min-w-0">
                          <FileIconLucide className="w-5 h-5 text-primary opacity-40 shrink-0" />
                          <span className="text-[11px] font-bold uppercase truncate">SERVICE AGREEMENT.pdf</span>
                       </div>
                       <Download className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                 </div>
              </Card>

              {/* 06. Activation Readiness */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <CheckCircle2 className="w-5 h-5 text-primary" /> Activation Readiness
                    </h3>
                    <button onClick={() => setActiveTab('completion')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Completion <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="space-y-3 flex-1">
                    {[
                      'TEST — SECURITY CREDENTIALS',
                      'TEST — DOMAIN HANDSHAKE',
                      'TEST — SECURITY CREDENTIALS'
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                         <div className="flex items-center gap-4">
                            <div className="w-4 h-4 rounded border border-border/50" />
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-80">{item}</span>
                         </div>
                         <Info className="w-3.5 h-3.5 opacity-20" />
                      </div>
                    ))}
                 </div>
              </Card>

              {/* 07. Tasks Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <LayoutGrid className="w-5 h-5 text-primary" /> Tasks Summary
                    </h3>
                    <button onClick={() => setActiveTab('tasks')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Tasks <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center border border-border/30">
                       <ClipboardCheck className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No tasks recorded.</h4>
                       <p className="text-xs font-medium text-muted-foreground max-w-[180px] mx-auto">Create tasks to plan, assign, and track project work.</p>
                    </div>
                    <Button onClick={() => setIsTaskDialogOpen(true)} variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[9px] tracking-widest gap-2">
                       <Plus className="w-3.5 h-3.5" /> Add Task
                    </Button>
                 </div>
              </Card>

              {/* 08. Cases Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Briefcase className="w-5 h-5 text-primary" /> Cases Summary
                    </h3>
                    <button onClick={() => setActiveTab('cases')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Cases <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center border border-border/30">
                       <Layers className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No cases recorded.</h4>
                       <p className="text-xs font-medium text-muted-foreground max-w-[180px] mx-auto">Create a case to track issues, requests, or support items.</p>
                    </div>
                    <Button onClick={() => setIsCaseDialogOpen(true)} variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[9px] tracking-widest gap-2">
                       <Plus className="w-3.5 h-3.5" /> Add Case
                    </Button>
                 </div>
              </Card>

              {/* 09. Team Summary */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Users className="w-5 h-5 text-primary" /> Team Summary
                    </h3>
                    <button onClick={() => setActiveTab('team')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Team <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center border border-border/30">
                       <Users className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No team members yet.</h4>
                       <p className="text-xs font-medium text-muted-foreground max-w-[180px] mx-auto">Add team members to assign ownership and collaborate.</p>
                    </div>
                    <Button onClick={() => setActiveTab('team')} variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[9px] tracking-widest gap-2">
                       <Plus className="w-3.5 h-3.5" /> Add Team Member
                    </Button>
                 </div>
              </Card>

              {/* 10. Licenses */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <ShieldCheck className="w-5 h-5 text-primary" /> Licenses
                    </h3>
                    <button onClick={() => setActiveTab('blueprint')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Blueprint <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center border border-border/30">
                       <CheckCircle2 className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No licenses configured.</h4>
                       <p className="text-xs font-medium text-muted-foreground max-w-[200px] mx-auto">Configure project licenses and entitlements in the Blueprint.</p>
                    </div>
                    <Button onClick={() => setActiveTab('blueprint')} variant="outline" className="rounded-xl h-10 px-8 font-black uppercase text-[9px] tracking-widest gap-2">
                       <Plus className="w-3.5 h-3.5" /> Configure Licenses
                    </Button>
                 </div>
              </Card>

              {/* 11. Recent Activity */}
              <Card className="border-none glass-card p-10 flex flex-col h-full rounded-[3rem]">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                       <Activity className="w-5 h-5 text-primary" /> Recent Activity
                    </h3>
                    <button onClick={() => setActiveTab('activity')} className="text-[9px] font-black text-primary hover:underline flex items-center gap-1.5 uppercase tracking-widest">
                       Go to Activity <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                 </div>
                 <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-secondary/10 flex items-center justify-center border border-border/30">
                       <Bell className="w-10 h-10 text-muted-foreground/20" />
                    </div>
                    <div className="space-y-2">
                       <h4 className="text-lg font-black uppercase tracking-tight">No recent activity.</h4>
                       <p className="text-xs font-medium text-muted-foreground max-w-[200px] mx-auto">Project activity, updates, and notifications will appear here.</p>
                    </div>
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="timeline" className="animate-fade-in-up mt-0">
           <Card className="border-none glass-card p-12 overflow-hidden rounded-[3rem]">
              <div className="relative flex flex-col md:flex-row justify-between items-center gap-12 py-10">
                 {/* Kinetic Path (Simplified Desktop) */}
                 <div className="absolute top-1/2 left-0 w-full h-[2px] bg-border/40 -translate-y-1/2 hidden md:block" />
                 
                 {LIFECYCLE_NODES.slice(0, 7).map((node, i) => {
                    const isActive = project.status === node;
                    return (
                      <div key={node} className="relative z-10 flex flex-col items-center gap-4">
                         <div className={cn(
                           "w-12 h-12 rounded-2xl flex items-center justify-center border-4 transition-all duration-500",
                           isActive ? "bg-primary border-background text-white shadow-2xl scale-125" : "bg-background border-border/50 text-muted-foreground"
                         )}>
                            <span className="text-xs font-black">{i + 1}</span>
                         </div>
                         <p className={cn("text-[9px] font-black uppercase tracking-widest", isActive ? "text-primary" : "text-muted-foreground opacity-40")}>{node}</p>
                      </div>
                    );
                 })}
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="tasks" className="animate-fade-in-up mt-0 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
             {TASK_STATUS_OPTIONS.map(status => {
               const count = tasks.filter(t => t.status === status).length;
               return (
                 <Card key={status} className="border-none bg-secondary/5 p-4 flex flex-col items-center justify-center text-center group hover:bg-primary/5 transition-all cursor-default">
                    <span className="text-xl font-black text-foreground/80">{count}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">{status.replace(/_/g, ' ')}</span>
                    <div className={cn("w-full h-1 mt-3 rounded-full bg-secondary/20", count > 0 && "bg-primary/40")} />
                 </Card>
               );
             })}
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
             <div className="flex items-center gap-4 bg-secondary/20 p-1 rounded-xl border border-border/50">
                <Button variant={taskView === 'board' ? 'default' : 'ghost'} size="sm" onClick={() => setTaskView('board')} className="rounded-lg text-[9px] font-black uppercase h-8 px-4">Board</Button>
                <Button variant={taskView === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setTaskView('list')} className="rounded-lg text-[9px] font-black uppercase h-8 px-4">List</Button>
             </div>

             <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                   <Input 
                    placeholder="Search tasks..." 
                    className="pl-10 h-10 text-xs rounded-xl bg-background border-border/50"
                    value={taskSearchQuery}
                    onChange={e => setTaskSearchQuery(e.target.value)}
                   />
                </div>
                <Select value={taskStatusFilter} onValueChange={setTaskStatusFilter}>
                   <SelectTrigger className="h-10 rounded-xl w-32 bg-background border-border/50 text-[9px] font-black uppercase"><SelectValue placeholder="Status" /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="ALL">ALL STATUSES</SelectItem>
                      {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                   </SelectContent>
                </Select>
                <Select value={taskPriorityFilter} onValueChange={setTaskPriorityFilter}>
                   <SelectTrigger className="h-10 rounded-xl w-32 bg-background border-border/50 text-[9px] font-black uppercase"><SelectValue placeholder="Priority" /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="ALL">ALL PRIORITIES</SelectItem>
                      {TASK_PRIORITY_OPTIONS.map(p => <SelectItem key={p.id} value={p.id}>{p.label.toUpperCase()}</SelectItem>)}
                   </SelectContent>
                </Select>
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
             <div className="lg:col-span-8 space-y-8">
                {tasksLoading ? (
                  <div className="py-24 flex justify-center"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
                ) : filteredTasks.length === 0 ? (
                  <EmptyState 
                    icon={ListTodo} 
                    title="No tasks created yet" 
                    description="This project doesn't have any tasks. Add a task to define work, assign it to the project team, track time and manage review & completion."
                    actionLabel="Add Task"
                    onAction={() => setIsTaskDialogOpen(true)}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredTasks.map(task => {
                       const isUrgent = ['CRITICAL', 'URGENT'].includes(task.priority);
                       return (
                        <Card 
                          key={task.id} 
                          onClick={() => { setSelectedTask(task); setIsTaskDetailOpen(true); }}
                          className={cn(
                            "border-none glass-card hover:bg-primary/[0.02] cursor-pointer transition-all duration-300 p-6 relative overflow-hidden group",
                            isUrgent ? "border-l-4 border-destructive shadow-[0_10px_30px_rgba(var(--destructive),0.1)]" : "border-l-4 border-primary/20"
                          )}
                        >
                           <div className="flex items-center justify-between gap-6">
                              <div className="flex items-center gap-5 min-w-0 flex-1">
                                 <div className={cn(
                                   "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                                   isUrgent ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary"
                                 )}>
                                    {isUrgent ? <Zap className="w-6 h-6 fill-current" /> : <Layers className="w-6 h-6" />}
                                 </div>
                                 <div className="min-w-0 flex-1">
                                    <h4 className="font-black text-sm uppercase truncate group-hover:text-primary transition-colors">{task.title}</h4>
                                    <div className="flex items-center gap-4 mt-2">
                                       <StatusIndicator status={task.status} label={task.status} className="h-5 text-[7px]" />
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60">ID: {task.displayId}</span>
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60 flex items-center gap-1"><Clock className="w-3 h-3" /> Due {task.dueDate || 'TBD'}</span>
                                    </div>
                                 </div>
                              </div>
                              
                              <div className="flex items-center gap-6 shrink-0">
                                 <div className="text-right">
                                    <p className="text-[10px] font-black text-foreground/80">{task.trackedHours?.toFixed(1) || '0.0'}h / {task.estimatedHours || '0'}h</p>
                                    <div className="w-20 h-1 bg-secondary/30 rounded-full overflow-hidden mt-1"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (task.trackedHours / (task.estimatedHours || 1)) * 100)}%` }} /></div>
                                 </div>
                                 <div className="flex -space-x-2">
                                    {task.assignees?.map((uid: string) => {
                                       const m = staffMembers.find(s => s.uid === uid);
                                       return (<Avatar key={uid} className="h-8 w-8 border-2 border-background shadow-lg"><AvatarFallback className="text-[7px] font-black">{m?.name?.charAt(0)}</AvatarFallback></Avatar>);
                                    })}
                                 </div>
                                 <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                              </div>
                           </div>
                        </Card>
                       );
                    })}
                  </div>
                )}
             </div>

             <div className="lg:col-span-4 space-y-8">
                <SidebarWidget icon={TimerIcon} title="Time Tracking">
                   <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/40 text-center space-y-4">
                      {activeTimer ? (
                        <div className="space-y-4">
                           <p className="text-3xl font-black font-mono tracking-tighter text-primary">LIVE</p>
                           <div className="space-y-1">
                              <p className="text-[9px] font-black uppercase tracking-widest truncate">{tasks.find(t => t.id === activeTimer.taskId)?.title}</p>
                              <Badge variant="outline" className="text-[7px] font-mono opacity-60">ACTIVE SESSION</Badge>
                           </div>
                        </div>
                      ) : (
                        <div className="space-y-4 py-4 opacity-40">
                           <Clock className="w-10 h-10 mx-auto text-muted-foreground" />
                           <p className="text-xs font-black uppercase">No timer running</p>
                        </div>
                      )}
                   </div>
                   <div className="grid grid-cols-2 gap-3">
                      <Button onClick={() => handleStartTimer(tasks[0]?.id)} disabled={!!activeTimer} className="h-10 rounded-xl bg-green-600 text-white font-black text-[9px] uppercase tracking-widest gap-2">
                         <Play className="w-3 h-3 fill-current" /> Start
                      </Button>
                      <Button onClick={() => handlePauseTimer(activeTimer?.taskId)} disabled={!activeTimer} variant="outline" className="h-10 rounded-xl font-black text-[9px] uppercase tracking-widest gap-2">
                         <Pause className="w-3 h-3 fill-current" /> Pause
                      </Button>
                   </div>
                </SidebarWidget>

                <SidebarWidget icon={FileEdit} title="Time Corrections">
                   <div className="space-y-4">
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">Manual time corrections are restricted and available to authorized users only.</p>
                      <Button onClick={() => setIsCorrectionDialogOpen(true)} variant="outline" className="w-full h-11 rounded-xl gap-3 font-black uppercase text-[9px] tracking-widest border-border/50">
                         <Lock className="w-3.5 h-3.5 opacity-40" /> Request Time Correction
                      </Button>
                   </div>
                </SidebarWidget>
             </div>
          </div>
        </TabsContent>

        <TabsContent value="cases" className="animate-fade-in-up mt-0 space-y-8">
          <div className="flex justify-between items-center">
             <h3 className="text-2xl font-black uppercase">Case Registry</h3>
             <Button onClick={() => setIsCaseDialogOpen(true)} className="rounded-xl h-11 bg-primary text-white uppercase text-[10px] font-black tracking-widest"><Plus className="w-4 h-4" /> Initialize Case</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {cases.map(c => (
               <Card key={c.id} className="border-none glass-card p-8 group hover:border-primary/40 transition-all cursor-pointer" onClick={() => { setSelectedCase(c); setIsCaseDetailOpen(true); }}>
                  <div className="flex justify-between items-start mb-6">
                     <p className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{c.displayId}</p>
                     <StatusIndicator status={c.status} label={c.status} />
                  </div>
                  <h4 className="text-lg font-black uppercase leading-tight group-hover:text-primary transition-colors">{c.title}</h4>
                  <p className="text-xs font-medium text-muted-foreground mt-2 line-clamp-2">{c.description}</p>
               </Card>
             ))}
             {cases.length === 0 && <div className="col-span-full"><EmptyState icon={Target} title="Registry Quiescent" description="No discovery incidents resolved." /></div>}
          </div>
        </TabsContent>

        <TabsContent value="agreement" className="animate-fade-in-up mt-0">
           {agreements.length === 0 ? <EmptyState icon={ShieldCheck} title="No instruments resolved" description="No strategic agreement node linked to this project." /> : 
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {agreements.map((a: any) => (
                 <Card key={a.id} className="border-none glass-card p-10 space-y-8 group hover:scale-[1.01] transition-all">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <Badge variant="outline" className="text-[8px] font-mono opacity-60 uppercase">{a.displayId}</Badge>
                          <h4 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{a.title}</h4>
                       </div>
                       <StatusIndicator status={a.status} label={a.status} />
                    </div>
                    <Link href={`/dashboard/agreements/${a.id}`} className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:underline">Open Instrument <ArrowRight className="w-4 h-4" /></Link>
                 </Card>
               ))}
            </div>
           }
        </TabsContent>

        <TabsContent value="communication" className="animate-fade-in-up mt-0">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none glass-card p-10 space-y-8">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><MessageSquare className="w-6 h-6 text-primary" /> Active Channels</h3>
                 {chatRooms.length === 0 ? <p className="text-xs font-bold text-muted-foreground opacity-40 text-center py-8 border-2 border-dashed rounded-3xl">No rooms initialized.</p> : 
                  chatRooms.map((room: any) => (
                   <Link key={room.id} href={`/dashboard/chat?roomId=${room.id}`}>
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex items-center justify-between group">
                         <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-primary" /></div><span className="font-bold text-sm uppercase">{room.title}</span></div>
                         <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100" />
                      </div>
                   </Link>
                  ))}
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="devops" className="animate-fade-in-up mt-0 space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {domains.length === 0 ? <div className="col-span-full"><EmptyState icon={Globe} title="Registry Quiescent" description="No domain nodes resolved." /></div> : 
               domains.map((d: any) => (
                 <Card key={d.id} className="border-none glass-card p-8 space-y-6">
                    <div className="flex justify-between items-center">
                       <Globe className="w-6 h-6 text-primary" />
                       <StatusIndicator status={d.monitoringStatus} label={d.monitoringStatus} />
                    </div>
                    <h4 className="text-xl font-black uppercase tracking-tight">{d.domain}</h4>
                    <p className="text-[10px] font-black uppercase text-muted-foreground">Terminus: {d.expiryDate ? format(resolveDate(d.expiryDate)!, 'MMM dd, yyyy') : 'N/A'}</p>
                 </Card>
               ))}
           </div>
        </TabsContent>
      </Tabs>

      {/* --- CREATE NEW TASK DIALOG --- */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                   <Target className="w-6 h-6 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Workflow Info</span>
                </div>
                <div className="flex items-center gap-4">
                   <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Create New Task</DialogTitle>
                   <Badge variant="outline" className="font-mono text-[10px] opacity-40 bg-background/50 px-4 h-8 flex items-center uppercase tracking-widest">
                      PREVIEW: {generateAPNId('TSK', Math.floor(Math.random() * 100000))}
                   </Badge>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsTaskDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 custom-scrollbar pr-4 bg-background">
             {/* Section 1: Task Information */}
             <div className="space-y-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><Hash className="w-4 h-4 opacity-40" /> Task Information</h3>
                <div className="grid grid-cols-1 gap-8">
                   <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                         <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Task Designation (Title)</Label>
                         <span className="text-[8px] font-bold opacity-40 uppercase">{taskForm.title?.length || 0} / 100</span>
                      </div>
                      <Input 
                        placeholder="Enter task title..." 
                        value={taskForm.title} 
                        onChange={e => handleTitleChangeLocal(e.target.value)}
                        className="h-14 text-lg font-bold rounded-xl bg-white border-border/50"
                        maxLength={100}
                      />
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                         <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Technical Narrative (Description)</Label>
                         <span className="text-[8px] font-bold opacity-40 uppercase">{taskForm.description?.length || 0} / 2500</span>
                      </div>
                      <div className="relative group">
                         <Textarea 
                           placeholder="Describe the task scope, requirements and acceptance notes..." 
                           value={taskForm.description} 
                           onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                           className="min-h-[180px] rounded-2xl p-8 text-sm font-medium leading-relaxed bg-white border-border/50"
                           maxLength={2500}
                         />
                      </div>
                   </div>
                </div>
             </div>

             {/* Section 2: Linkage & Scope */}
             <div className="space-y-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3">
                   <Settings2 className="w-4 h-4 opacity-40" /> Linkage & Scope
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Entity Hub (Client)</Label>
                      <Select value={taskForm.clientId} onValueChange={v => handleClientSelect(v)}>
                         <SelectTrigger className="h-12 rounded-xl bg-white border-border/50"><SelectValue placeholder="Select Client" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.company?.toUpperCase()}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Production Mission (Project)</Label>
                      <Select value={taskForm.projectId} onValueChange={v => handleProjectSelect(v)}>
                         <SelectTrigger className="h-12 rounded-xl bg-white border-border/50"><SelectValue placeholder="Select Project" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {allProjects.map(p => <SelectItem key={p.id} value={p.id}>{p.title?.toUpperCase()}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Project Area / System</Label>
                      <Select value={taskForm.systemId} onValueChange={v => setTaskForm({...taskForm, systemId: v})}>
                         <SelectTrigger className="h-12 rounded-xl bg-white border-border/50"><SelectValue placeholder="Select Project Area" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="CORE">CORE INFRASTRUCTURE</SelectItem>
                            <SelectItem value="FRONTEND">FRONTEND MESH</SelectItem>
                            <SelectItem value="BACKEND">BACKEND KERNEL</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Personnel Mesh (Assignees)</Label>
                      <div className="grid grid-cols-1 gap-2 p-3 bg-secondary/5 rounded-2xl border border-border/40 max-h-48 overflow-y-auto custom-scrollbar">
                         {staffMembers.map(member => {
                           const uid = member.uid || member.id;
                           const isSelected = taskForm.assignees.includes(uid);
                           const taskCount = workloadMesh[uid] || 0;
                           const isOverloaded = taskCount >= 3;

                           return (
                            <div 
                              key={uid} 
                              onClick={() => toggleStaffMember(uid)}
                              className={cn("p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between", isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background")}
                            >
                               <div className="flex items-center gap-3">
                                  <Avatar className="h-7 w-7 border border-border/50"><AvatarFallback className="text-[8px] font-bold">{member.name?.charAt(0)}</AvatarFallback></Avatar>
                                  <span className="text-[10px] font-black uppercase tracking-widest truncate">{member.name}</span>
                               </div>
                               <div className="flex items-center gap-3">
                                  {taskCount > 0 && <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full", isOverloaded ? "bg-orange-500 text-white" : "bg-primary/10 text-primary")}>{taskCount} ACTIVE</span>}
                                  <Checkbox checked={isSelected} />
                               </div>
                            </div>
                           );
                         })}
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Priority Protocol</Label>
                    <div className="flex gap-4">
                       {TASK_PRIORITY_OPTIONS.map(opt => (
                         <div key={opt.id} className="flex-1">
                            <button 
                              type="button"
                              onClick={() => setTaskForm({...taskForm, priority: opt.id})}
                              className={cn(
                                "w-full h-11 rounded-xl border-2 font-black uppercase text-[10px] tracking-widest transition-all",
                                taskForm.priority === opt.id ? "bg-primary border-primary text-white" : "bg-white border-border/50 text-muted-foreground hover:border-primary/40"
                              )}
                            >
                               {opt.label}
                            </button>
                         </div>
                       ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-end">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Status</Label>
                      <Select value={taskForm.status} onValueChange={v => setTaskForm({...taskForm, status: v})}>
                         <SelectTrigger className="h-11 rounded-xl bg-white border-border/50"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Start Date</Label>
                      <Input type="date" value={taskForm.startDate} onChange={e => setTaskForm({...taskForm, startDate: e.target.value})} className="h-11 rounded-xl bg-white border-border/50" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Due Date</Label>
                      <Input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} className="h-11 rounded-xl bg-white border-border/50" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Est. Hours</Label>
                      <Input type="number" placeholder="0.0" value={taskForm.estimatedHours} onChange={e => setTaskForm({...taskForm, estimatedHours: e.target.value})} className="h-11 rounded-xl bg-white border-border/50" />
                   </div>
                </div>
             </div>

             {/* Section 3: Checklist & Attachments */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border/20">
                <div className="space-y-8">
                   <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3">
                      <ClipboardList className="w-4 h-4 opacity-40" /> Mission Checklist
                   </h3>
                   <div className="space-y-4">
                      <div className="flex gap-2">
                         <Input 
                           placeholder="Add technical sub-task node..." 
                           value={tempChecklistItem} 
                           onChange={e => setTempChecklistItem(e.target.value)}
                           onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddChecklistItem())}
                           className="h-11 rounded-xl bg-white border-border/50 text-xs" 
                         />
                         <Button type="button" onClick={handleAddChecklistItem} variant="outline" className="h-11 w-11 rounded-xl p-0 shrink-0 border-border/50">
                            <Plus className="w-5 h-5 text-primary" />
                         </Button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                         {taskForm.checklist?.map((item: any) => (
                           <div key={item.id} className="flex items-center justify-between p-3.5 bg-secondary/5 rounded-xl border border-transparent hover:border-border/50 group transition-all">
                              <div className="flex items-center gap-3">
                                 <Checkbox checked={item.completed} onCheckedChange={() => handleToggleChecklistItemInForm(item.id)} />
                                 <span className={cn("text-[11px] font-bold uppercase tracking-widest transition-all", item.completed && "line-through opacity-30")}>{item.label}</span>
                              </div>
                              <button type="button" onClick={() => handleRemoveChecklistItem(item.id)} className="opacity-0 group-hover:opacity-100 text-destructive p-1 transition-opacity">
                                 <X className="w-4 h-4" />
                              </button>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3">
                      <Paperclip className="w-4 h-4 opacity-40" /> Technical Artifacts
                   </h3>
                   <div className="space-y-6">
                      <div 
                        onClick={() => artifactInputRef.current?.click()}
                        className="h-44 border-2 border-dashed border-border/50 rounded-[2rem] bg-secondary/5 flex flex-col items-center justify-center text-center p-8 transition-all hover:bg-secondary/10 hover:border-primary/40 group cursor-pointer relative overflow-hidden"
                      >
                         <Upload className="w-10 h-10 text-muted-foreground opacity-40 mb-3 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                         <div className="space-y-1">
                            <p className="text-xs font-bold leading-tight">Drag & drop files here, or <span className="text-primary underline">browse</span> to upload</p>
                            <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-40 mt-1">Allowed: Images, Documents, Design Files. Max 100MB.</p>
                         </div>
                         <input ref={artifactInputRef} type="file" className="hidden" multiple onChange={handleFileUpload} />
                      </div>
                      <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                         {taskForm.attachments?.map((file: any) => (
                           <div key={file.id} className="p-3.5 bg-white border border-border/50 rounded-xl flex items-center justify-between group hover:border-primary/20 transition-all shadow-sm">
                              <div className="flex items-center gap-3 min-w-0">
                                 <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center border border-primary/10">
                                    <FileIconLucide className="w-4 h-4 text-primary opacity-60" />
                                 </div>
                                 <p className="text-[10px] font-black uppercase truncate">{file.fileName}</p>
                              </div>
                              <button type="button" onClick={() => setTaskForm((prev: any) => ({ ...prev, attachments: prev.attachments.filter((a: any) => a.id !== file.id) }))} className="h-7 w-7 rounded-lg text-destructive hover:bg-destructive/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>

             {/* Section 4: Record & Workflow */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3">
                   <ShieldCheck className="w-4 h-4 opacity-40" /> Record & Workflow
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Creator</Label>
                         <div className="h-11 px-4 bg-secondary/10 rounded-xl border border-border/50 flex items-center gap-3">
                            <User className="w-4 h-4 text-muted-foreground opacity-40" />
                            <span className="text-[11px] font-black uppercase truncate">{user?.displayName || 'RESOLVING...'}</span>
                         </div>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Review State</Label>
                         <div className="h-11 px-4 bg-secondary/10 rounded-xl border border-border/50 flex items-center gap-3">
                            <CheckSquare className="w-4 h-4 text-muted-foreground opacity-40" />
                            <span className="text-[11px] font-black uppercase text-muted-foreground opacity-60">LOCKED (PENDING)</span>
                         </div>
                      </div>
                   </div>

                   <div className="p-8 bg-green-500/5 rounded-[2rem] border-2 border-green-500/20 flex gap-5 shadow-inner">
                      <ShieldCheck className="w-8 h-8 text-green-600 shrink-0 mt-0.5" />
                      <div className="space-y-2">
                         <p className="text-[11px] font-black uppercase text-green-700 tracking-widest">Permission Constraints Verified</p>
                         <p className="text-[10px] font-medium text-green-600/80 leading-relaxed uppercase tracking-wider">
                           All identity nodes within this mission possess sufficient clearance. Technical discovery artifacts are forensicially synchronized and encrypted.
                         </p>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 md:p-12 border-t bg-secondary/5 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-8">
             <div className="flex gap-4 w-full sm:w-auto">
                <Button variant="ghost" onClick={() => setIsTaskDialogOpen(false)} disabled={isProcessing !== false} className="h-14 px-12 rounded-xl font-black uppercase text-[11px] tracking-widest border border-border/50">CANCEL</Button>
                <Button 
                  onClick={handleSave} 
                  disabled={isProcessing !== false || !taskForm.title || !taskForm.projectId || isProcessing === 'uploading_attachment'}
                  className="px-16 shadow-[0_20px_50px_rgba(var(--primary),0.3)] h-14 rounded-2xl bg-primary text-white font-black uppercase text-[11px] tracking-[0.15em] gap-3"
                >
                   {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   CREATE TASK
                </Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- TASK DETAIL VIEWPORT DIALOG --- */}
      <Dialog open={isTaskDetailOpen} onOpenChange={setIsTaskDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           {selectedTask && (
             <>
               <header className="p-8 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0">
                  <div className="space-y-1 flex-1">
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedTask.displayId}</Badge>
                        <StatusIndicator status={selectedTask.status} label={selectedTask.status} />
                     </div>
                     <DialogTitle className="text-2xl font-black uppercase tracking-tight">{selectedTask.title}</DialogTitle>
                  </div>
                  <div className="flex items-center gap-3">
                     {selectedTask.status === 'SUBMITTED' && isStaffMember && (
                       <div className="flex gap-2">
                          <Button onClick={() => handleReviewDecision(selectedTask.id, 'request_changes', 'Refinement required.')} variant="outline" className="h-10 px-4 rounded-xl text-destructive border-destructive/20 hover:bg-destructive/5 font-black uppercase text-[9px]">Request Changes</Button>
                          <Button onClick={() => handleReviewDecision(selectedTask.id, 'approve', 'Verified.')} className="h-10 px-6 rounded-xl bg-green-600 text-white font-black uppercase text-[9px] shadow-xl">Approve Node</Button>
                       </div>
                     )}
                     <Button variant="ghost" size="icon" onClick={() => setIsTaskDetailOpen(false)} className="rounded-xl h-10 w-10"><X className="w-6 h-6" /></Button>
                  </div>
               </header>
               <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="space-y-8">
                        <div className="space-y-4">
                           <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><FileText className="w-4 h-4" /> Technical Narrative</h4>
                           <p className="text-sm font-medium text-muted-foreground leading-relaxed italic border-l-4 border-primary/20 pl-6 py-1">{selectedTask.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40 mb-1">Priority</p><p className={cn("text-xs font-black", TASK_PRIORITY_OPTIONS.find(o => o.id === selectedTask.priority)?.id === 'HIGH' ? 'text-orange-500' : 'text-primary')}>{selectedTask.priority}</p></div>
                           <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50"><p className="text-[8px] font-black uppercase opacity-40 mb-1">Terminus</p><p className="text-xs font-black">{selectedTask.dueDate || 'TBD'}</p></div>
                        </div>
                     </div>
                     <div className="space-y-8">
                        <Card className="border-none bg-primary/5 rounded-[2.5rem] border border-primary/10 p-8 space-y-8">
                           <div className="flex justify-between items-center">
                              <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-3"><TimerIcon className="w-5 h-5" /> Telemetry</h4>
                              {activeTimer?.taskId === selectedTask.id ? (
                                <Button onClick={() => handlePauseTimer(selectedTask.id)} className="h-9 px-4 rounded-xl bg-destructive text-white gap-2 text-[8px] uppercase font-black"><StopCircle className="w-3.5 h-3.5" /> Stop Timer</Button>
                              ) : (
                                <Button onClick={() => handleStartTimer(selectedTask.id)} className="h-9 px-4 rounded-xl bg-primary text-white gap-2 text-[8px] uppercase font-black"><Play className="w-3.5 h-3.5 fill-current" /> Start Timer</Button>
                              )}
                           </div>
                           <div className="grid grid-cols-2 gap-8 text-center">
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Estimated</p><p className="text-2xl font-black">{selectedTask.estimatedHours}h</p></div>
                              <div><p className="text-[8px] font-black uppercase opacity-40 mb-1">Tracked</p><p className="text-2xl font-black text-primary">{selectedTask.trackedHours?.toFixed(1) || '0.0'}h</p></div>
                           </div>
                        </Card>
                     </div>
                  </div>
               </div>
               <DialogFooter className="p-8 bg-secondary/5 border-t"><Button variant="ghost" onClick={() => setIsTaskDetailOpen(false)} className="rounded-xl font-black text-[9px] uppercase tracking-widest h-12 px-10">Close Viewport</Button></DialogFooter>
             </>
           )}
        </DialogContent>
      </Dialog>

      {/* --- TIME CORRECTION DIALOG --- */}
      <Dialog open={isCorrectionDialogOpen} onOpenChange={setIsCorrectionDialogOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-10 shadow-3xl">
           <DialogHeader className="text-center space-y-4"><div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto"><FileEdit className="w-8 h-8 text-primary" /></div><DialogTitle className="text-2xl font-black uppercase">Registry Correction</DialogTitle></DialogHeader>
           <div className="py-6 space-y-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Total Hours Node</Label><Input type="number" step="0.1" value={correctionForm.hours} onChange={e => setCorrectionForm({...correctionForm, hours: e.target.value})} className="h-14 text-2xl font-black text-center rounded-2xl" placeholder="0.0" /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Audit Narrative</Label><Textarea value={correctionForm.reason} onChange={e => setCorrectionForm({...correctionForm, reason: e.target.value})} className="min-h-[120px] rounded-2xl text-xs font-medium" placeholder="Explain the requirement..." /></div>
           </div>
           <DialogFooter className="gap-3"><Button variant="ghost" onClick={() => setIsCorrectionDialogOpen(false)} className="flex-1">Abort</Button><Button onClick={handleCorrection} disabled={isProcessing === 'correction' || !correctionForm.hours} className="flex-1 shadow-2xl bg-primary text-white font-black uppercase text-[10px]">Stabilize Node</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- CREATE CASE DIALOG --- */}
      <Dialog open={isCaseDialogOpen} onOpenChange={setIsCaseDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-3xl">
          <header className="p-8 md:p-12 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-6 h-6 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Discovery Node</span>
                </div>
                <div className="flex items-center gap-4">
                   <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">Create New Case</DialogTitle>
                   <Badge variant="outline" className="font-mono text-[10px] opacity-40 bg-background/50 px-4 h-8 flex items-center uppercase tracking-widest">
                      ID: {generateAPNId('CSE', Math.floor(Math.random() * 100000))}
                   </Badge>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsCaseDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 custom-scrollbar pr-4 bg-background">
             {/* 1. Case Information */}
             <div className="space-y-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><Hash className="w-4 h-4 opacity-40" /> Case Information</h3>
                <div className="grid grid-cols-1 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Case Title</Label>
                      <Input value={caseForm.title} onChange={e => setCaseForm({...caseForm, title: e.target.value})} className="h-14 text-lg font-bold rounded-xl" placeholder="e.g. Navigation Mesh Refinement" />
                   </div>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Case Type Protocol</Label>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                         {[
                            { id: 'BUG_FIX', label: 'Bug Fix', icon: Zap },
                            { id: 'UPDATE', label: 'Update', icon: RefreshCcw },
                            { id: 'NEW_VERSION', label: 'New Version', icon: Rocket },
                            { id: 'SUPPORT', label: 'Support', icon: Headset },
                            { id: 'OTHER', label: 'Other', icon: HelpCircle }
                         ].map(opt => (
                           <button 
                             key={opt.id} 
                             onClick={() => setCaseForm({...caseForm, type: opt.id})}
                             className={cn(
                               "h-24 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 transition-all",
                               caseForm.type === opt.id ? "bg-primary text-white border-primary shadow-xl" : "bg-secondary/5 border-transparent hover:border-primary/20"
                             )}
                           >
                              <opt.icon className="w-6 h-6" />
                              <span className="text-[8px] font-black uppercase tracking-widest">{opt.label}</span>
                           </button>
                         ))}
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-foreground/60 ml-1">Narrative Description</Label>
                      <Textarea value={caseForm.description} onChange={e => setCaseForm({...caseForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" placeholder="Describe the discovery incident..." />
                   </div>
                </div>
             </div>

             {/* 2. Customer Contact */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><Users className="w-4 h-4 opacity-40" /> Customer Contact Mesh</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Identity Node (Email)</Label><Input value={caseForm.customerEmail || client?.email} className="h-11 rounded-xl bg-secondary/10" disabled /></div>
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Customer Discovery Notes</Label><Textarea value={caseForm.customerNotes} onChange={e => setCaseForm({...caseForm, customerNotes: e.target.value})} className="min-h-[100px] rounded-2xl" placeholder="Notes shared during technical sync..." /></div>
             </div>

             {/* 3. Internal Resolution */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><Zap className="w-4 h-4 opacity-40" /> Internal Resolution</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Technical Fix Summary</Label><Textarea value={caseForm.fixSummary} onChange={e => setCaseForm({...caseForm, fixSummary: e.target.value})} className="min-h-[120px] rounded-2xl" placeholder="Internal documentation of resolution..." /></div>
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Internal Registry Notes</Label><Textarea value={caseForm.internalNotes} onChange={e => setCaseForm({...caseForm, internalNotes: e.target.value})} className="min-h-[120px] rounded-2xl" placeholder="Private personnel intelligence..." /></div>
                </div>
             </div>

             {/* 4. History / Version */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><HistoryIcon className="w-4 h-4 opacity-40" /> History & Versions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Target Version Node</Label><Input value={caseForm.versionNumber} onChange={e => setCaseForm({...caseForm, versionNumber: e.target.value})} placeholder="e.g. 8.5.1" className="h-11 rounded-xl" /></div>
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Changelog Entry</Label><Input value={caseForm.changeLog} onChange={e => setCaseForm({...caseForm, changeLog: e.target.value})} placeholder="Brief update narrative..." className="h-11 rounded-xl" /></div>
                </div>
             </div>

             {/* 5. Storage Ingestion Mesh */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><HardDrive className="w-4 h-4 opacity-40" /> Remote Storage Mesh</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                   {staffMembers.slice(0, 6).map(m => {
                      const isSelected = caseForm.assignedStaff?.includes(m.uid);
                      return (
                        <div key={m.uid} onClick={() => toggleCaseStaff(m.uid)} className={cn("p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3", isSelected ? "bg-primary/5 border-primary" : "bg-background border-transparent hover:border-border/50")}>
                           <Avatar className="h-7 w-7"><AvatarFallback className="text-[8px] font-black">{m.name?.charAt(0)}</AvatarFallback></Avatar>
                           <span className="text-[10px] font-bold uppercase truncate">{m.name}</span>
                           <div className="ml-auto"><Checkbox checked={isSelected} /></div>
                        </div>
                      );
                   })}
                </div>
             </div>

             {/* 6. Capital Ledger */}
             <div className="space-y-8 pt-12 border-t border-border/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground flex items-center gap-3"><DollarSign className="w-4 h-4 opacity-40" /> Capital Ledger</h3>
                {hasPermission(APN_PERMISSIONS.FINANCE_READ) ? (
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Billing Type</Label><Select value={caseForm.billingType} onValueChange={v => setCaseForm({...caseForm, billingType: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="BILLABLE">BILLABLE</SelectItem><SelectItem value="WARRANTY">WARRANTY (NO CHARGE)</SelectItem><SelectItem value="NO_CHARGE">GOODWILL (NO CHARGE)</SelectItem></SelectContent></Select></div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Quote Amount</Label><Input type="number" value={caseForm.quoteAmount} onChange={e => setCaseForm({...caseForm, quoteAmount: e.target.value})} className="h-11 rounded-xl font-bold" /></div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Payment Protocol</Label><Select value={caseForm.paymentStatus} onValueChange={v => setCaseForm({...caseForm, paymentStatus: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="UNPAID">UNPAID</SelectItem><SelectItem value="PAID">PAID</SelectItem><SelectItem value="NO_CHARGE">N/A</SelectItem></SelectContent></Select></div>
                   </div>
                ) : (
                   <div className="p-8 bg-secondary/5 rounded-3xl border border-dashed border-border/40 text-center flex flex-col items-center gap-4">
                      <Lock className="w-10 h-10 text-muted-foreground/30" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40">Financial nodes strictly restricted to Finance Hub</p>
                   </div>
                )}
             </div>
          </div>

          <DialogFooter className="p-8 md:p-12 border-t bg-secondary/5 shrink-0 flex flex-col sm:flex-row justify-between items-center gap-8">
             <div className="flex items-center gap-6 opacity-30 select-none">
                <p className="text-[8px] font-black uppercase tracking-[0.6em]">APN-MISSION-CONTROL • SECURE CASE REGISTRY</p>
             </div>
             <div className="flex gap-4">
                <Button variant="ghost" onClick={() => setIsCaseDialogOpen(false)} disabled={isProcessing !== false} className="h-14 px-12 rounded-xl font-black uppercase text-[11px] tracking-widest border border-border/50">CANCEL</Button>
                <Button onClick={handleSaveCase} disabled={isProcessing !== false || !caseForm.title} className="px-16 shadow-[0_20px_50px_rgba(var(--primary),0.3)] h-14 rounded-2xl bg-primary text-white font-black uppercase text-[11px] tracking-[0.15em] gap-3">
                   {isProcessing === 'save_case' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                   STABILIZE CASE
                </Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Case Detail Viewport */}
      <Dialog open={isCaseDetailOpen} onOpenChange={setIsCaseDetailOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[85vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           {selectedCase && (
             <>
               <header className="p-8 border-b border-border/30 bg-secondary/5 flex justify-between items-center shrink-0">
                  <div className="space-y-1 flex-1">
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedCase.displayId}</Badge>
                        <StatusIndicator status={selectedCase.status} label={selectedCase.status} />
                     </div>
                     <DialogTitle className="text-2xl font-black uppercase tracking-tight">{selectedCase.title}</DialogTitle>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsCaseDetailOpen(false)} className="rounded-xl h-10 w-10"><X className="w-6 h-6" /></Button>
               </header>
               <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-12">
                  <div className="space-y-4">
                     <h4 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2"><TargetIcon className="w-4 h-4" /> Discovery Brief</h4>
                     <div className="p-6 bg-secondary/5 rounded-3xl border border-border/40 text-sm font-medium leading-relaxed italic">{selectedCase.description}</div>
                  </div>
                  
                  <div className="space-y-6 pt-10 border-t border-border/10">
                     <h4 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2"><HistoryIcon className="w-4 h-4" /> Activity History</h4>
                     <div className="space-y-6 ml-4">
                        {(selectedCase.activity || []).map((act: any, i: number) => (
                           <div key={i} className="flex gap-6 relative">
                              <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0 z-10" />
                              {i < selectedCase.activity.length - 1 && <div className="absolute left-[3px] top-4 bottom-[-16px] w-[2px] bg-border/40" />}
                              <div>
                                 <p className="text-sm font-bold leading-tight">{act.content}</p>
                                 <p className="text-[9px] font-black uppercase text-muted-foreground mt-1 opacity-60">
                                    {act.actorEmail} • {format(resolveDate(act.timestamp) || new Date(), 'PPPpp')}
                                 </p>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
               <DialogFooter className="p-8 bg-secondary/5 border-t"><Button variant="ghost" onClick={() => setIsCaseDetailOpen(false)} className="rounded-xl h-12 px-10 font-black uppercase text-[10px]">Close Viewport</Button></DialogFooter>
             </>
           )}
        </DialogContent>
      </Dialog>

      {/* Completion Protocol Dialog */}
      <Dialog open={isCompletionDialogOpen} onOpenChange={setIsCompletionDialogOpen}>
        <DialogContent className="glass-card border-none max-xl rounded-[3rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <Rocket className="w-12 h-12 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                 <DialogTitle className="text-4xl font-black tracking-tighter uppercase leading-none">Mission Terminus</DialogTitle>
                 <DialogDescription className="text-lg font-medium text-center">Execute the final stabilization protocol for this project hub.</DialogDescription>
              </div>
           </DialogHeader>
           <div className="py-8 space-y-6">
              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex flex-col items-center gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary">Final Production URL</Label>
                    <Input 
                      placeholder="https://..." 
                      className="h-12 text-center rounded-xl bg-background font-bold text-primary" 
                      value={completionForm.liveApplicationUrl || ''} 
                      onChange={e => setCompletionForm({...completionForm, liveApplicationUrl: e.target.value})} 
                    />
                 </div>
              </div>
              <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/20 flex gap-4 text-left">
                 <TriangleAlert className="w-6 h-6 text-orange-600 shrink-0" />
                 <p className="text-[9px] font-bold text-orange-800 uppercase tracking-widest leading-relaxed">Closing the mission is an irreversible registry operation. All linked tasks and cases will be archived, and the final delivery report will be propagated to the client node.</p>
              </div>
           </div>
           <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setIsCompletionDialogOpen(false)} className="flex-1 h-14 rounded-xl">Abort</Button>
              <Button onClick={() => completeProjectNode(id, completionForm.liveApplicationUrl).then(() => { toast({ title: "Mission Stabilized" }); setIsCompletionDialogOpen(false); })} disabled={!completionForm.liveApplicationUrl} className="flex-1 h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl">Confirm Stabilization</Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}

function SidebarWidget({ icon: Icon, title, children }: { icon: any, title: string, children: React.ReactNode }) {
  return (
    <Card className="border-none glass-card p-8 space-y-6 shadow-xl">
       <header className="flex justify-between items-center border-b border-border/20 pb-4">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
             <Icon className="w-4 h-4" /> {title}
          </h3>
       </header>
       {children}
    </Card>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return <table className="w-full text-left">{children}</table>;
}
function TableHeader({ children }: { children: React.ReactNode }) {
  return <thead className="bg-secondary/5 border-b border-border/30">{children}</thead>;
}
function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border/20">{children}</tbody>;
}
function TableRow({ children, className }: { children: React.ReactNode, className?: string }) {
  return <tr className={cn("group", className)}>{children}</tr>;
}
function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
  return <th className={cn("p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground", className)}>{children}</th>;
}
function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
  return <td className={cn("p-6 text-sm font-medium", className)}>{children}</td>;
}

