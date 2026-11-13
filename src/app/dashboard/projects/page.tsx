'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  TriangleAlert, 
  ChevronRight, 
  ImageIcon, 
  Upload, 
  X, 
  Save, 
  Banknote, 
  PlusCircle, 
  Trash2, 
  ShieldCheck, 
  Package as PackageIcon, 
  RotateCcw,
  RefreshCcw,
  Rocket,
  ArrowLeft,
  Terminal,
  ExternalLink,
  Copy,
  Smartphone,
  Monitor,
  MonitorCheck,
  Globe,
  FileSearch,
  CheckSquare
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
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createProjectNode, updateProjectTeam, activateProjectNode, updateProjectNode } from '@/app/actions/project-management';
import { format, differenceInDays, startOfDay } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { where, orderBy } from 'firebase/firestore';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { Switch } from '@/components/ui/switch';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

export default function ProjectDesk() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isActivationDialogOpen, setIsActivationDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  
  // --- MEDIA RELIABILITY MESH ---
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mobileImageInputRef = useRef<HTMLInputElement>(null);

  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // SECURE: Enforce identity constraints and wait for permission load
  const projectConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    
    const base = [
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    ];

    if (!isStaffMember) {
      base.push(where('clientId', '==', user.uid));
    }
    return base;
  }, [isStaffMember, user?.uid, permissionsLoaded]);

  const { data: projects, loading: loadingProjects, error: projectError } = useQueryMesh<any>('projects', projectConstraints, 50, permissionsLoaded);
  const { data: clients } = useQueryMesh<any>('clients', [], 50, permissionsLoaded && isStaffMember);
  const { data: staff } = useQueryMesh<any>('staff_members', [], 50, permissionsLoaded && isStaffMember);

  const { data: catNodes } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')], 100, permissionsLoaded);
  const { data: standardCosts } = useQueryMesh<any>('managed_content', [where('category', '==', 'EXPENSE_ITEM'), where('status', '==', 'published')], 100, permissionsLoaded && isStaffMember);

  const [form, setForm] = useState({
    title: '',
    description: '',
    clientId: '',
    serviceId: '',
    image: '',
    mobileImage: '',
    liveApplicationUrl: '',
    caseStudyUrl: '',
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

  // --- DIAGNOSTIC UTILITIES ---
  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
  };

  const copyErrorToClipboard = (error: any) => {
    if (!error) return;
    const payload = JSON.stringify({
      code: error.code || 'UNKNOWN',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    }, null, 2);
    
    navigator.clipboard.writeText(payload);
    toast({ title: "Diagnostics Copied" });
  };

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    
    const indexUrl = extractIndexUrl(error);
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => copyErrorToClipboard(error)}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const performUpload = async (file: File, type: 'DESKTOP' | 'MOBILE') => {
    if (!storage) return;
    setUploadError(null);
    setUploadProgress(1);
    
    const previewUrl = URL.createObjectURL(file);
    if (type === 'DESKTOP') setLocalPreview(previewUrl);
    else setMobilePreview(previewUrl);

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `projects/visuals/${timestamp}_${type.toLowerCase()}_${baseName}.webp`;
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
          if (type === 'DESKTOP') {
            setForm(prev => ({ ...prev, image: url }));
          } else {
            setForm(prev => ({ ...prev, mobileImage: url }));
          }
          setUploadProgress(0);
          setUploadError(null);
          toast({ title: "Visual Node Synchronized" });
        }
      );
    } catch (err: any) {
      setUploadError(err.message);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Processing Error", description: err.message });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'DESKTOP' | 'MOBILE') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "File too large", description: "Visual node must be under 2MB." });
      return;
    }
    performUpload(file, type);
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
      toast({ title: "Item Added", description: `${item.title} added to internal estimate.` });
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
       toast({ variant: 'warning', title: 'Upload Active' });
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
        toast({ title: "Mission Initialized", description: `Project ${result.displayId} synchronized.` });
        setIsDialogOpen(false);
        setForm({
          title: '', description: '', clientId: '', serviceId: '', image: '', mobileImage: '', liveApplicationUrl: '', caseStudyUrl: '', cost: '', budget: '', internalEstimatedCost: '',
          budgetWarningThreshold: '0.8', categoryBudgets: {},
          startDate: '', targetDate: '', priority: 'NORMAL', status: 'PLANNING', team: [], internalBudgetItems: []
        });
        setLocalPreview(null);
        setMobilePreview(null);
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
    setLocalPreview(null);
    setMobilePreview(null);
    setForm({
      title: project.title || '',
      description: project.description || '',
      clientId: project.clientId || '',
      serviceId: project.serviceId || '',
      image: project.image || '',
      mobileImage: project.mobileImage || '',
      liveApplicationUrl: project.liveApplicationUrl || '',
      caseStudyUrl: project.caseStudyUrl || '',
      cost: project.cost?.toString() || '0',
      budget: project.budget?.toString() || '0',
      internalEstimatedCost: project.internalEstimatedCost?.toString() || '0',
      budgetWarningThreshold: project.budgetWarningThreshold?.toString() || '0.8',
      categoryBudgets: project.categoryBudgets || {},
      startDate: project.startDate ? (project.startDate.toDate ? format(project.startDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.startDate), 'yyyy-MM-dd')) : '',
      targetDate: project.targetDate ? (project.targetDate.toDate ? format(project.targetDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.targetDate), 'yyyy-MM-dd')) : '',
      priority: project.priority || 'NORMAL',
      status: project.status || 'PLANNING',
      team: project.team || [],
      internalBudgetItems: project.internalBudgetItems || []
    });
    setIsEditProjectDialogOpen(true);
  };

  const handleUpdateProject = async () => {
    if (!user || !selectedProject) return;
    if (uploadProgress > 0) return;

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
        toast({ title: "Registry Updated" });
        setIsEditProjectDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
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
        toast({ title: "Team Mesh Updated" });
        setIsTeamDialogOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p: any) => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    ).filter(p => {
       const target = p.targetDate?.toDate ? p.targetDate.toDate() : (p.targetDate ? new Date(p.targetDate) : null);
       return true; // Keep list logic stable
    });
  }, [projects, searchQuery]);

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Project Desk
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            {!isStaffMember ? 'Track your active projects and progress.' : 'Manage your current missions and technical delivery nodes.'}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search projects..." className="pl-12 rounded-2xl h-12 bg-background/50" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {isStaffMember && hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <Button onClick={() => openNodeDialog()} className="gap-2 h-12 rounded-2xl shadow-2xl px-8 font-black uppercase text-xs">
              <Plus className="w-5 h-5" /> New Mission
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Missions', value: projects.length.toString(), icon: Layers, color: 'text-primary' },
          { label: 'Active Cycle', value: projects.filter((p: any) => p.status === 'ACTIVE').length.toString(), icon: Zap, color: 'text-accent' },
          { label: 'Stabilized', value: projects.filter((p: any) => p.status === 'COMPLETED').length.toString(), icon: CheckCircle2, color: 'text-green-500' },
          { label: 'Terminal Risks', value: projects.filter((p: any) => {
            const target = p.targetDate?.toDate ? p.targetDate.toDate() : (p.targetDate ? new Date(p.targetDate) : null);
            const days = target ? differenceInDays(target, new Date()) : 100;
            return days < 0 && !['COMPLETED', 'PUBLISHED'].includes(p.status);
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
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Syncing Mission Mesh...</p>
        </div>
      ) : projectError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-3xl shadow-2xl space-y-6">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
          <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Sync Failure</p>
          {renderDiagnosticPanel(projectError)}
          <Button variant="outline" className="rounded-xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
             <RefreshCcw className="w-4 h-4 mr-2" /> Retry Handshake
          </Button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState icon={Briefcase} title="Registry Quiescent" description={!isStaffMember ? "No active project nodes resolved." : "The project desk is currently empty."} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project: any) => (
            <Card key={project.id} className="border-none glass-card hover:scale-[1.01] transition-all duration-500 group relative overflow-hidden">
              <CardHeader className="p-10 pb-4">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{project.displayId}</p>
                    <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors uppercase">{project.title}</CardTitle>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={project.status === 'PLANNING' ? 'secondary' : 'default'}>{project.status}</Badge>
                    <ProjectHealthIndicator project={project} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 mt-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary" />
                    {project.clientName || clients.find((c: any) => c.id === project.clientId)?.company || 'Resolving...'}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Users className="w-4 h-4 text-accent" />
                    {project.team?.length || 0} Personnel
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    {project.targetDate ? (project.targetDate.toDate ? format(project.targetDate.toDate(), 'MMM dd, yyyy') : format(new Date(project.targetDate), 'MMM dd, yyyy')) : 'NO TARGET'}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[11px] font-black uppercase tracking-widest text-primary">Mission Progress</p>
                    <p className="text-xl font-black tracking-tighter">{project.progress}%</p>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="mt-10 pt-8 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {project.team?.slice(0, 3).map((uid: string) => {
                         const member = staff.find((s: any) => (s.uid || s.id) === uid);
                         return (
                          <Avatar key={uid} className="h-10 w-10 border-2 border-background">
                            <AvatarImage src={member?.photoURL} />
                             <AvatarFallback className="text-[10px] font-bold bg-secondary/30">{member?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                         );
                      })}
                    </div>
                    {isStaffMember && (
                      <div className="flex gap-1">
                        <button onClick={() => { setSelectedProject(project); setEditTeam(project.team || []); setIsTeamDialogOpen(true); }} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                          <UserPlus className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleOpenEditDialog(project)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                          <Edit3 className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <Link href={`/dashboard/projects/${project.id}`} className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all">
                    Mission Hub <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Initialize Mission</DialogTitle>
            <DialogDescription className="text-lg font-medium text-muted-foreground">Stabilize a new project node in the production mesh.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Briefcase className="w-4 h-4" /> Identity & Protocol</h3>
                  
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</Label>
                    <Input value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 text-lg font-bold rounded-xl" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Entity (Client)</Label>
                    <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                       <SelectTrigger className="rounded-xl h-12"><SelectValue placeholder="Select Identity" /></SelectTrigger>
                       <SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Status (Protocol)</Label>
                    <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                       <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          <SelectItem value="PLANNING">PLANNING</SelectItem>
                          <SelectItem value="APPROVED">APPROVED</SelectItem>
                          <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                          <SelectItem value="DEVELOPMENT">DEVELOPMENT</SelectItem>
                       </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Assigned Staff (Team Mesh)</Label>
                    <div className="grid grid-cols-2 gap-3 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {staff.map(member => (
                         <div 
                          key={member.id} 
                          onClick={() => setForm(f => ({ ...f, team: f.team.includes(member.id) ? f.team.filter(t => t !== member.id) : [...f.team, member.id] }))}
                          className={cn("flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer", form.team.includes(member.id) ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background")}
                         >
                            <Checkbox checked={form.team.includes(member.id)} />
                            <span className="text-[9px] font-black uppercase truncate">{member.name}</span>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><MonitorCheck className="w-4 h-4" /> Visual Portals</h3>
                  
                  {/* Desktop Port */}
                  <div className="space-y-3">
                     <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Desktop Visual Node</Label>
                     <div className="flex items-center gap-6 p-5 bg-secondary/5 rounded-[2rem] border border-border/50">
                        <div className="relative w-16 h-16 bg-background rounded-2xl border border-border/50 overflow-hidden shadow-inner flex items-center justify-center">
                           {(localPreview || form.image) ? <Image src={localPreview || form.image} alt="" fill className="object-cover" unoptimized /> : <Monitor className="w-6 h-6 opacity-20" />}
                           {uploadProgress > 0 && uploadState === 'desktop' && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin" /></div>}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                           <Upload className="w-3.5 h-3.5" /> Desktop Port
                        </Button>
                        <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'DESKTOP')} />
                     </div>
                  </div>

                  {/* Mobile Port */}
                  <div className="space-y-3">
                     <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Mobile Visual Node</Label>
                     <div className="flex items-center gap-6 p-5 bg-secondary/5 rounded-[2rem] border border-border/50">
                        <div className="relative w-16 h-16 bg-background rounded-2xl border border-border/50 overflow-hidden shadow-inner flex items-center justify-center">
                           {(mobilePreview || form.mobileImage) ? <Image src={mobilePreview || form.mobileImage} alt="" fill className="object-cover" unoptimized /> : <Smartphone className="w-6 h-6 opacity-20" />}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => mobileImageInputRef.current?.click()} className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                           <Upload className="w-3.5 h-3.5" /> Mobile Port
                        </Button>
                        <input type="file" ref={mobileImageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'MOBILE')} />
                     </div>
                  </div>

                  <div className="space-y-6 pt-4 border-t border-border/20">
                     <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Globe className="w-4 h-4" /> Endpoints (Post-Propagation)</h3>
                     <div className="space-y-4">
                        <div className="space-y-1.5">
                           <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Live Application URL</Label>
                           <div className="relative group">
                              <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input placeholder="https://..." value={form.liveApplicationUrl} onChange={e => setForm({...form, liveApplicationUrl: e.target.value})} className="pl-10 h-11" />
                           </div>
                        </div>
                        <div className="space-y-1.5">
                           <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Case Study URL</Label>
                           <div className="relative group">
                              <FileSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                              <Input placeholder="https://apnwebworks.ca/blog/..." value={form.caseStudyUrl} onChange={e => setForm({...form, caseStudyUrl: e.target.value})} className="pl-10 h-11" />
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
             </div>

             <div className="space-y-6 pt-10 border-t border-border/20">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><DollarSign className="w-4 h-4" /> Capital Control</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Selling Price</Label>
                      <Input type="number" placeholder="0.00" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} className="h-12 text-lg font-bold rounded-xl bg-primary/5 border-primary/20" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Base Budget</Label>
                      <Input type="number" placeholder="0.00" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} className="h-12 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Internal Estimate</Label>
                      <Input type="number" readOnly value={form.internalEstimatedCost} className="h-12 rounded-xl bg-secondary/10 cursor-not-allowed font-bold" />
                   </div>
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl px-8">Abort</Button>
            <Button onClick={handleInitiate} disabled={isProcessing !== null || !form.title || !form.clientId || uploadProgress > 0} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
              {isProcessing === 'save_node' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
              Stabilize Mission Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Modify Mission</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                   <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label>
                    <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 rounded-xl font-bold" />
                   </div>
                   <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label>
                    <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Start Date</Label>
                         <Input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Target Date</Label>
                         <Input type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} />
                      </div>
                   </div>
                </div>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Metadata</Label>
                      <div className="space-y-4 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                         <div className="space-y-2">
                            <Label className="text-[9px] font-black uppercase opacity-40 ml-1">Application URL</Label>
                            <Input value={form.liveApplicationUrl} onChange={e => setForm({...form, liveApplicationUrl: e.target.value})} />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[9px] font-black uppercase opacity-40 ml-1">Case Study</Label>
                            <Input value={form.caseStudyUrl} onChange={e => setForm({...form, caseStudyUrl: e.target.value})} />
                         </div>
                      </div>
                   </div>
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Status Protocol</Label>
                      <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="PLANNING">PLANNING</SelectItem>
                            <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                            <SelectItem value="DEVELOPMENT">DEVELOPMENT</SelectItem>
                            <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsEditProjectDialogOpen(false)} className="rounded-xl">Cancel</Button>
             <Button onClick={handleUpdateProject} disabled={isProcessing === true} className="px-16 shadow-2xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Team Selection Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <UserPlus className="w-8 h-8 text-primary" />
             </div>
            <DialogTitle className="text-3xl font-black uppercase tracking-tight">Personnel Mesh</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-2 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
            {staff.map((member: any) => (
              <div 
                key={member.id} 
                onClick={() => setEditTeam(prev => prev.includes(member.id) ? prev.filter(id => id !== member.id) : [...prev, member.id])}
                className={cn(
                  "flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer group",
                  editTeam.includes(member.id) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-primary/20"
                )}
              >
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarFallback className="font-black bg-secondary/30">{member.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold group-hover:text-primary transition-colors">{member.name}</p>
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{member.designation}</p>
                  </div>
                </div>
                <Checkbox checked={editTeam.includes(member.id)} />
              </div>
            ))}
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsTeamDialogOpen(false)} className="w-full rounded-xl">Cancel</Button>
            <Button onClick={handleUpdateTeam} disabled={isProcessing === true} className="w-full shadow-2xl bg-primary text-white h-12 rounded-xl font-black uppercase text-[10px]">Update Team Mesh</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
