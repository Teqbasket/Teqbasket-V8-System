'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Plus, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Briefcase, 
  Users, 
  Calendar, 
  Zap, 
  Loader2,
  X,
  History as HistoryIcon,
  MoreVertical,
  ChevronRight,
  User,
  Timer,
  ShieldCheck,
  Target,
  FileText,
  RotateCcw,
  Terminal,
  ExternalLink,
  Copy,
  RefreshCcw,
  Layers,
  Save,
  PlusCircle,
  Paperclip,
  Upload,
  Image as ImageIcon,
  TriangleAlert,
  Edit3,
  Trash2,
  Globe,
  Smartphone,
  BarChart3,
  Monitor,
  LayoutGrid,
  Cloud,
  ShoppingCart,
  Palette,
  Megaphone,
  Cpu,
  MessageSquare,
  Code,
  Binary,
  Check,
  ChevronDown,
  Info,
  ShieldAlert,
  Rocket,
  Bold,
  Italic,
  HelpCircle,
  List,
  ListTodo,
  Link as LinkIcon,
  File as FileIcon,
  Settings2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday } from 'date-fns';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { createTaskNode, updateTaskNode } from '@/app/actions/task-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];
const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'LOW', color: 'bg-green-500/10 text-green-600 border-green-500/20' },
  { id: 'NORMAL', label: 'MEDIUM', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  { id: 'HIGH', label: 'HIGH', color: 'bg-orange-500/10 text-orange-600 border-orange-500/20' },
  { id: 'URGENT', label: 'URGENT', color: 'bg-destructive text-destructive-foreground border-destructive/20' }
];

const ICON_MAP: Record<string, any> = {
  Globe, Smartphone, BarChart3, Monitor, LayoutGrid, Cloud, ShoppingCart, 
  Palette, Search, RefreshCcw, ShieldCheck, Megaphone, Cpu, Layers, 
  MessageSquare, FileText, Zap, Target, Code, Binary, Briefcase
};

