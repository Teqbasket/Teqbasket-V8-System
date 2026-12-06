
'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Briefcase as LucideBriefcase, 
  Layers as LucideLayers, 
  Plus as LucidePlus, 
  Search as LucideSearch, 
  CheckCircle2 as LucideCheckCircle2, 
  Clock as LucideClock, 
  AlertCircle as LucideAlertCircle, 
  Calendar as LucideCalendar, 
  Users as LucideUsers, 
  Loader2 as LucideLoader2, 
  DollarSign as LucideDollarSign, 
  UserPlus as LucideUserPlus, 
  Edit3 as LucideEdit3, 
  Zap as LucideZap, 
  ArrowUpRight as LucideArrowUpRight, 
  TriangleAlert as LucideTriangleAlert, 
  ChevronRight as LucideChevronRight, 
  ImageIcon as LucideImageIcon, 
  Upload as LucideUpload, 
  X as LucideX, 
  Save as LucideSave, 
  Banknote as LucideBanknote, 
  PlusCircle as LucidePlusCircle, 
  Trash2 as LucideTrash2, 
  ShieldCheck as LucideShieldCheck, 
  Package as LucidePackage, 
  RotateCcw as LucideRotateCcw,
  RefreshCcw as LucideRefreshCcw,
  Rocket as LucideRocket,
  ArrowLeft as LucideArrowLeft,
  Terminal as LucideTerminal,
  ExternalLink as LucideExternalLink,
  Copy as LucideCopy,
  Smartphone as LucideSmartphone,
  Monitor as LucideMonitor,
  MonitorCheck as LucideMonitorCheck,
  Globe as LucideGlobe,
  FileSearch as LucideFileSearch,
  CheckSquare as LucideCheckSquare,
  Calculator as LucideCalculator,
  Code as LucideCode,
  Binary as LucideBinary,
  LayoutGrid as LucideLayoutGrid,
  Cloud as LucideCloud,
  ShoppingCart as LucideShoppingCart,
  Palette as LucidePalette,
  Megaphone as LucideMegaphone,
  Cpu as LucideCpu,
  MessageSquare as LucideMessageSquare,
  FileText as LucideFileText,
  Target as LucideTarget,
  BarChart3 as LucideBarChart3,
  File as LucideFile,
  Download as LucideDownload,
  Check as LucideCheck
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { format, isBefore, startOfToday } from 'date-fns';
import { EmptyState } from '@/components/shared/empty-state';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createProjectNode, updateProjectNode } from '@/app/actions/project-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { where, orderBy } from 'firebase/firestore';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { Switch } from '@/components/ui/switch';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';

const MAX_IMAGE_SIZE = 20 * 1024 * 1024;

const ICON_MAP: Record<string, any> = {
  Globe: LucideGlobe, 
  Smartphone: LucideSmartphone, 
  BarChart3: LucideBarChart3, 
  Monitor: LucideMonitor, 
  LayoutGrid: LucideLayoutGrid, 
  Cloud: LucideCloud, 
  ShoppingCart: LucideShoppingCart, 
  Palette: LucidePalette, 
  Search: LucideSearch, 
  RefreshCcw: LucideRefreshCcw, 
  ShieldCheck: LucideShieldCheck, 
  Megaphone: LucideMegaphone, 
  Cpu: LucideCpu, 
  Layers: LucideLayers, 
  MessageSquare: LucideMessageSquare, 
  FileText: LucideFileText, 
  Zap: LucideZap, 
  Target: LucideTarget, 
  Code: LucideCode, 
  Binary: LucideBinary, 
  Briefcase: LucideBriefcase
};

const PROJECT_STATUSES = [
  'PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS', 'ACTIVE', 
  'DEVELOPMENT', 'TESTING', 'CLIENT_REVIEW', 'COMPLETED', 'PUBLISHED',
  'ARCHIVED', 'ON_HOLD', 'CANCELLED'
];

