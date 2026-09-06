'use client';

import React, { useState, useMemo, useRef } from 'react';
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
  ChevronRight,
  ImageIcon,
  Upload,
  X,
  Save,
  Banknote,
  Tags,
  PlusCircle,
  Trash2,
  History,
  ShieldCheck,
  Package as PackageIcon,
  Settings,
  RotateCcw,
  ShieldAlert
} from 'lucide-react';
import Image from 'next/image';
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
import { createProjectNode, updateProjectTeam, activateProjectNode, updateProjectNode } from '@/app/actions/project-management';
import { format, differenceInDays } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { where, orderBy } from 'firebase/firestore';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const FALLBACK_BUDGET_CATEGORIES = [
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
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isActivationDialogOpen, setIsActivationDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const isClient = profile?.roles?.includes('CLIENT');

  // Registry Synchronization with Client Isolation Mesh
  const projectConstraints = useMemo(() => {
    if (!user) return [where('isDeleted', '==', false)];
    const base = [where('isDeleted', '==', false)];
    if (isClient) {
      base.push(where('clientId', '==', user.uid));
      base.push(where('status', '!=', 'PLANNING'));
      base.push(orderBy('status', 'asc'));
      base.push(orderBy('createdAt', 'desc'));
    }
    return base;
  }, [isClient, user?.uid]);

  const { data: projects, loading: loadingProjects, error: projectError } = useQueryMesh<any>('projects', projectConstraints, 50, permissionsLoaded);
  const { data: clients } = useQueryMesh<any>('clients', [], 50, permissionsLoaded);
  const { data: staff } = useQueryMesh<any>('staff_members', [], 50, permissionsLoaded && !isClient);

  // Dynamic Budget Categories Handshake
  const { data: catNodes } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')], 100, permissionsLoaded);
  
  // Standard Costs for Internal Estimation
  const { data: standardCosts } = useQueryMesh<any>('managed_content', [where('category', '==', 'EXPENSE_ITEM'), where('status', '==', 'published')], 100, permissionsLoaded && !isClient);

  const BUDGET_CATEGORIES = useMemo(() => {
    if (catNodes.length > 0) return catNodes.map(n => n.title).sort();
    return FALLBACK_BUDGET_CATEGORIES;
  }, [catNodes]);

  // Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    clientId: '',
    serviceId: '',
    image: '',
    cost: '',
    budget: '',
    internalEstimatedCost: '',
    budgetWarningThreshold: '0.8',
    categoryBudgets: {} as Record<string, string>,
    startDate: '',
    targetDate: '',
    priority: 'NORMAL',
    status: 'PLANNING',
    team: [] as string[],
    internalBudgetItems: [] as any[]
  });

  const [editTeam, setEditTeam] = useState<string[]>([]);

  const performUpload = async (file: File) => {
    setUploadError(null);
    setUploadProgress(1); // Start immediately
    
    // Immediate local preview
    const localUrl = URL.createObjectURL(file);
    setForm(prev => ({ ...prev, image: localUrl }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `projects/visuals/${timestamp}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.max(progress, 1));
        },
        (error) => {
          setUploadError(error.message);
          setUploadProgress(0);
          toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setForm(prev => ({ ...prev, image: url }));
          setUploadProgress(0);
          setUploadError(null);
          toast({ title: "Visual Synchronized", description: "Project identity visual updated." });
          URL.revokeObjectURL(localUrl);
        }
      );
    } catch (err: any) {
      setUploadError(err.message);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Optimization Failed", description: err.message });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Project visual exceeds 2MB limit." });
      return;
    }

    setLastFile(file);
    performUpload(file);
  };

  const addStandardCostToBudget = (itemId: string) => {
    const item = standardCosts.find((i: any) => i.id === itemId);
    if (item) {
      const budgetItems = [...(form.internalBudgetItems || [])];
      const newItem = {
        id: item.id,
        title: item.title,
        cost: parseFloat(item.metadata?.basePrice || '0'),
        category: item.metadata?.financeCategory || 'Other'
      };
      
      const updatedItems = [...budgetItems, newItem];
      const total = updatedItems.reduce((acc, curr) => acc + curr.cost, 0);

      setForm(prev => ({
        ...prev,
        internalBudgetItems: updatedItems,
        internalEstimatedCost: total.toString()
      }));
      toast({ title: "Item Added to Budget", description: `${item.title} added to internal estimate.` });
    }
  };

  const removeBudgetItem = (idx: number) => {
    const updatedItems = form.internalBudgetItems.filter((_, i) => i !== idx);
    const total = updatedItems.reduce((acc, curr) => acc + curr.cost, 0);
    setForm(prev => ({
      ...prev,
      internalBudgetItems: updatedItems,
      internalEstimatedCost: total.toString()
    }));
  };

  const handleInitiate = async () => {
    if (!user) return;
    
    if (uploadProgress > 0) {
       toast({ variant: 'warning', title: 'Upload Active', description: 'Please wait for technical visuals to stabilize.' });
       return;
    }

    setIsProcessing(true);
    try {
      const cleanCategoryBudgets: Record<string, number> = {};
      Object.entries(form.categoryBudgets).forEach(([cat, val]) => {
        if (val) cleanCategoryBudgets[cat] = parseFloat(val);
      });

      const payload = {
        ...form,
        cost: parseFloat(form.cost) || 0,
        budget: parseFloat(form.budget) || 0,
        internalEstimatedCost: parseFloat(form.internalEstimatedCost) || 0,
        budgetWarningThreshold: parseFloat(form.budgetWarningThreshold) || 0.8,
        categoryBudgets: cleanCategoryBudgets
      };

      const result = await createProjectNode(payload);
      if (result.success) {
        toast({ title: "Project Added", description: `Project ${result.displayId} created and linked to partner successfully.` });
        setIsDialogOpen(false);
        setForm({
          title: '', description: '', clientId: '', serviceId: '', image: '', cost: '', budget: '', internalEstimatedCost: '',
          budgetWarningThreshold: '0.8', categoryBudgets: {},
          startDate: '', targetDate: '', priority: 'NORMAL', status: 'PLANNING', team: [], internalBudgetItems: []
        });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenEditDialog = (project: any) => {
    setSelectedProject(project);
    setUploadError(null);
    setLastFile(null);
    setForm({
      title: project.title || '',
      description: project.description || '',
      clientId: project.clientId || '',
      serviceId: project.serviceId || '',
      image: project.image || '',
      cost: project.cost?.toString() || '0',
      budget: project.budget?.toString() || '0',
      internalEstimatedCost: project.internalEstimatedCost?.toString() || '0',
      budgetWarningThreshold: project.budgetWarningThreshold?.toString() || '0.8',
      categoryBudgets: project.categoryBudgets || {},
      startDate: project.startDate ? format(project.startDate.toDate(), 'yyyy-MM-dd') : '',
      targetDate: project.targetDate ? format(project.targetDate.toDate(), 'yyyy-MM-dd') : '',
      priority: project.priority || 'NORMAL',
      status: project.status || 'PLANNING',
      team: project.team || [],
      internalBudgetItems: project.internalBudgetItems || []
    });
    setIsEditProjectDialogOpen(true);
  };

  const handleUpdateProject = async () => {
    if (!user || !selectedProject) return;
    
    if (uploadProgress > 0) {
      toast({ variant: 'warning', title: 'Upload Active', description: 'Please wait for technical visuals to stabilize.' });
      return;
    }

    setIsProcessing(true);
    try {
      const cleanCategoryBudgets: Record<string, number> = {};
      Object.entries(form.categoryBudgets).forEach(([cat, val]) => {
        if (val) cleanCategoryBudgets[cat] = parseFloat(val);
      });

      const result = await updateProjectNode(selectedProject.id, {
        ...form,
        categoryBudgets: cleanCategoryBudgets
      });

      if (result.success) {
        toast({ title: "Project Synchronized", description: "Registry node parameters and partner link updated." });
        setIsEditProjectDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Update Failed", description: result.error });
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
        toast({ title: "Team Updated", description: "Project team members updated." });
        setIsTeamDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleActivate = async () => {
    if (!user || !selectedProject) return;
    setIsProcessing(true);
    try {
      const result = await activateProjectNode(selectedProject.id);
      if (result.success) {
        toast({ title: "Project Activated" });
        setIsActivationDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p: any) => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  const getChecklist = (project: any) => {
    if (!project) return [];
    const clientNode = clients.find((c: any) => c.id === project.clientId);
    return [
      { id: 'client_active', label: 'Partner Identity Link', status: !!clientNode, detail: clientNode?.company || 'Unlinked' },
      { id: 'payment', label: 'Finances Confirmed', status: project.cost > 0, detail: project.cost > 0 ? 'Project Cost Set' : 'Missing cost details' },
      { id: 'team', label: 'Team Assigned', status: project.team?.length > 0, detail: `${project.team?.length || 0} Members` },
      { id: 'timeline', label: 'Target Date Set', status: !!project.targetDate, detail: project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'Missing' },
    ];
  };

  const activationChecklist = getChecklist(selectedProject);
  const isReadyForActivation = activationChecklist.every(c => c.status);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Projects
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            {isClient ? 'Track your active projects and progress.' : 'Manage your current projects and production pipelines.'}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search projects..." className="pl-12 rounded-2xl h-12" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {!isClient && hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl">
              <Plus className="w-5 h-5" /> Add Project
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Projects', value: projects.length.toString(), icon: Layers, color: 'text-primary' },
          { label: 'In Progress', value: projects.filter((p: any) => p.status === 'ACTIVE').length.toString(), icon: Zap, color: 'text-accent' },
          { label: 'Completed', value: projects.filter((p: any) => p.status === 'COMPLETED').length.toString(), icon: CheckCircle2, color: 'text-green-500' },
          { label: 'Delayed', value: projects.filter((p: any) => {
            const days = p.targetDate ? differenceInDays(p.targetDate.toDate(), new Date()) : 100;
            return days < 0 && p.status !== 'COMPLETED';
          }).length.toString(), icon: AlertCircle, color: 'text-destructive' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none glass-card p-6">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-xl bg-secondary/10 border border-border/50", stat.color)}>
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
        <div className="flex flex-col items-center justify-center p-24 gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Loading Projects...</p>
        </div>
      ) : projectError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-3xl">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-sm font-black uppercase tracking-widest text-destructive">Connection Error</p>
          <p className="text-xs font-medium text-muted-foreground mt-2">Unable to load project data from the database.</p>
          <Button variant="outline" className="mt-6 rounded-xl" onClick={() => window.location.reload()}>Retry Connection</Button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState icon={Briefcase} title="No Projects Found" description={isClient ? "No active projects were found for your account." : "No projects have been added yet."} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project: any) => (
            <Card key={project.id} className="border-none glass-card hover:scale-[1.01] transition-all duration-500 group relative overflow-hidden">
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
                    {project.clientName || clients.find((c: any) => c.id === project.clientId)?.company || 'Resolving Partner...'}
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Users className="w-4 h-4 text-accent" />
                    {project.team?.length || 0} Team Members
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    {project.targetDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : 'No Target Date'}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[11px] font-black uppercase tracking-widest text-primary">Progress</p>
                    <p className="text-xl font-black tracking-tighter">{project.progress}%</p>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="mt-10 pt-8 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {project.team?.slice(0, 3).map((uid: string) => (
                        <Avatar key={uid} className="h-10 w-10 border-2 border-background">
                           <AvatarFallback className="text-[10px] font-bold">{staff.find((s: any) => s.uid === uid)?.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    {!isClient && (
                      <div className="flex gap-1">
                        <button onClick={() => { setSelectedProject(project); setEditTeam(project.team || []); setIsTeamDialogOpen(true); }} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                          <UserPlus className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenEditDialog(project)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                    {!isClient && project.status === 'PLANNING' && (
                      <Button onClick={() => { setSelectedProject(project); setIsActivationDialogOpen(true); }} variant="outline" className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest h-10 px-4">
                        <Zap className="w-3.5 h-3.5" /> Start Project
                      </Button>
                    )}
                    <Link href={`/dashboard/projects/${project.id}`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">
                      View Details <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* New Project Dialog */}
      {!isClient && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight">New Project</DialogTitle>
              <DialogDescription className="text-lg font-medium">Add a new project to the system to begin tracking.</DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Briefcase className="w-4 h-4" /> Project Information</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Project Title</Label>
                      <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                    </div>

                    <div className="space-y-4">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Identity Visual</Label>
                       <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                          <div className="relative w-20 h-20 bg-background rounded-2xl flex items-center justify-center overflow-hidden border border-border/50 group/img shadow-inner">
                             {form.image ? (
                               <Image src={form.image} alt="" fill className="object-cover" />
                             ) : (
                               <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                             )}
                             {uploadProgress > 0 && (
                                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                   <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                   <span className="text-[10px] font-black text-primary">{Math.round(uploadProgress)}%</span>
                                </div>
                             )}
                             {uploadError && (
                                <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                                   <ShieldAlert className="w-6 h-6 text-destructive" />
                                </div>
                             )}
                          </div>
                          <div className="space-y-2">
                             {uploadError ? (
                               <Button variant="outline" size="sm" onClick={() => lastFile && performUpload(lastFile)} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest gap-2">
                                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                               </Button>
                             ) : (
                               <Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest">
                                  <Upload className="w-3.5 h-3.5 mr-2" /> Upload Visual
                               </Button>
                             )}
                          </div>
                          <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                       </div>
                       {uploadError && <p className="text-[9px] font-bold text-destructive uppercase tracking-widest text-center">{uploadError}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Partner / Client Entity</Label>
                      <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Partner" /></SelectTrigger>
                         <SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Description</Label>
                      <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-[1.5rem]" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Start Date</Label>
                           <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target End Date</Label>
                           <Input type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><DollarSign className="w-4 h-4" /> Budget & Costs</h3>
                     
                     <div className="grid grid-cols-2 gap-6 p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Fee (Client Price)</Label>
                           <Input type="number" placeholder="0.00" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} className="h-12 rounded-xl bg-background" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Total Production Budget</Label>
                           <Input type="number" placeholder="0.00" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} className="h-12 rounded-xl bg-background font-black" />
                        </div>
                     </div>

                     {/* Internal Budget Architect Mesh */}
                     <div className="space-y-6 pt-4 border-t border-border/10">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1 flex items-center gap-2">
                              <PlusCircle className="w-3 h-3" /> Budget Architect (Internal Costs)
                           </Label>
                           <Select onValueChange={addStandardCostToBudget}>
                              <SelectTrigger className="rounded-2xl h-11 border-accent/20 bg-accent/5">
                                 <SelectValue placeholder="Add Item from Standard Cost Registry" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {standardCosts.map((item: any) => (
                                   <SelectItem key={item.id} value={item.id}>{item.title} (${item.metadata?.basePrice})</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        </div>

                        {form.internalBudgetItems.length > 0 && (
                          <div className="space-y-3 p-4 bg-secondary/5 rounded-2xl border border-border/30">
                            {form.internalBudgetItems.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-background rounded-xl border border-border/50 animate-fade-in-up">
                                <div>
                                  <p className="text-[10px] font-black leading-none">{item.title}</p>
                                  <p className="text-[8px] font-black uppercase text-accent tracking-widest mt-1">{item.category}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="text-xs font-black text-accent">${item.cost.toLocaleString()}</span>
                                  <button onClick={() => removeBudgetItem(idx)} className="p-1 hover:text-destructive transition-colors"><Trash2 className="w-3 h-3" /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Calculated Internal Cost (Summation)</Label>
                           <div className="relative">
                              <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
                              <Input 
                                type="number" 
                                readOnly
                                value={form.internalEstimatedCost} 
                                className="h-12 pl-12 rounded-xl border-accent/20 bg-accent/5 font-black text-accent cursor-not-allowed" 
                              />
                           </div>
                           <p className="text-[8px] font-bold text-muted-foreground uppercase leading-tight ml-1 italic">
                              This value represents the estimated mission production spend (Isolated from Client).
                           </p>
                        </div>
                     </div>

                     <div className="space-y-6 pt-4 border-t border-border/10">
                        <div className="flex justify-between items-center px-1">
                           <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Allocation Distribution</h4>
                           <div className="flex items-center gap-3">
                              <Label className="text-[9px] font-black uppercase opacity-60">Alert Node</Label>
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
                  </div>
               </div>
            </div>
            <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleInitiate} disabled={isProcessing || !form.title || !form.clientId || uploadProgress > 0} className="px-12 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Layers className="w-4 h-4 mr-2" />}
                Add Project
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Project Dialog */}
      {!isClient && (
        <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
          <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight">Modify Project Registry</DialogTitle>
              <DialogDescription className="text-lg font-medium">Calibrate operational and financial parameters for {selectedProject?.displayId}.</DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><Settings className="w-4 h-4" /> Operational Mesh</h3>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Project Title</Label>
                      <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                    </div>

                    <div className="space-y-4">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Identity Visual</Label>
                       <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                          <div className="relative w-20 h-20 bg-background rounded-2xl flex items-center justify-center overflow-hidden border border-border/50 group/img shadow-inner">
                             {form.image ? (
                               <Image src={form.image} alt="" fill className="object-cover" />
                             ) : (
                               <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                             )}
                             {uploadProgress > 0 && (
                                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                   <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                   <span className="text-[10px] font-black text-primary">{Math.round(uploadProgress)}%</span>
                                </div>
                             )}
                             {uploadError && (
                                <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                                   <ShieldAlert className="w-6 h-6 text-destructive" />
                                </div>
                             )}
                          </div>
                          <div className="space-y-2">
                             {uploadError ? (
                               <Button variant="outline" size="sm" onClick={() => lastFile && performUpload(lastFile)} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest gap-2">
                                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                               </Button>
                             ) : (
                               <Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest">
                                  <Upload className="w-3.5 h-3.5 mr-2" /> Replace Visual
                               </Button>
                             )}
                          </div>
                          <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                       </div>
                       {uploadError && <p className="text-[9px] font-bold text-destructive uppercase tracking-widest text-center">{uploadError}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Partner / Client Entity</Label>
                      <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Partner" /></SelectTrigger>
                         <SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Description</Label>
                      <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-[1.5rem]" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Start Date</Label>
                           <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target End Date</Label>
                           <Input type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} className="h-11 rounded-xl" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-8">
                     <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2"><DollarSign className="w-4 h-4" /> Capital Parameters</h3>
                     
                     <div className="grid grid-cols-2 gap-6 p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Fee (Client Price)</Label>
                           <Input type="number" placeholder="0.00" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} className="h-12 rounded-xl bg-background" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Stabilization Budget</Label>
                           <Input type="number" placeholder="0.00" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} className="h-12 rounded-xl bg-background font-black" />
                        </div>
                     </div>

                     {/* Internal Budget Architect Mesh (Edit Mode) */}
                     <div className="space-y-6 pt-4 border-t border-border/10">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1 flex items-center gap-2">
                              <PlusCircle className="w-3 h-3" /> Budget Architect
                           </Label>
                           <Select onValueChange={addStandardCostToBudget}>
                              <SelectTrigger className="rounded-2xl h-11 border-accent/20 bg-accent/5">
                                 <SelectValue placeholder="Add Item from Registry" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {standardCosts.map((item: any) => (
                                   <SelectItem key={item.id} value={item.id}>{item.title} (${item.metadata?.basePrice})</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        </div>

                        {form.internalBudgetItems.length > 0 && (
                          <div className="space-y-3 p-4 bg-secondary/5 rounded-2xl border border-border/30">
                            {form.internalBudgetItems.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-background rounded-xl border border-border/50 animate-fade-in-up">
                                <div>
                                  <p className="text-[10px] font-black leading-none">{item.title}</p>
                                  <p className="text-[8px] font-black uppercase text-accent tracking-widest mt-1">{item.category}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="text-xs font-black text-accent">${item.cost.toLocaleString()}</span>
                                  <button onClick={() => removeBudgetItem(idx)} className="p-1 hover:text-destructive transition-colors"><Trash2 className="w-3 h-3" /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Internal Estimated Cost</Label>
                           <div className="relative">
                              <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
                              <Input 
                                type="number" 
                                readOnly
                                value={form.internalEstimatedCost} 
                                className="h-12 pl-12 rounded-xl border-accent/20 bg-accent/5 font-black text-accent" 
                              />
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6 pt-4 border-t border-border/10">
                        <div className="flex justify-between items-center px-1">
                           <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Category Budget Overrides</h4>
                           <div className="flex items-center gap-3">
                              <Label className="text-[9px] font-black uppercase opacity-60">Alert Node</Label>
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
                  </div>
               </div>
            </div>
            <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsEditProjectDialogOpen(false)}>Abort</Button>
              <Button onClick={handleUpdateProject} disabled={isProcessing || !form.title || !form.clientId || uploadProgress > 0} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Registry Node
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Activation Checklist */}
      {!isClient && (
        <Dialog open={isActivationDialogOpen} onOpenChange={setIsActivationDialogOpen}>
          <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-3xl font-black tracking-tight text-center">Ready to Start?</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Please verify the following details before activating the project.</DialogDescription>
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
              <Button variant="ghost" onClick={() => setIsActivationDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleActivate} disabled={isProcessing || !isReadyForActivation} className="px-12 shadow-2xl bg-primary">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                Activate Project
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Team Assignment Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Assign Team Members</DialogTitle>
            <DialogDescription className="text-lg font-medium text-center">Select staff members for this project.</DialogDescription>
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
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