export default function GlobalTaskRegistry() {
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [checklistInput, setChecklistInput] = useState('');
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const router = useRouter();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY CONSTRAINTS ---
  const taskConstraints = useMemo(() => {
    if (!profile || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (!isStaffMember) {
      base.unshift(where('clientId', '==', profile.uid));
    }
    return base;
  }, [isStaffMember, profile, permissionsLoaded]);

  const { data: tasks, loading: loadingTasks, error: errorTasks } = useQueryMesh<any>('tasks', taskConstraints, 200, permissionsLoaded);
  const { data: projects, loading: loadingProjects } = useFetchMesh<any>('projects', [], 100, permissionsLoaded);
  const { data: staff, loading: loadingStaff } = useFetchMesh<any>('staff_members', [], 100, isStaffMember);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, isStaffMember);

  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: '',
    clientId: '',
    systemId: 'CORE',
    priority: 'NORMAL',
    status: 'TODO',
    assignees: [] as string[],
    estimatedHours: '',
    startDate: '',
    dueDate: '',
    checklist: [] as { id: string; label: string; completed: boolean }[],
    attachments: [] as any[],
    dependencies: [] as string[]
  });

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

  const activeProject = useMemo(() => projects.find(p => p.id === form.projectId), [projects, form.projectId]);

  const handleOpenDialog = (task: any = null) => {
    if (task) {
      setSelectedTask(task);
      setForm({
        title: task.title || '',
        description: task.description || '',
        projectId: task.projectId || '',
        clientId: task.clientId || '',
        systemId: task.systemId || 'CORE',
        priority: task.priority || 'NORMAL',
        status: task.status || 'TODO',
        assignees: task.assignees || [],
        estimatedHours: task.estimatedHours?.toString() || '',
        startDate: task.startDate || '',
        dueDate: task.dueDate || '',
        checklist: task.checklist || [],
        attachments: task.attachments || [],
        dependencies: task.dependencies || []
      });
    } else {
      setSelectedTask(null);
      setForm({
        title: '', description: '', projectId: '', clientId: '', systemId: 'CORE',
        priority: 'NORMAL', status: 'TODO', assignees: [], estimatedHours: '',
        startDate: '', dueDate: '', checklist: [], attachments: [], dependencies: []
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user || !form.projectId) return;
    setIsProcessing('save');
    try {
      const projectNode = projects.find(p => p.id === form.projectId);
      const payload = {
        ...form,
        projectId: form.projectId,
        clientId: projectNode?.clientId || form.clientId,
        projectTitle: projectNode?.title || 'Unknown',
        clientName: projectNode?.clientName || 'Unknown',
        estimatedHours: parseFloat(form.estimatedHours) || 0
      };

      const result = selectedTask 
        ? await updateTaskNode(selectedTask.id, payload)
        : await createTaskNode(payload);

      if (result.success) {
        toast({ title: selectedTask ? "Task Node Updated" : "Task Initialized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const toggleStaffMember = (uid: string) => {
    setForm(prev => {
      const current = prev.assignees || [];
      const updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, assignees: updated };
    });
  };

  const handleTitleChange = (title: string) => {
    setForm(prev => ({ ...prev, title }));
  };

  const addChecklistItem = () => {
    if (!checklistInput.trim()) return;
    setForm(prev => ({
      ...prev,
      checklist: [...prev.checklist, { id: Math.random().toString(36).slice(2), label: checklistInput.trim(), completed: false }]
    }));
    setChecklistInput('');
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setUploadProgress(1);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await propagateMediaToRemote(formData, 'MEDIA');
      if (result.success && result.url) {
        const attachment = {
          id: Math.random().toString(36).slice(2),
          fileName: file.name,
          url: result.url,
          size: file.size,
          mimeType: file.type,
          uploadedBy: user.uid,
          uploadedAt: new Date().toISOString()
        };
        setForm(prev => ({ ...prev, attachments: [...prev.attachments, attachment] }));
        toast({ title: "Artifact Stabilized" });
      }
    } finally {
      setUploadProgress(0);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = (task.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (task.displayId || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesProject = projectFilter === 'ALL' || task.projectId === projectFilter;
      const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || task.assignees?.includes(assigneeFilter);
      return matchesSearch && matchesProject && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, searchQuery, projectFilter, statusFilter, priorityFilter, assigneeFilter]);

  const taskIDPreview = useMemo(() => {
    const year = new Date().getFullYear();
    const count = (tasks.length + 1).toString().padStart(4, '0');
    const projectPart = activeProject?.displayId?.split('-').pop() || '000000';
    return `APN-TSK-${year}-${projectPart}-${count}`;
  }, [tasks, activeProject]);

  const workloadStatus = useMemo(() => {
    const totalAssigned = form.assignees.length;
    if (totalAssigned === 0) return { status: 'pending', msg: 'Awaiting personnel assignment.' };
    
    const overloaded = form.assignees.some(uid => (workloadMesh[uid] || 0) >= 3);
    if (overloaded) return { status: 'warning', msg: 'Personnel capacity threshold reached.' };
    
    return { status: 'success', msg: 'No workload issues. Assignees are within acceptable workload.' };
  }, [form.assignees, workloadMesh]);

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-border/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"><ExternalLink className="w-4 h-4" /> Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(JSON.stringify({ code: errorCode, message: error.message }, null, 2)); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 text-[10px] font-black uppercase"><Copy className="w-4 h-4" /> Copy Error</Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 md:space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Global Tasks</h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-xl">Technical delivery monitoring across the entire production mesh.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => window.location.reload()} className="gap-2 h-12 rounded-2xl border-primary/20 text-primary">
            <RefreshCcw className="w-4 h-4" /> Refresh Registry
          </Button>
          {isStaffMember && hasPermission(APN_PERMISSIONS.TASKS_CREATE) && (
            <Button onClick={() => handleOpenDialog()} className="h-12 rounded-2xl shadow-2xl px-8 font-black uppercase text-xs bg-primary text-white">
              <Plus className="w-5 h-5" /> Initialize Task
            </Button>
          )}
        </div>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input placeholder="Query task..." className="pl-12 h-11 rounded-xl bg-background/50 border-border/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
          <Select value={projectFilter} onValueChange={setProjectFilter}><SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50"><SelectValue placeholder="All Projects" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL PROJECTS</SelectItem>{projects.map(p => <SelectItem key={p.id} value={p.id}>{(p.title || 'Untitled').toUpperCase()}</SelectItem>)}</SelectContent></Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50"><SelectValue placeholder="All Statuses" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL STATUSES</SelectItem>{TASK_STATUS_OPTIONS.map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}</SelectContent></Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}><SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50"><SelectValue placeholder="All Priorities" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL PRIORITIES</SelectItem>{TASK_PRIORITY_OPTIONS.map(p => (<SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>))}</SelectContent></Select>
          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}><SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50"><SelectValue placeholder="All Assignees" /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="ALL">ALL ASSIGNEES</SelectItem>{staff.map(s => <SelectItem key={s.uid} value={s.uid}>{(s.name || 'Unknown').toUpperCase()}</SelectItem>)}</SelectContent></Select>
        </div>
      </Card>

      {loadingTasks ? (
        <div className="flex flex-col items-center justify-center p-24 gap-4 opacity-40"><Loader2 className="w-12 h-12 animate-spin text-primary" /><p className="text-[10px] font-black uppercase tracking-widest">Syncing Mesh...</p></div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No Tasks Resolved" description="No technical nodes match your query." />
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/5 border-b border-border/30">
                  <TableHead className="pl-8 text-[9px] font-black uppercase">Task Node / ID</TableHead>
                  <TableHead className="text-[9px] font-black uppercase">Production Mission</TableHead>
                  <TableHead className="text-[9px] font-black uppercase">Personnel Mesh</TableHead>
                  <TableHead className="text-[9px] font-black uppercase text-center">Due Terminus</TableHead>
                  <TableHead className="text-[9px] font-black uppercase text-center">Intensity (h)</TableHead>
                  <TableHead className="text-[9px] font-black uppercase">Status</TableHead>
                  <TableHead className="text-right pr-8 text-[9px] font-black uppercase">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((t) => {
                  const isOverdue = t.dueDate && isBefore(new Date(t.dueDate), startOfToday()) && !['DONE', 'APPROVED'].includes(t.status); 
                  return (
                    <TableRow key={t.id} className="group hover:bg-primary/[0.02] border-b border-border/10 last:border-0 h-11">
                      <TableCell className="pl-8">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border transition-all", ['URGENT', 'CRITICAL'].includes(t.priority) ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary")}>
                            <Layers className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-sm truncate max-w-[200px]">{t.title}</p>
                            <p className="text-[9px] font-mono opacity-40 uppercase">{t.displayId}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[8px] bg-secondary/10 border-border/50 uppercase font-black">{projects.find(p => p.id === t.projectId)?.title || 'General'}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex -space-x-2">
                          {t.assignees?.map((uid: string) => (
                            <Avatar key={uid} className="h-7 w-7 border-2 border-background">
                              <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{(staff.find(s => s.uid === uid)?.name || '?').charAt(0)}</AvatarFallback>
                            </Avatar>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={cn("text-[10px] font-black uppercase", isOverdue ? "text-destructive" : "opacity-60")}>
                          {t.dueDate ? format(new Date(t.dueDate), 'MMM dd') : '---'}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-black text-xs text-primary">{t.trackedHours?.toFixed(1) || '0.0'}h</TableCell>
                      <TableCell><StatusIndicator status={t.status} label={t.status} /></TableCell>
                      <TableCell className="text-right pr-8">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(t)} className="h-8 w-8 rounded-lg"><Edit3 className="w-3.5 h-3.5" /></Button>
                          <Link href={`/dashboard/projects/${t.projectId}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><ArrowUpRight className="w-3.5 h-3.5" /></Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* --- ADD NEW TASK DIALOG --- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh] shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <header className="p-8 md:p-12 border-b bg-background flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center border border-border/50">
                   <ClipboardList className="w-7 h-7 text-foreground" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight font-headline">Create New Task</DialogTitle>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Add a new task to {activeProject?.title || 'Registry'}.</p>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-10 w-10"><X className="h-6 w-6" /></Button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-12">
             <div className="p-5 bg-green-500/5 rounded-2xl border border-green-500/20 flex gap-4 animate-fade-in-up">
                <Info className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <p className="text-[11px] font-medium text-green-800/80 leading-relaxed">
                   After creation, the task detail page will provide timer, comments / task chat, submission report and review flow.
                </p>
             </div>

             {/* Section 1: Task Information */}
             <div className="space-y-8">
                <div className="flex items-center gap-3"><LayoutGrid className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Task Information</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <div className="flex items-center gap-2">
                         <Label className="text-[10px] font-black uppercase opacity-60">Task ID (Auto-generated)</Label>
                         <HelpCircle className="w-3 h-3 opacity-20" />
                      </div>
                      <div className="flex gap-2">
                         <Input value={taskIDPreview} disabled className="h-11 bg-secondary/10 border-border/50 font-mono text-[10px] font-black uppercase text-primary/60" />
                         <Button variant="outline" className="rounded-xl h-11 px-4 font-black uppercase text-[8px] tracking-widest border-border/50">PREVIEW</Button>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary">Task Title <span className="text-destructive">*</span></Label>
                      <Input placeholder="Enter a clear and concise task title" value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-11 rounded-xl bg-background border-border shadow-inner" />
                      <div className="flex justify-end"><span className="text-[8px] font-black text-muted-foreground uppercase opacity-40">{form.title.length} / 120</span></div>
                   </div>
                </div>

                <div className="space-y-3">
                   <Label className="text-[10px] font-black uppercase text-primary">Description <span className="text-destructive">*</span></Label>
                   <Card className="border-border/50 rounded-2xl overflow-hidden bg-background">
                      <div className="p-2 border-b bg-secondary/5 flex items-center gap-3">
                         <Select defaultValue="normal">
                            <SelectTrigger className="h-8 w-28 text-[9px] font-black uppercase border-none bg-transparent shadow-none"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl"><SelectItem value="normal">Normal</SelectItem></SelectContent>
                         </Select>
                         <div className="h-4 w-px bg-border/40" />
                         <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><Bold className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><Italic className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg underline"><FileText className="w-3.5 h-3.5" /></Button>
                         </div>
                         <div className="h-4 w-px bg-border/40" />
                         <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><List className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><ListTodo className="w-3.5 h-3.5" /></Button>
                         </div>
                         <div className="h-4 w-px bg-border/40" />
                         <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><LinkIcon className="w-3.5 h-3.5" /></Button>
                      </div>
                      <Textarea 
                        placeholder="Provide detailed description, scope, requirements and acceptance notes..." 
                        value={form.description}
                        onChange={e => setForm({...form, description: e.target.value.slice(0, 2000)})}
                        className="min-h-[120px] border-none bg-transparent shadow-none focus-visible:ring-0 text-xs font-medium leading-relaxed p-6"
                      />
                      <div className="p-3 border-t bg-secondary/5 flex justify-end">
                         <span className="text-[8px] font-black text-muted-foreground uppercase opacity-40">{form.description.length} / 2,000</span>
                      </div>
                   </Card>
                </div>
             </div>

             {/* Section 2: Linkage & Scope */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><Zap className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Linkage & Scope</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Client <span className="text-destructive">*</span></Label>
                      <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v, projectId: ''})}>
                         <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50">
                            <div className="flex items-center gap-3"><User className="w-4 h-4 opacity-40" /><SelectValue placeholder="Select Client Entity" /></div>
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Project <span className="text-destructive">*</span></Label>
                      <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                         <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50">
                            <div className="flex items-center gap-3"><Briefcase className="w-4 h-4 opacity-40" /><SelectValue placeholder="Select Associated Project" /></div>
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectGroup>
                               <SelectLabel>ACTIVE MISSIONS</SelectLabel>
                               {projects.filter(p => !form.clientId || p.clientId === form.clientId).map(p => (
                                 <SelectItem key={p.id} value={p.id}>{(p.title || 'Untitled').toUpperCase()} ({p.displayId})</SelectItem>
                               ))}
                            </SelectGroup>
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase opacity-60">Project Area / Portal / System <span className="text-destructive">*</span></Label>
                   <Select value={form.systemId} onValueChange={v => setForm({...form, systemId: v})}>
                      <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50">
                         <div className="flex items-center gap-3"><LayoutGrid className="w-4 h-4 opacity-40" /><SelectValue placeholder="Select project area, portal or system" /></div>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="CORE">PLANETARY CORE ARCHITECTURE</SelectItem>
                         <SelectItem value="UI">USER INTERFACE MESH</SelectItem>
                         <SelectItem value="DB">DATABASE REGISTRY</SelectItem>
                         <SelectItem value="AUTH">IDENTITY PROTOCOL</SelectItem>
                      </SelectContent>
                   </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Assignees <span className="text-destructive">*</span></Label>
                      <div className="p-4 rounded-2xl bg-secondary/10 border border-border/50 space-y-4">
                         <div className="flex flex-wrap gap-2 min-h-8">
                            {form.assignees.length === 0 ? (
                               <p className="text-[9px] font-black text-muted-foreground uppercase opacity-40 py-2">No assignees selected</p>
                            ) : form.assignees.map(uid => (
                              <Badge key={uid} variant="secondary" className="bg-background rounded-lg border border-border/50 px-2 py-1 gap-2 text-[9px] font-black">
                                 {staff.find(s => s.uid === uid)?.name}
                                 <X className="w-3 h-3 cursor-pointer hover:text-destructive" onClick={() => toggleStaffMember(uid)} />
                              </Badge>
                            ))}
                         </div>
                         <Select onValueChange={toggleStaffMember}>
                            <SelectTrigger className="h-10 bg-background rounded-xl border-border/50"><div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 opacity-40" /><span>Add Personnel...</span></div></SelectTrigger>
                            <SelectContent className="rounded-xl">{staff.map(s => <SelectItem key={s.uid} value={s.uid}>{s.name} ({s.designation})</SelectItem>)}</SelectContent>
                         </Select>
                         <div className="p-3 bg-primary/5 border border-primary/20 rounded-xl flex gap-3">
                            <Info className="w-3.5 h-3.5 text-primary shrink-0" />
                            <p className="text-[9px] font-medium text-primary leading-tight">Default: Project Team. You can override and assign to authorized users only.</p>
                         </div>
                      </div>
                   </div>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Workload</Label>
                      <div className={cn(
                        "p-6 rounded-[1.5rem] border-2 flex flex-col justify-center gap-4 transition-all duration-500 h-[140px]",
                        workloadStatus.status === 'success' ? "bg-green-500/5 border-green-500/20" : "bg-orange-500/5 border-orange-500/20"
                      )}>
                         <div className="flex items-center gap-4">
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", workloadStatus.status === 'success' ? "bg-green-500 text-white border-green-400" : "bg-orange-500 text-white border-orange-400")}>
                               {workloadStatus.status === 'success' ? <Check className="w-5 h-5" strokeWidth={4} /> : <TriangleAlert className="w-5 h-5" />}
                            </div>
                            <div className="space-y-1">
                               <p className="text-sm font-black uppercase tracking-tight leading-none">{workloadStatus.msg.split('.')[0]}.</p>
                               <p className="text-[9px] font-medium opacity-60 uppercase leading-none">{workloadStatus.msg.split('.')[1]}</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Priority <span className="text-destructive">*</span></Label>
                      <div className="flex bg-secondary/10 p-1 rounded-2xl border border-border/50">
                         {TASK_PRIORITY_OPTIONS.map(opt => (
                           <button
                             key={opt.id}
                             type="button"
                             onClick={() => setForm({...form, priority: opt.id})}
                             className={cn(
                               "flex-1 py-3 px-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                               form.priority === opt.id ? opt.color + " shadow-lg" : "text-muted-foreground opacity-40 hover:opacity-100"
                             )}
                           >
                              {opt.label}
                           </button>
                         ))}
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-secondary/5 border border-border/50 rounded-xl">
                         <Info className="w-3.5 h-3.5 text-primary opacity-40 shrink-0" />
                         <p className="text-[9px] font-medium text-muted-foreground">URGENT is for critical, time-sensitive work that requires immediate attention.</p>
                      </div>
                   </div>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase opacity-60">Status <span className="text-destructive">*</span></Label>
                      <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                         <SelectTrigger className="h-12 rounded-2xl bg-secondary/10 border-border/50 font-black uppercase text-[10px]"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                         </SelectContent>
                      </Select>
                      <div className="flex items-center gap-3 p-3 bg-secondary/5 border border-border/50 rounded-xl">
                         <Info className="w-3.5 h-3.5 text-primary opacity-40 shrink-0" />
                         <p className="text-[9px] font-medium text-muted-foreground">Initial status for a new task. Progress and review states are managed in the task workflow.</p>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Start Date <span className="text-destructive">*</span></Label>
                      <div className="relative group">
                         <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="pl-10 h-11 rounded-xl bg-secondary/10 border-border/50 text-[10px] font-bold uppercase" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Due Date <span className="text-destructive">*</span></Label>
                      <div className="relative group">
                         <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} className="pl-10 h-11 rounded-xl bg-secondary/10 border-border/50 text-[10px] font-bold uppercase" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Estimated Hours <span className="text-destructive">*</span></Label>
                      <div className="relative group">
                         <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                         <Input type="number" placeholder="e.g. 8.0" value={form.estimatedHours} onChange={e => setForm({...form, estimatedHours: e.target.value})} className="pl-10 h-11 rounded-xl bg-secondary/10 border-border/50 text-[10px] font-bold" />
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                   <div className="flex items-center gap-2">
                      <Label className="text-[10px] font-black uppercase opacity-60">Dependencies</Label>
                      <Info className="w-3 h-3 opacity-20" />
                   </div>
                   <Select value={form.dependencies[0]} onValueChange={v => setForm({...form, dependencies: [v]})}>
                      <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/50"><SelectValue placeholder="Select dependent task(s)" /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {tasks.filter(t => t.id !== form.id).map(t => <SelectItem key={t.id} value={t.id}>{t.displayId} - {t.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                   <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40 ml-1 mt-1">This task may depend on the completion of other task(s).</p>
                </div>
             </div>

             {/* Section 3: Checklist */}
             <div className="space-y-6 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><ListTodo className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Checklist</h3></div>
                
                <div className="flex gap-3">
                   <div className="w-10 h-10 rounded-xl bg-secondary/10 border border-border/50 flex items-center justify-center shrink-0">
                      <Checkbox disabled className="opacity-40" />
                   </div>
                   <Input 
                    placeholder="Add checklist item and press Enter..." 
                    className="h-10 rounded-xl bg-secondary/10 border-border/50 flex-1"
                    value={checklistInput}
                    onChange={e => setChecklistInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addChecklistItem()}
                   />
                   <Button variant="outline" size="icon" onClick={addChecklistItem} className="h-10 w-10 rounded-xl border-border/50"><Plus className="w-4 h-4" /></Button>
                </div>

                <div className="space-y-2 pl-4">
                   {form.checklist.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-transparent hover:border-border/30 group transition-all">
                         <div className="flex items-center gap-4">
                            <Checkbox checked={item.completed} />
                            <span className="text-xs font-medium">{item.label}</span>
                         </div>
                         <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg text-destructive opacity-0 group-hover:opacity-100" onClick={() => setForm({...form, checklist: form.checklist.filter(c => c.id !== item.id)})}>
                            <X className="w-3.5 h-3.5" />
                         </Button>
                      </div>
                   ))}
                </div>
             </div>

             {/* Section 4: File Attachments */}
             <div className="space-y-6 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><Paperclip className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">File Attachments</h3></div>
                
                <div 
                   onClick={() => attachmentInputRef.current?.click()}
                   className="p-10 border-2 border-dashed border-border/50 rounded-[2.5rem] bg-secondary/5 flex flex-col items-center justify-center text-center gap-4 group hover:border-primary/40 transition-all cursor-pointer relative overflow-hidden"
                >
                   {uploadProgress > 0 ? (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
                         <Loader2 className="w-10 h-10 animate-spin text-primary" />
                         <span className="text-[10px] font-black">{Math.round(uploadProgress)}%</span>
                      </div>
                   ) : (
                      <>
                        <Upload className="w-10 h-10 text-muted-foreground opacity-30 group-hover:scale-110 group-hover:text-primary transition-all duration-500" />
                        <div className="space-y-1">
                           <p className="text-sm font-black uppercase tracking-widest text-foreground/80">Drag & drop files here, or click to <span className="text-primary underline">browse</span></p>
                           <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Max 100 MB per file. Allowed: PDF, DOCX, XLSX, PPTX, PNG, JPG, ZIP</p>
                        </div>
                      </>
                   )}
                   <input type="file" ref={attachmentInputRef} className="hidden" onChange={handleAttachmentUpload} />
                </div>

                {form.attachments.length > 0 && (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {form.attachments.map((attachment, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-2xl animate-fade-in-up group/at">
                           <div className="flex items-center gap-3 min-w-0">
                              <FileIcon className="w-5 h-5 text-primary shrink-0 opacity-60" />
                              <p className="text-[10px] font-bold truncate">{attachment.fileName}</p>
                           </div>
                           <button onClick={() => setForm(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }))} className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10">
                              <X className="w-3.5 h-3.5" />
                           </button>
                        </div>
                      ))}
                   </div>
                )}
             </div>

             {/* Section 5: Record & Workflow */}
             <div className="space-y-8 pt-8 border-t border-border/10">
                <div className="flex items-center gap-3"><Settings2 className="w-5 h-5 text-foreground/40" /><h3 className="text-base font-black uppercase tracking-tight">Record & Workflow</h3></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-2">
                      <div className="flex items-center gap-2"><Label className="text-[10px] font-black uppercase opacity-60">Creator</Label><Info className="w-3 h-3 opacity-20" /></div>
                      <div className="flex items-center gap-4 p-3 bg-secondary/5 rounded-xl border border-border/50">
                         <User className="w-4 h-4 opacity-30" />
                         <span className="text-xs font-bold text-muted-foreground">Current User (Auto)</span>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <div className="flex items-center gap-2"><Label className="text-[10px] font-black uppercase opacity-60">Review State</Label><Info className="w-3 h-3 opacity-20" /></div>
                      <div className="flex items-center gap-4 p-3 bg-secondary/5 rounded-xl border border-border/50">
                         <Lock className="w-4 h-4 opacity-30" />
                         <span className="text-xs font-bold text-muted-foreground">Controlled by Review Workflow</span>
                      </div>
                   </div>
                </div>

                <div className="p-8 bg-green-500/5 rounded-[2.5rem] border border-green-500/10 space-y-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12"><ShieldCheck className="w-12 h-12 text-green-600" /></div>
                   <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-3">
                         <ShieldCheck className="w-5 h-5 text-green-600" />
                         <p className="text-sm font-black uppercase tracking-tight text-green-700">Permission Constraints</p>
                      </div>
                      <Badge variant="success" className="text-[8px] font-black uppercase px-3 h-6 bg-green-600 border-none text-white">ENFORCED</Badge>
                   </div>
                   <ul className="space-y-3 relative z-10 list-disc pl-8">
                      <li className="text-[10px] font-bold text-green-800/60 leading-none">Create tasks: Project Member or higher.</li>
                      <li className="text-[10px] font-bold text-green-800/60 leading-none">Assign tasks: To Project Team by default, or to authorized users with <span className="font-black text-green-700">Assign Override</span> permission.</li>
                      <li className="text-[10px] font-bold text-green-800/60 leading-none">Edit review state: Not allowed here. Review state is controlled by the project's review workflow.</li>
                      <li className="text-[10px] font-bold text-green-800/60 leading-none">Inherit Linkage: The task will be created under {activeProject?.title || 'Selected Project'}.</li>
                   </ul>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0 gap-6 flex justify-between items-center">
             <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-2xl h-14 px-10 font-black uppercase text-xs tracking-widest border-border/50">CANCEL</Button>
             <Button 
                onClick={handleSave} 
                disabled={isProcessing !== null || !form.title || !form.projectId} 
                className="px-16 shadow-3xl h-14 rounded-2xl bg-[#082A52] text-white font-black uppercase text-xs tracking-widest gap-4 group"
             >
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                SAVE TASK
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