export default function ProjectDesk() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<'desktop' | 'mobile' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const mobileImageInputRef = useRef<HTMLInputElement>(null);

  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const resolveDate = (val: any) => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    return new Date(val);
  };

  const projectConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (!isStaffMember) {
      if (!user.email) return [where('isDeleted', '==', true)];
      base.push(where('clientEmail', '==', user.email));
    }
    return base;
  }, [isStaffMember, user?.email, user?.uid, profile, permissionsLoaded]);

  const { data: projects, loading: loadingProjects, error: projectError } = useQueryMesh<any>('projects', projectConstraints, 100, permissionsLoaded && !!profile);
  const { data: clients } = useQueryMesh<any>('clients', [where('isDeleted', '==', false)], 100, permissionsLoaded && isStaffMember);
  const { data: staff } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100, permissionsLoaded && isStaffMember);
  const { data: services } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE'), where('status', '==', 'published')], 100, permissionsLoaded);
  
  const { data: techStack } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'TECHNOLOGY'),
    where('status', '==', 'published'),
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc')
  ], 100, permissionsLoaded);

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
    internalEstimatedCost: 0,
    categoryBudgets: {} as Record<string, string>,
    startDate: '',
    targetDate: '',
    priority: 'NORMAL',
    status: 'PLANNING',
    team: [] as string[],
    technologies: [] as string[],
    internalBudgetItems: [] as { id: string; label: string; amount: string }[]
  });

  useEffect(() => {
    const total = form.internalBudgetItems.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);
    setForm(prev => ({ ...prev, internalEstimatedCost: total }));
  }, [form.internalBudgetItems]);

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm((prev: any) => ({ ...prev, title, slug: prev.slug === '' ? slug : prev.slug }));
  };

  const handleAddBudgetItem = () => {
    setForm(prev => ({
      ...prev,
      internalBudgetItems: [...prev.internalBudgetItems, { id: Math.random().toString(36).slice(2), label: '', amount: '0' }]
    }));
  };

  const updateBudgetItem = (id: string, field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      internalBudgetItems: prev.internalBudgetItems.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const removeBudgetItem = (id: string) => {
    setForm(prev => ({
      ...prev,
      internalBudgetItems: prev.internalBudgetItems.filter(item => item.id !== id)
    }));
  };

  const performUpload = async (file: File, type: 'DESKTOP' | 'MOBILE') => {
    if (!user) return;
    setUploadError(null);
    setUploadProgress(1);
    const previewUrl = URL.createObjectURL(file);
    if (type === 'DESKTOP') setLocalPreview(previewUrl);
    else setMobilePreview(previewUrl);

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const formData = new FormData();
      formData.append('file', new File([optimizedBlob], file.name, { type: 'image/webp' }));
      
      setUploadProgress(50);
      const result = await propagateMediaToRemote(formData);
      
      if (result.success && result.url) {
        setForm(prev => ({ ...prev, [type === 'DESKTOP' ? 'image' : 'mobileImage']: result.url }));
        setUploadProgress(0);
        setUploadState(null);
        toast({ title: 'Visual Stabilized', description: `Handshake complete for ${type} node.` });
      } else {
        throw new Error(result.error || 'Remote propagation rejected.');
      }
    } catch (err: any) {
      setUploadError(err.message);
      setUploadProgress(0);
      setUploadState(null);
      if (type === 'DESKTOP') setLocalPreview(null);
      else setMobilePreview(null);
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    } finally {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'DESKTOP' | 'MOBILE') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ variant: "destructive", title: "Scale Violation", description: "Project visual must be under 20MB." });
      return;
    }
    setUploadState(type.toLowerCase() as any);
    performUpload(file, type);
  };

  const openNodeDialog = () => {
    setSelectedProject(null);
    setForm({
      title: '', description: '', clientId: '', serviceId: '', image: '', mobileImage: '', liveApplicationUrl: '', caseStudyUrl: '', cost: '', budget: '', internalEstimatedCost: 0,
      categoryBudgets: {}, startDate: '', targetDate: '', priority: 'NORMAL', status: 'PLANNING', team: [], technologies: [], internalBudgetItems: []
    });
    setLocalPreview(null);
    setMobilePreview(null);
    setIsDialogOpen(true);
  };

  const handleInitiate = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const result = await createProjectNode({
        ...form,
        cost: parseFloat(form.cost) || 0,
        budget: parseFloat(form.budget) || 0,
        internalEstimatedCost: form.internalEstimatedCost
      });
      if (result.success) {
        toast({ title: "Mission Initialized", description: `Project ${result.displayId} stabilized.` });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error || "Registry synchronization failure." });
      }
    } finally { setIsProcessing(false); }
  };

  const handleOpenEditDialog = (project: any) => {
    setSelectedProject(project);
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
      startDate: project.startDate ? (project.startDate.toDate ? format(project.startDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.startDate), 'yyyy-MM-dd')) : '',
      targetDate: project.targetDate ? (project.targetDate.toDate ? format(project.targetDate.toDate(), 'yyyy-MM-dd') : format(new Date(project.targetDate), 'yyyy-MM-dd')) : '',
      priority: project.priority || 'NORMAL',
      status: project.status || 'PLANNING',
      team: project.team || [],
      technologies: project.technologies || [],
      internalBudgetItems: project.internalBudgetItems || [],
      internalEstimatedCost: project.internalEstimatedCost || 0,
      categoryBudgets: project.categoryBudgets || {}
    });
    setLocalPreview(null);
    setMobilePreview(null);
    setIsEditProjectDialogOpen(true);
  };

  const handleUpdateProject = async () => {
    if (!user || !selectedProject) return;
    setIsProcessing(true);
    try {
      const result = await updateProjectNode(selectedProject.id, {
        ...form,
        cost: parseFloat(form.cost) || 0,
        budget: parseFloat(form.budget) || 0
      });
      if (result.success) { 
        toast({ title: "Registry Updated" }); 
        setIsEditProjectDialogOpen(false); 
      }
    } finally { setIsProcessing(false); }
  };

  const toggleTechnology = (techId: string) => {
    setForm(prev => {
      const current = prev.technologies || [];
      updated = current.includes(techId) 
        ? current.filter(id => id !== techId) 
        : [...current, techId];
      return { ...prev, technologies: updated };
    });
  };

  const toggleStaffMember = (uid: string) => {
    setForm(prev => {
      const current = prev.team || [];
      updated = current.includes(uid) 
        ? current.filter(id => id !== uid) 
        : [...current, uid];
      return { ...prev, team: updated };
    });
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return projects.filter((p: any) => 
      p.title?.toLowerCase().includes(q) || 
      p.displayId?.toLowerCase().includes(q) ||
      p.clientName?.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <LucideTerminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-border/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
        </div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(JSON.stringify({ code: errorCode, message: error.message }, null, 2)); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 text-[10px] font-black uppercase">
              <LucideCopy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const stats = useMemo(() => {
    return {
      total: projects.length,
      active: projects.filter((p: any) => p.status === 'ACTIVE').length,
      stabilized: projects.filter((p: any) => p.status === 'COMPLETED').length,
      terminal: projects.filter((p: any) => {
        const target = resolveDate(p.targetDate);
        return target && isBefore(target, startOfToday()) && !['COMPLETED', 'PUBLISHED'].includes(p.status);
      }).length,
    };
  }, [projects]);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group"><LucideArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back</button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Project Registry</h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.2em] text-[10px]">Command Portal</p>
          <p className="text-muted-foreground text-lg font-medium max-xl">{!isStaffMember ? 'Track your active projects and progress.' : 'Manage your current missions and technical delivery nodes.'}</p>
        </div>
        <div className="flex gap-4">
          <div className="relative w-64">
            <LucideSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search projects..." className="pl-12 h-12 rounded-2xl bg-background/50" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {isStaffMember && hasPermission(APN_PERMISSIONS.PROJECTS_CREATE) && (
            <Button onClick={() => openNodeDialog()} className="h-12 rounded-2xl shadow-2xl px-8 font-black uppercase text-xs bg-primary text-white">
              <LucidePlus className="w-5 h-5" /> New Mission
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Missions', value: stats.total.toString(), icon: LucideLayers, color: 'text-primary' },
          { label: 'Active Cycle', value: stats.active.toString(), icon: LucideZap, color: 'text-accent' },
          { label: 'Stabilized', value: stats.stabilized.toString(), icon: LucideCheckCircle2, color: 'text-green-500' },
          { label: 'Terminal Risks', value: stats.terminal.toString(), icon: LucideAlertCircle, color: 'text-destructive' },
        ].map((stat) => (
          <Card key={stat.label} className="border-none glass-card p-6">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-xl bg-secondary/10 border border-border/50", stat.color)}><stat.icon className="w-5 h-5" /></div>
              <div><p className="text-2xl font-black tracking-tighter">{stat.value}</p><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p></div>
            </div>
          </Card>
        ))}
      </div>

      {loadingProjects ? (
        <div className="flex flex-col items-center justify-center p-24 gap-4 opacity-40"><LucideLoader2 className="w-12 h-12 animate-spin text-primary" /><p className="text-[10px] font-black uppercase tracking-widest">Syncing Mesh...</p></div>
      ) : projectError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
          <LucideAlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
            <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing project discovery.</p>
          </div>
          {renderDiagnosticPanel(projectError)}
          <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
            <LucideRotateCcw className="w-4 h-4" /> Retry Handshake
          </Button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState icon={LucideBriefcase} title="Registry Quiescent" description="No active project nodes resolved." />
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
                  <div className="flex flex-col items-end gap-2"><Badge variant={project.status === 'PLANNING' ? 'secondary' : 'default'}>{project.status}</Badge><ProjectHealthIndicator project={project} /></div>
                </div>
                <div className="flex flex-wrap gap-6 mt-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><LucideBriefcase className="w-4 h-4 text-primary" /> {project.clientName || 'Resolving...'}</div>
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><LucideUsers className="w-4 h-4 text-accent" /> {project.team?.length || 0} Personnel</div>
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><LucideCalendar className="w-4 h-4 text-orange-500" /> {project.targetDate ? format(resolveDate(project.targetDate)!, 'MMM dd, yyyy') : 'NO TARGET'}</div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-6">
                <div className="space-y-4"><div className="flex justify-between items-end"><p className="text-[11px] font-black uppercase tracking-widest text-primary">Mission Progress</p><p className="text-xl font-black tracking-tighter">{project.progress}%</p></div><Progress value={project.progress} className="h-2" /></div>
                <div className="mt-10 pt-8 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {project.team?.slice(0, 3).map((uid: string) => {
                         const member = staff.find((s: any) => s.uid === uid || s.id === uid);
                         return (<Avatar key={uid} className="h-10 w-10 border-2 border-background shadow-lg"><AvatarFallback className="text-[7px] font-bold bg-primary/10 text-primary">{member?.name?.charAt(0)}</AvatarFallback></Avatar>);
                      })}
                    </div>
                    {isStaffMember && (
                      <button onClick={() => handleOpenEditDialog(project)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all"><LucideEdit3 className="w-5 h-5" /></button>
                    )}
                  </div>
                  <Link href={`/dashboard/projects/${project.id}`} className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all">Mission Hub <LucideArrowUpRight className="w-4 h-4" /></Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[90vh] flex flex-col">
          <DialogHeader className="space-y-4 shrink-0">
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Initialize Mission</DialogTitle>
            <DialogDescription className="text-lg font-medium text-muted-foreground">Stabilize a new project node in the production mesh.</DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 py-6 space-y-10 overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><LucideBriefcase className="w-4 h-4" /> Identity & Protocol</h3>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Title</Label><Input value={form.title || ''} onChange={e => handleTitleChange(e.target.value)} className="h-12 text-lg font-bold rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Entity (Client)</Label><Select value={form.clientId || ''} onValueChange={v => setForm({...form, clientId: v})}><SelectTrigger className="rounded-xl h-12"><SelectValue placeholder="Select Identity" /></SelectTrigger><SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent></Select></div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Initial Status</Label>
                       <Select value={form.status || 'PLANNING'} onValueChange={v => setForm({...form, status: v})}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             {PROJECT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Priority</Label>
                       <Select value={form.priority || 'NORMAL'} onValueChange={v => setForm({...form, priority: v})}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectItem value="LOW">LOW</SelectItem>
                             <SelectItem value="NORMAL">NORMAL</SelectItem>
                             <SelectItem value="HIGH">HIGH</SelectItem>
                             <SelectItem value="CRITICAL">CRITICAL</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Service Module (Category)</Label>
                     <Select value={form.serviceId || ''} onValueChange={v => setForm({...form, serviceId: v})}>
                        <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select Category" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {services.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Mesh (Assigned Staff)</Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {staff.map(member => {
                         const uid = member.uid || member.id;
                         const isSelected = form.team.includes(uid);
                         return (
                          <div 
                            key={uid} 
                            onClick={() => toggleStaffMember(uid)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3">
                               <Avatar className="h-8 w-8 border border-border/50">
                                  <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                               </Avatar>
                               <div className="min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate">{member.name}</p>
                                  <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{member.description}</p>
                               </div>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleStaffMember(uid)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                       <LucideBinary className="w-4 h-4" /> Technical Stack Mesh
                    </Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {techStack.map(tech => {
                         const isSelected = form.technologies.includes(tech.id);
                         const IconComp = ICON_MAP[tech.icon || 'Code'] || LucideCode;
                         return (
                          <div 
                            key={tech.id} 
                            onClick={() => toggleTechnology(tech.id)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-accent/5 border-accent/40" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                               <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center shrink-0">
                                  <IconComp className="w-4 h-4 text-primary/60" />
                               </div>
                               <span className="text-[10px] font-black uppercase truncate">{tech.title}</span>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleTechnology(tech.id)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><LucideMonitorCheck className="w-4 h-4" /> Visual Portals</h3>
                  <div className="space-y-3">
                     <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Desktop Visual Node</Label>
                     <div className="flex items-center gap-6 p-5 bg-secondary/5 rounded-[2rem] border border-border/50"><div className="relative w-16 h-16 bg-background rounded-2xl border border-border/50 overflow-hidden shadow-inner flex items-center justify-center">{(localPreview || form.image) ? <img src={normalizeStorageUrl(localPreview || form.image)} alt="" className="w-full h-full object-cover" /> : <LucideMonitor className="w-6 h-6 opacity-20" />}{uploadProgress > 0 && uploadState === 'desktop' && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><LucideLoader2 className="w-4 h-4 animate-spin text-primary" /></div>}</div><Button variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2"><LucideUpload className="w-3.5 h-3.5" /> Desktop Port</Button><input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'DESKTOP')} /></div>
                  </div>
                  <div className="space-y-3">
                     <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Mobile Visual Node</Label>
                     <div className="flex items-center gap-6 p-5 bg-secondary/5 rounded-[2rem] border border-border/50"><div className="relative w-16 h-16 bg-background rounded-2xl border border-border/50 overflow-hidden shadow-inner flex items-center justify-center">{(mobilePreview || form.mobileImage) ? <img src={normalizeStorageUrl(mobilePreview || form.mobileImage)} alt="" className="w-full h-full object-cover" /> : <LucideSmartphone className="w-6 h-6 opacity-20" />}{uploadProgress > 0 && uploadState === 'mobile' && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><LucideLoader2 className="w-4 h-4 animate-spin text-primary" /></div>}</div><Button variant="outline" size="sm" onClick={() => mobileImageInputRef.current?.click()} className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2"><LucideUpload className="w-3.5 h-3.5" /> Mobile Port</Button><input type="file" ref={mobileImageInputRef} className="hidden" accept="image/*" onChange={e => handleImageUpload(e, 'MOBILE')} /></div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><LucideZap className="w-4 h-4" /> Discovery Protocol</h3>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Live Application URL</Label><Input value={form.liveApplicationUrl || ''} onChange={e => setForm({...form, liveApplicationUrl: e.target.value})} placeholder="https://..." className="h-11 rounded-xl" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Case Study URL</Label><Input value={form.caseStudyUrl || ''} onChange={e => setForm({...form, caseStudyUrl: e.target.value})} placeholder="https://..." className="h-11 rounded-xl" /></div>
                  </div>
                </div>
             </div>

             <div className="space-y-6 pt-10 border-t border-border/20">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><LucideCalculator className="w-4 h-4" /> Internal Budget Mesh</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-6">
                      <div className="flex justify-between items-center"><Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Cost Breakdown</Label><Button variant="ghost" size="sm" onClick={handleAddBudgetItem} className="text-[9px] font-black uppercase gap-1.5 h-8"><LucidePlusCircle className="w-3 h-3" /> Add Item</Button></div>
                      <div className="space-y-3">
                         {form.internalBudgetItems.map((item) => (
                           <div key={item.id} className="flex gap-2 items-center"><Input placeholder="e.g. Contractor" value={item.label || ''} onChange={e => updateBudgetItem(item.id, 'label', e.target.value)} className="h-9 text-xs" /><Input type="number" placeholder="0.00" value={item.amount || ''} onChange={e => updateBudgetItem(item.id, 'amount', e.target.value)} className="h-9 text-xs w-24" /><Button variant="ghost" size="icon" onClick={() => removeBudgetItem(item.id)} className="h-8 w-8 text-destructive"><LucideX className="w-4 h-4" /></Button></div>
                         ))}
                      </div>
                   </div>
                   <div className="grid grid-cols-1 gap-6">
                      <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 flex flex-col justify-center items-center text-center h-full">
                         <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Calculated Internal Estimate</p>
                         <p className="text-4xl font-black tracking-tighter text-primary">${form.internalEstimatedCost.toLocaleString()}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20 shrink-0">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl px-8">Abort</Button>
            <Button onClick={handleInitiate} disabled={isProcessing !== null || !form.title || !form.clientId || uploadProgress > 0} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
              {isProcessing === 'save_node' ? <LucideLoader2 className="w-4 h-4 animate-spin mr-2" /> : <LucideSave className="w-4 h-4 mr-2" />} Stabilize Mission Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 h-[90vh] flex flex-col">
          <DialogHeader className="space-y-4 shrink-0"><DialogTitle className="text-3xl font-black uppercase tracking-tight">Modify Mission</DialogTitle></DialogHeader>
          <div className="flex-1 py-6 space-y-10 overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" /></div>
                   <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Start Date</Label><Input type="date" value={form.startDate || ''} onChange={e => setForm({...form, startDate: e.target.value})} /></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase opacity-60 ml-1">Target Date</Label><Input type="date" value={form.targetDate || ''} onChange={e => setForm({...form, targetDate: e.target.value})} /></div></div>
                   
                   <div className="space-y-4 pt-6">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                       <LucideBinary className="w-4 h-4" /> Technical Stack Mesh
                    </Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {techStack.map(tech => {
                         const isSelected = form.technologies.includes(tech.id);
                         const IconComp = ICON_MAP[tech.icon || 'Code'] || LucideCode;
                         return (
                          <div 
                            key={tech.id} 
                            onClick={() => toggleTechnology(tech.id)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-accent/5 border-accent/40" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                               <div className="w-8 h-8 rounded-lg bg-background border border-border/50 flex items-center justify-center shrink-0">
                                  <IconComp className="w-4 h-4 text-primary/60" />
                                </div>
                               <span className="text-[10px] font-black uppercase truncate">{tech.title}</span>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleTechnology(tech.id)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>

                  <div className="space-y-4 pt-6">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personnel Mesh (Assigned Staff)</Label>
                    <div className="grid grid-cols-1 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 max-h-48 overflow-y-auto custom-scrollbar">
                       {staff.map(member => {
                         const uid = member.uid || member.id;
                         const isSelected = form.team.includes(uid);
                         return (
                          <div 
                            key={uid} 
                            onClick={() => toggleStaffMember(uid)} 
                            className={cn(
                              "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group", 
                              isSelected ? "bg-primary/5 border-primary" : "border-transparent hover:bg-background"
                            )}
                          >
                            <div className="flex items-center gap-3">
                               <Avatar className="h-8 w-8 border border-border/50">
                                  <AvatarImage src={member.photoURL} />
                                  <AvatarFallback className="text-[8px] font-black">{member.name?.charAt(0)}</AvatarFallback>
                               </Avatar>
                               <div className="min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate">{member.name}</p>
                                  <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{member.description}</p>
                               </div>
                            </div>
                            <Checkbox checked={isSelected || false} onCheckedChange={() => toggleStaffMember(uid)} />
                          </div>
                         );
                       })}
                    </div>
                  </div>
                </div>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Metadata</Label>
                      <div className="space-y-4 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Application URL</Label><Input value={form.liveApplicationUrl || ''} onChange={e => setForm({...form, liveApplicationUrl: e.target.value})} /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60 ml-1">Case Study</Label><Input value={form.caseStudyUrl || ''} onChange={e => setForm({...form, caseStudyUrl: e.target.value})} /></div>
                      </div>
                   </div>
                   <div className="space-y-4"><Label className="text-[10px] font-black uppercase text-primary ml-1">Status Protocol</Label><Select value={form.status || 'PLANNING'} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl">{PROJECT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                   <div className="space-y-4"><Label className="text-[10px] font-black uppercase text-primary ml-1">Priority</Label><Select value={form.priority || 'NORMAL'} onValueChange={(v: any) => setForm({...form, priority: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="LOW">LOW</SelectItem><SelectItem value="NORMAL">NORMAL</SelectItem><SelectItem value="HIGH">HIGH</SelectItem><SelectItem value="CRITICAL">CRITICAL</SelectItem><SelectItem value="URGENT">URGENT</SelectItem></SelectContent></Select></div>
                   
                   <div className="space-y-4 pt-6 border-t border-border/20">
                      <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3"><LucideCalculator className="w-4 h-4" /> Internal Budget Mesh</h3>
                      <div className="flex justify-between items-center"><Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Cost Breakdown</Label><Button variant="ghost" size="sm" onClick={handleAddBudgetItem} className="text-[9px] font-black uppercase gap-1.5 h-8"><LucidePlusCircle className="w-3 3-3" /> Add Item</Button></div>
                      <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                         {form.internalBudgetItems.map((item) => (
                           <div key={item.id} className="flex gap-2 items-center"><Input placeholder="e.g. Contractor" value={item.label || ''} onChange={e => updateBudgetItem(item.id, 'label', e.target.value)} className="h-9 text-xs" /><Input type="number" placeholder="0.00" value={item.amount || ''} onChange={e => updateBudgetItem(item.id, 'amount', e.target.value)} className="h-9 text-xs w-24" /><Button variant="ghost" size="icon" onClick={() => removeBudgetItem(item.id)} className="h-8 w-8 text-destructive"><LucideX className="w-4 h-4" /></Button></div>
                         ))}
                      </div>
                      <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex justify-between items-center">
                         <span className="text-[9px] font-black uppercase text-primary">Estimated Cost</span>
                         <span className="text-lg font-black">${form.internalEstimatedCost.toLocaleString()}</span>
                      </div>
                   </div>
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20 shrink-0"><Button variant="ghost" onClick={() => setIsEditProjectDialogOpen(false)} className="rounded-xl">Cancel</Button><Button onClick={handleUpdateProject} disabled={isProcessing === true} className="px-16 shadow-2xl h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs">Save Changes</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
