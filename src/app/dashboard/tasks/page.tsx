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
  History,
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
  File,
  ImageIcon,
  TriangleAlert,
  Edit3,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, isBefore, startOfToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { where, orderBy } from 'firebase/firestore';
import { createTaskNode, updateTaskNode } from '@/app/actions/task-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useUser } from '@/hooks/use-user';

/**
 * APN Global Task Registry - MISSION COMMAND v2.1
 * 
 * Clinical 360-degree viewport for all production mission tasks.
 * Orchestrates centralized creation, editing, and workload telemetry.
 * FIXED: Duplicate key collision in status filter.
 */

const TASK_STATUS_OPTIONS = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'APPROVED', 'DONE'];
const TASK_PRIORITY_OPTIONS = [
  { id: 'LOW', label: 'Low' },
  { id: 'NORMAL', label: 'Medium' },
  { id: 'HIGH', label: 'High' },
  { id: 'URGENT', label: 'Urgent' },
  { id: 'CRITICAL', label: 'Critical' }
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
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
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

  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: '',
    clientId: '',
    priority: 'NORMAL',
    status: 'TODO',
    assignees: [] as string[],
    estimatedHours: '',
    startDate: '',
    dueDate: '',
    attachments: [] as any[]
  });

  // --- WORKLOAD TELEMETRY ---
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

  const handleTitleChange = (title: string) => {
    setForm((prev: any) => ({ ...prev, title }));
  };

  const handleOpenDialog = (task: any = null) => {
    if (task) {
      setSelectedTask(task);
      setForm({
        title: task.title || '',
        description: task.description || '',
        projectId: task.projectId || '',
        clientId: task.clientId || '',
        priority: task.priority || 'NORMAL',
        status: task.status || 'TODO',
        assignees: task.assignees || [],
        estimatedHours: task.estimatedHours?.toString() || '',
        startDate: task.startDate || '',
        dueDate: task.dueDate || '',
        attachments: task.attachments || []
      });
    } else {
      setSelectedTask(null);
      setForm({
        title: '', description: '', projectId: '', clientId: '', priority: 'NORMAL', status: 'TODO',
        assignees: [], estimatedHours: '', startDate: '', dueDate: '', attachments: []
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
        toast({ title: selectedTask ? "Task Node Updated" : "Task Initialized", description: "Registry synchronized successfully." });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setUploadProgress(1);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const result = await propagateMediaToRemote(formData);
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
        toast({ title: "Artifact Synchronized" });
      }
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
      setUploadProgress(0);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.displayId?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesProject = projectFilter === 'ALL' || task.projectId === projectFilter;
      const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || task.assignees?.includes(assigneeFilter);

      return matchesSearch && matchesProject && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, searchQuery, projectFilter, statusFilter, priorityFilter, assigneeFilter]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-border/50">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const toggleTechnology = (techId: string) => {
    // This function can be kept for future expansion if tasks ever link directly to tech stack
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

  if (!permissionsLoaded || loadingTasks || loadingProjects || (isStaffMember && loadingStaff)) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Global Task Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">
            Global Tasks
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Technical delivery monitoring across the entire production mesh.
          </p>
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

      {/* FILTER RIBBON */}
      <Card className="border-none glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative col-span-1 lg:col-span-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Query task..." 
              className="pl-12 h-11 rounded-xl bg-background/50 border-border/50"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL PROJECTS</SelectItem>
               {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title.toUpperCase()}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL STATUSES</SelectItem>
               {TASK_STATUS_OPTIONS.map(s => (
                 <SelectItem key={s} value={s}>{s}</SelectItem>
               ))}
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL PRIORITIES</SelectItem>
               {TASK_PRIORITY_OPTIONS.map(p => (
                 <SelectItem key={p.id} value={p.id}>{p.label.toUpperCase()}</SelectItem>
               ))}
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="rounded-xl h-11 bg-background/50 border-border/50">
              <SelectValue placeholder="All Assignees" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
               <SelectItem value="ALL">ALL ASSIGNEES</SelectItem>
               {staff.map(s => <SelectItem key={s.uid} value={s.uid}>{s.name.toUpperCase()}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {errorTasks ? (
        <div className="py-24 text-center">
           <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
           <h3 className="text-xl font-black uppercase tracking-tight text-destructive">Registry Sync Interrupted</h3>
           {renderDiagnosticPanel(errorTasks)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState 
          icon={ClipboardList} 
          title="No Tasks Resolved" 
          description="The current parameters do not match any technical nodes in the registry."
        />
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-8">Task Node / ID</TableHead>
                  <TableHead>Production Mission</TableHead>
                  <TableHead>Personnel Mesh</TableHead>
                  <TableHead className="text-center">Temporal Terminus</TableHead>
                  <TableHead className="text-center">Intensity (Hours)</TableHead>
                  <TableHead>Status</TableHead>
                  <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground pr-8">Actions</th>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => {
                  const projectNode = projects.find(p => p.id === task.projectId);
                  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), startOfToday()) && !['DONE', 'APPROVED'].includes(task.status);
                  
                  return (
                    <TableRow key={task.id} className="group hover:bg-primary/[0.02] transition-all">
                      <TableCell className="pl-8">
                        <div className="flex items-center gap-4">
                           <div className={cn(
                             "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500",
                             task.priority === 'CRITICAL' || task.priority === 'URGENT' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary"
                           )}>
                              {task.priority === 'CRITICAL' ? <Zap className="w-5 h-5 fill-current" /> : <Layers className="w-5 h-5" />}
                           </div>
                           <div className="min-w-0">
                              <p className="font-bold text-sm truncate max-w-[240px] group-hover:text-primary transition-colors">{task.title}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{task.displayId}</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         {projectNode ? (
                           <Link href={`/dashboard/projects/${projectNode.id}`}>
                             <Badge variant="outline" className="bg-background/50 border-border/50 text-[8px] font-black uppercase hover:border-primary transition-all">
                                {projectNode.title}
                             </Badge>
                           </Link>
                         ) : (
                           <span className="text-[10px] font-black text-muted-foreground opacity-30 uppercase">Standalone</span>
                         )}
                      </TableCell>
                      <TableCell>
                         <div className="flex -space-x-2 overflow-hidden">
                            {task.assignees?.map((uid: string) => {
                               const member = staff.find(s => s.uid === uid || s.id === uid);
                               return (
                                 <Avatar key={uid} className="h-7 w-7 border-2 border-background shadow-lg" title={member?.name}>
                                    <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{member?.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                               );
                            })}
                         </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className={cn("space-y-0.5", isOverdue ? "text-destructive" : "text-muted-foreground")}>
                            <p className="text-[10px] font-black uppercase">
                               {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : '---'}
                            </p>
                            {isOverdue && <p className="text-[7px] font-black uppercase tracking-tighter animate-pulse">Terminus Reached</p>}
                         </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <div className="space-y-0.5">
                            <p className="text-[11px] font-black text-foreground/80">{task.trackedHours?.toFixed(1) || '0.0'}h / {task.estimatedHours || '0'}h</p>
                            <div className="w-16 h-1 bg-secondary/20 rounded-full overflow-hidden mx-auto mt-1">
                               <div className="h-full bg-primary" style={{ width: `${Math.min(100, (task.trackedHours / (task.estimatedHours || 1)) * 100)}%` }} />
                            </div>
                         </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex flex-col gap-1">
                            <StatusIndicator status={task.status} label={task.status} />
                            <p className="text-[7px] font-black uppercase tracking-widest opacity-40 ml-1">{task.reviewState || 'PENDING'}</p>
                         </div>
                      </TableCell>
                      <td className="p-6 text-right pr-8">
                         <div className="flex justify-end gap-2">
                           {isStaffMember && (
                             <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(task)} className="rounded-xl h-9 w-9 border border-border/50">
                                <Edit3 className="w-4 h-4" />
                             </Button>
                           )}
                           <Link href={`/dashboard/projects/${task.projectId}`}>
                              <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 hover:bg-primary hover:text-white transition-all">
                                 <ArrowUpRight className="w-4 h-4" />
                              </Button>
                           </Link>
                         </div>
                      </td>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* --- TASK ARCHITECT DIALOG --- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                   <Target className="w-7 h-7 text-primary" />
                </div>
                <div>
                   <DialogTitle className="text-2xl font-black uppercase tracking-tight">{selectedTask ? 'Edit Task Node' : 'Initialize Mission Task'}</DialogTitle>
                   <DialogDescription className="text-xs font-medium text-muted-foreground">Orchestrate a technical deliverable for the production mesh.</DialogDescription>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>

          <div className="flex-1 py-8 px-8 md:px-12 space-y-10 overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><FileText className="w-4 h-4" /> Technical Blueprint</h3>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Task Title</Label>
                      <Input placeholder="e.g. Logic Mesh Refinement" value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 rounded-xl font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Parent Mission (Project)</Label>
                      <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Link to Project" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title.toUpperCase()}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Description</Label>
                      <Textarea placeholder="Define objectives..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" />
                   </div>

                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority Protocol</Label>
                         <Select value={form.priority} onValueChange={v => setForm({...form, priority: v})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {TASK_PRIORITY_OPTIONS.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.label.toUpperCase()}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Active Status</Label>
                         <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {TASK_STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <h3 className="text-xs font-black uppercase tracking-[0.3em] text-accent flex items-center gap-3"><Users className="w-4 h-4" /> Personnel Mesh</h3>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission Assignees</Label>
                      <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-[2rem] border border-border/50 max-h-[280px] overflow-y-auto custom-scrollbar">
                         {staff.map(member => {
                           const uid = member.uid || member.id;
                           const isSelected = form.assignees.includes(uid);
                           const isProjectMember = activeProject?.team?.includes(uid);
                           const taskCount = workloadMesh[uid] || 0;
                           const isOverloaded = taskCount >= 3;

                           return (
                            <div 
                              key={uid} 
                              onClick={() => {
                                const current = form.assignees;
                                const updated = isSelected ? current.filter(id => id !== uid) : [...current, uid];
                                setForm({...form, assignees: updated});
                              }} 
                              className={cn(
                                "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group relative overflow-hidden", 
                                isSelected ? "bg-primary/10 border-primary shadow-sm" : "bg-background/50 border-transparent hover:border-border/50"
                              )}
                            >
                              <div className="flex items-center gap-4 min-w-0">
                                 <Avatar className="h-9 w-9 border border-border/50">
                                    <AvatarImage src={member.photoURL} />
                                    <AvatarFallback className="text-[10px] font-black bg-primary/5 text-primary">{member.name?.charAt(0)}</AvatarFallback>
                                 </Avatar>
                                 <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                       <p className="text-xs font-bold truncate leading-none">{member.name}</p>
                                       {isOverloaded && <TriangleAlert className="w-3 h-3 text-orange-500 animate-pulse" title="High Workload Warning" />}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[8px] font-black uppercase text-muted-foreground opacity-60 truncate">{member.designation}</span>
                                       {!isProjectMember && form.projectId && <Badge variant="outline" className="text-[6px] h-3 px-1 border-orange-500/20 text-orange-600">OVERRIDE</Badge>}
                                    </div>
                                 </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                 {taskCount > 0 && <span className={cn("text-[9px] font-black uppercase", isOverloaded ? "text-orange-600" : "text-muted-foreground opacity-40")}>{taskCount} ACTIVE</span>}
                                 <Checkbox checked={isSelected} />
                              </div>
                            </div>
                           );
                         })}
                      </div>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest px-2 italic">
                         Personnel not in the project team are marked as OVERRIDE nodes. High workload is flagged at 3+ active tasks.
                      </p>
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-border/10">
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Start Terminus</Label>
                         <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="h-10 text-xs rounded-xl" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Due Terminus</Label>
                         <Input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} className="h-10 text-xs rounded-xl" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Est. Hours</Label>
                         <Input type="number" placeholder="0.0" value={form.estimatedHours} onChange={e => setForm({...form, estimatedHours: e.target.value})} className="h-10 text-xs rounded-xl" />
                      </div>
                   </div>

                   <div className="space-y-4 pt-6 border-t border-border/10">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                         <Paperclip className="w-3.5 h-3.5" /> Technical Artifacts
                      </h4>
                      <div className="grid grid-cols-1 gap-2">
                        {form.attachments.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10 animate-fade-in-up">
                              <div className="flex items-center gap-3 truncate">
                                <File className="w-4 h-4 text-primary opacity-40" />
                                <span className="text-[10px] font-bold truncate">{file.fileName}</span>
                              </div>
                              <button onClick={() => setForm(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }))} className="text-destructive hover:bg-destructive/10 p-1 rounded-lg">
                                <X className="w-3.5 h-3.5" />
                              </button>
                          </div>
                        ))}
                        <div 
                          onClick={() => attachmentInputRef.current?.click()}
                          className="flex items-center justify-center p-3 rounded-xl border-2 border-dashed border-border/50 bg-secondary/5 hover:bg-secondary/10 hover:border-primary/30 transition-all cursor-pointer group"
                        >
                            {uploadProgress > 0 ? (
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            ) : (
                              <div className="flex items-center gap-2 text-[10px] font-black uppercase opacity-40 group-hover:opacity-100 transition-opacity">
                                <Plus className="w-3 h-3" /> Add Artifact
                              </div>
                            )}
                            <input type="file" ref={attachmentInputRef} className="hidden" onChange={handleAttachmentUpload} />
                        </div>
                      </div>
                   </div>
                </div>
             </div>

             <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 flex gap-6 shadow-inner items-center">
                <ShieldCheck className="w-10 h-10 text-primary shrink-0 opacity-40" />
                <div className="space-y-1">
                   <p className="text-xs font-black uppercase tracking-widest text-primary">Mission Integrity Active</p>
                   <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                      Stabilizing this task will notify all assignees and record the transition in the forensic audit ledger. Assignments to overloaded personnel are permitted but flagged for technical oversight.
                   </p>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 gap-3 shrink-0">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl px-8 h-12">Abort</Button>
             <Button 
              onClick={handleSave} 
              disabled={isProcessing !== null || !form.title || !form.projectId || uploadProgress > 0}
              className="px-16 shadow-3xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white"
             >
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {selectedTask ? 'Synchronize Registry' : 'Stabilize Task Node'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • GLOBAL MISSION REGISTRY • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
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
