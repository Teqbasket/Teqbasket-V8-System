'use client';

import React, { useState, useMemo, useRef, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Layout, 
  Zap, 
  Loader2, 
  Globe, 
  Briefcase, 
  CreditCard, 
  FileCode, 
  Code, 
  Cpu, 
  Lightbulb, 
  Binary, 
  Link as LinkIcon, 
  Eye, 
  ImageIcon, 
  Sparkles, 
  Save, 
  Rocket, 
  BadgeCheck, 
  X, 
  RefreshCcw, 
  Upload,
  Tags,
  FilePlus2,
  GraduationCap,
  Layers,
  Move,
  Package as PackageIcon,
  ChevronRight,
  SearchCode,
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database,
  Cloud,
  Smartphone,
  Palette,
  MessageSquare,
  Trash2,
  ListOrdered,
  BarChart3,
  ListTree,
  ArrowUpRight,
  CheckCircle2,
  PlusCircle,
  Star,
  DollarSign,
  Share2,
  Banknote,
  Box,
  LayoutTemplate,
  Monitor,
  LayoutDashboard,
  Paintbrush,
  AtSign,
  ListTodo,
  Quote,
  Activity,
  HelpCircle,
  Link2,
  UserCheck,
  ShieldCheck,
  Clock,
  Info,
  Users,
  RotateCcw,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory, Project } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, where } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { cn } from '@/lib/utils';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { CMS_REGISTRY } from '@/lib/cms-registry';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const BLOCK_TYPES = [
  { value: 'HERO', label: 'Hero Section' },
  { value: 'TEXT_CONTENT', label: 'Text Content Node' },
  { value: 'CTA', label: 'Call to Action (CTA)' },
  { value: 'FEATURES', label: 'Features Grid' },
  { value: 'STATS', label: 'Telemetry & Stats' },
  { value: 'FAQ', label: 'FAQ Accordion' },
  { value: 'LOGO_STRIP', label: 'Logo / Partner Strip' },
  { value: 'TESTIMONIAL', label: 'Testimonial Mesh' },
  { value: 'CUSTOM_HTML', label: 'Custom HTML Payload' },
  { value: 'TEXT_IMAGE', label: 'Text & Image Split' },
  { value: 'PRICING', label: 'Pricing Table' }
];

const PAGE_NODES = [
  { id: 'HOME', label: 'Home Node', icon: LayoutDashboard },
  { id: 'SERVICES', label: 'Services Portal', icon: Zap },
  { id: 'INDUSTRIES', label: 'Verticals Directory', icon: Briefcase },
  { id: 'PRICING', label: 'Capital Mesh', icon: CreditCard },
  { id: 'ABOUT', label: 'Corporate Narrative', icon: Info },
  { id: 'TEAM', label: 'Personnel Registry', icon: Users },
];

const ICON_OPTIONS = [
  { id: 'Cpu', icon: Cpu },
  { id: 'Database', icon: Database },
  { id: 'Globe', icon: Globe },
  { id: 'Layers', icon: Layers },
  { id: 'Lock', icon: Lock },
  { id: 'Zap', icon: Zap },
  { id: 'Monitor', icon: Monitor },
  { id: 'Layout', icon: Layout },
  { id: 'Briefcase', icon: Briefcase },
  { id: 'MessageSquare', icon: MessageSquare },
  { id: 'FileText', icon: FileText }
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB clinical limit

function CMSArchitectContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const catParam = searchParams.get('cat') as ManagedCategory;
  
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO'>(catParam || 'SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission } = usePermissions();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: 'SYSTEM' as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      templateId: '',
      templateFields: {} as Record<string, string>,
      basePrice: '',
      baseCurrency: 'USD',
      features: [] as string[],
      isPopular: false,
      ctaText: 'Initialize Discovery',
      blockType: 'HERO',
      assignedPages: [] as string[]
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [where('category', '==', activeTab)];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: layoutTemplates } = useQueryMesh<ManagedContentNode>('managed_content', [where('category', '==', 'LAYOUT_TEMPLATE'), where('status', '==', 'published')]);
  
  const { data: syncedProjects, loading: loadingSync } = useQueryMesh<Project>(
    'projects', 
    [where('status', '==', 'PUBLISHED')],
    100,
    activeTab === 'PORTFOLIO'
  );

  const [heroForm, setHeroForm] = useState({
    badge: "Operational Intelligence Mesh V8.0",
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol", primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective", secondaryCtaLink: "/team",
    animationPreset: "BRAND_VISUAL" as HeroAnimationPreset,
    animationSpeed: 1.0,
    animationScale: 1.0,
    isVisible: true,
    customCanvasCode: ''
  });

  React.useEffect(() => {
    if (catParam && catParam !== activeTab) {
      setActiveTab(catParam);
    }
  }, [catParam, activeTab]);

  React.useEffect(() => {
    if (heroDoc) {
      setHeroForm({
        badge: heroDoc.badge || "Operational Intelligence Mesh V8.0",
        title: heroDoc.title || "Accelerate Scale. \nCommand Success.",
        subtitle: heroDoc.subtitle || "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
        primaryCtaText: heroDoc.primaryCtaText || "Initialize Protocol",
        primaryCtaLink: heroDoc.primaryCtaLink || "/dashboard",
        secondaryCtaText: heroDoc.secondaryCtaText || "The Collective",
        secondaryCtaLink: heroDoc.secondaryCtaLink || "/team",
        animationPreset: heroDoc.animationPreset || 'BRAND_VISUAL',
        animationSpeed: heroDoc.animationSpeed || 1.0,
        animationScale: heroDoc.animationScale || 1.0,
        isVisible: heroDoc.isVisible ?? true,
        customCanvasCode: heroDoc.customCanvasCode || ''
      });
    }
  }, [heroDoc]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    setUploadProgress(0);
    setUploadError(null);
    setLastFile(null);
    const category = activeTab === 'HERO' ? 'SYSTEM' : activeTab as ManagedCategory;
    
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, slug: node.slug, description: node.description, category: node.category,
        toolCategory: node.toolCategory || 'Frontend',
        status: node.status, displayOrder: node.displayOrder || 0, icon: node.icon || 'Cpu', image: node.image || '',
        websiteUrl: node.websiteUrl || '', isPublic: node.isPublic ?? true,
        seo: { 
          title: node.seo?.title || '', 
          description: node.seo?.description || '', 
          keywords: Array.isArray(node.seo?.keywords) ? node.seo.keywords.join(', ') : '',
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        },
        body: node.body || { html: '', css: '' }, 
        metadata: { ...node.metadata } as any
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', 
        category, 
        toolCategory: 'Frontend',
        status: category === 'SYSTEM' ? 'published' : 'draft', 
        displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true }, 
        body: { html: '', css: '' }, 
        metadata: {
          templateId: '',
          templateFields: {},
          basePrice: '',
          baseCurrency: 'USD',
          features: [],
          isPopular: false,
          ctaText: 'Initialize Discovery',
          blockType: 'HERO',
          assignedPages: []
        } as any
      });
    }
    setIsDialogOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setForm(prev => {
      const next = { ...prev, title: val };
      if (!selectedNode) {
        next.slug = val
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }
      return next;
    });
  };

  const performUpload = async (file: File) => {
    setUploadError(null);
    setIsProcessing('upload');
    setUploadProgress(1); // Start immediately

    // 1. Immediate Local Preview Node
    const localUrl = URL.createObjectURL(file);
    setForm(prev => ({ ...prev, image: localUrl }));
    
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `cms/assets/${timestamp}_${baseName}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.max(progress, 1));
        },
        (error) => {
          setUploadError(error.message);
          setIsProcessing(null);
          setUploadProgress(0);
          toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setForm(prev => ({ ...prev, image: url }));
          setIsProcessing(null);
          setUploadProgress(0);
          setUploadError(null);
          toast({ title: "Asset Synchronized" });
          
          // Cleanup local blob
          URL.revokeObjectURL(localUrl);
        }
      );
    } catch (err: any) {
      setUploadError(err.message);
      setIsProcessing(null);
      setUploadProgress(0);
      toast({ variant: 'destructive', title: 'Optimization Failed', description: err.message });
    }
  };

  const handleAssetUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ variant: 'destructive', title: 'Limit Exceeded', description: 'Technical asset exceeds 10MB ceiling.' });
      return;
    }

    setLastFile(file);
    performUpload(file);
  };

  const handleSaveNode = async () => {
    if (!user) return;

    if (isProcessing === 'upload') {
       toast({ variant: 'warning', title: 'Upload in Progress', description: 'Please wait for technical assets to stabilize.' });
       return;
    }

    if (form.category === 'PACKAGES' || form.category === 'EXPENSE_ITEM') {
      if (form.metadata.basePrice && isNaN(parseFloat(form.metadata.basePrice))) {
        toast({ variant: 'destructive', title: 'Validation Error', description: 'Technical price node must be numeric.' });
        return;
      }
    }

    setIsProcessing('save');
    try {
      const result = await stabilizeManagedNode({
        ...form,
        seo: {
          ...form.seo,
          keywords: typeof form.seo.keywords === 'string' ? form.seo.keywords.split(',').map(k => k.trim()).filter(Boolean) : form.seo.keywords
        } as any,
        id: selectedNode?.id
      });
      if (result.success) {
        toast({ title: "Registry Node Stabilized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: 'destructive', title: 'Stabilization Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveHero = async () => {
    if (!user) return;
    setIsProcessing('hero');
    try {
      await setDoc(doc(db, 'managed_content', 'hero-configuration'), {
        ...heroForm,
        id: 'hero-configuration',
        category: 'HERO',
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Hero Mesh Stabilized" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Anomaly", description: e.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical purge of this registry node? This action is immutable.')) return;
    setIsProcessing(id);
    try {
      const result = await purgeManagedNode(id);
      if (result.success) {
        toast({ title: "Node Purged" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const activeCategoryData = CMS_REGISTRY.find(c => c.id === activeTab);

  const filteredNodes = useMemo(() => {
    return catNodes.filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.slug.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [catNodes, searchQuery]);

  // --- MODULE SPECIFIC FIELD MESH ---
  const ModuleFieldMesh = () => {
    const cat = form.category;
    
    // DEDICATED SYSTEM FORM
    if (cat === 'SYSTEM') {
      return (
        <div className="space-y-10 animate-fade-in-up">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">System Name</Label>
                    <Input placeholder="e.g. Enterprise ERP" value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 font-bold" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Slug</Label>
                    <Input placeholder="system-id" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-12 font-mono" />
                 </div>
              </div>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Display Order</Label>
                    <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status Protocol</Label>
                    <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                       <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                       <SelectContent>
                          <SelectItem value="published">ACTIVE / PUBLISHED</SelectItem>
                          <SelectItem value="draft">DRAFT / UNDER REVIEW</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </div>
           </div>

           <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">System Narrative (Description)</Label>
              <Textarea placeholder="Define the system's operational purpose..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[120px] rounded-2xl" />
           </div>

           <div className="space-y-6 pt-6 border-t border-border/20">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Interface Icon</Label>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-11 gap-3">
                 {ICON_OPTIONS.map(opt => (
                   <button
                    key={opt.id}
                    onClick={() => setForm({...form, icon: opt.id})}
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all",
                      form.icon === opt.id ? "bg-primary border-primary text-white shadow-lg scale-110" : "bg-secondary/5 border-transparent text-muted-foreground hover:border-primary/20"
                    )}
                   >
                     <opt.icon className="w-5 h-5" />
                   </button>
                 ))}
              </div>
           </div>

           <div className="space-y-6 pt-6 border-t border-border/20">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                 <ImageIcon className="w-4 h-4" /> System Identity Visual
              </h4>
              <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                 <div className="relative group shrink-0">
                    <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                       {form.image ? <Image src={form.image} alt="" width={64} height={64} className="object-contain" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                       {isProcessing === 'upload' && (
                         <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                           <Loader2 className="w-4 h-4 animate-spin text-primary" />
                           <span className="text-[8px] font-black text-primary">{Math.round(uploadProgress)}%</span>
                         </div>
                       )}
                       {uploadError && (
                          <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                             <ShieldAlert className="w-6 h-6 text-destructive" />
                          </div>
                       )}
                    </div>
                    {uploadError ? (
                       <button onClick={() => lastFile && performUpload(lastFile)} className="absolute -bottom-2 -right-2 p-2 bg-accent text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><RotateCcw className="w-4 h-4" /></button>
                    ) : (
                       <button onClick={() => logoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-4 h-4" /></button>
                    )}
                    <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleAssetUpload} />
                 </div>
                 <div className="flex-1 space-y-2">
                    <p className="text-sm font-black uppercase tracking-tight">Technical Asset Propagation</p>
                    <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">Select the primary visual node for the system. Optimized to WebP on upload.</p>
                    {uploadError && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">{uploadError}</p>}
                 </div>
              </div>
           </div>
        </div>
      );
    }

    // FALLBACK GENERIC MODULE (Clean version)
    return (
      <div className="space-y-10 animate-fade-in-up">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                <Input placeholder="Registry Name" value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label>
                <Input placeholder="unique-id" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-12 font-mono" />
              </div>
           </div>
           <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Status</Label>
                <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                   <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                   <SelectContent>
                      <SelectItem value="draft">DRAFT</SelectItem>
                      <SelectItem value="published">PUBLISHED</SelectItem>
                      <SelectItem value="archived">ARCHIVED</SelectItem>
                   </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Display Order</Label>
                <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
              </div>
           </div>
        </div>

        <div className="space-y-2">
           <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description</Label>
           <Textarea placeholder="Narrative..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
        </div>

        {cat === 'TECHNOLOGY' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-border/20">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                <Select value={form.toolCategory} onValueChange={(v: any) => setForm({...form, toolCategory: v})}>
                   <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                   <SelectContent>
                      {TOOL_CATEGORIES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                   </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Doc URL</Label>
                <Input placeholder="https://..." value={form.websiteUrl} onChange={e => setForm({...form, websiteUrl: e.target.value})} />
             </div>
          </div>
        )}

        {/* Assets Section */}
        {['SERVICE', 'SOLUTION', 'INDUSTRY', 'PACKAGES', 'BLOG', 'PORTFOLIO', 'TECHNOLOGY'].includes(cat) && (
          <div className="space-y-6 pt-8 border-t border-border/20">
             <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> Identity Asset
             </h4>
             <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                <div className="relative group shrink-0">
                   <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                      {form.image ? <Image src={form.image} alt="" width={64} height={64} className="object-contain" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                      {isProcessing === 'upload' && (
                        <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                           <Loader2 className="w-4 h-4 animate-spin text-primary" />
                           <span className="text-[8px] font-black text-primary">{Math.round(uploadProgress)}%</span>
                        </div>
                      )}
                      {uploadError && (
                          <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center z-20">
                             <ShieldAlert className="w-6 h-6 text-destructive" />
                          </div>
                      )}
                   </div>
                   {uploadError ? (
                      <button onClick={() => lastFile && performUpload(lastFile)} className="absolute -bottom-2 -right-2 p-2 bg-accent text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><RotateCcw className="w-4 h-4" /></button>
                   ) : (
                      <button onClick={() => logoInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-4 h-4" /></button>
                   )}
                   <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleAssetUpload} />
                </div>
                <div className="flex-1 space-y-2">
                   <p className="text-sm font-black">Identity Asset</p>
                   <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">Optimized to WebP on upload.</p>
                   {uploadError && <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">{uploadError}</p>}
                </div>
             </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            CMS Architect {activeTab !== 'HERO' ? `• ${activeCategoryData?.label || 'Node'}` : `• Hero`}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            {activeTab === 'HERO' ? 'Orchestrate high-fidelity hero section animations and narratives.' : activeCategoryData?.desc || 'Managing corporate technical registries.'}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-end gap-6 min-h-[48px]">
          {activeTab !== 'HERO' && (
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Filter Registry..." className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              {canManage && (
                <Button onClick={() => handleOpenDialog()} className="h-12 rounded-2xl gap-2 shadow-2xl">
                   <Plus className="w-5 h-5" /> Initialize {activeCategoryData?.label || 'Node'}
                </Button>
              )}
            </div>
          )}
        </div>

        {activeTab === 'HERO' ? (
          <div className="animate-fade-in-up space-y-8">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                <Card className="border-none glass-card p-10 space-y-8">
                  <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            <Rocket className="w-6 h-6 text-primary" /> Origin Configuration
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                          <Label htmlFor="hero-visibility" className="text-[10px] font-black uppercase tracking-widest">Public Visibility</Label>
                          <Switch id="hero-visibility" disabled={!canManage} checked={heroForm.isVisible} onCheckedChange={(c) => setHeroForm({...heroForm, isVisible: c})} />
                      </div>
                  </div>

                  <div className="space-y-6 overflow-y-auto max-h-[600px] custom-scrollbar pr-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Pulsing Badge Node</Label>
                        <Input disabled={!canManage} placeholder="Operational Intelligence Mesh V8.0" value={heroForm.badge} onChange={e => setHeroForm({...heroForm, badge: e.target.value})} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative</Label>
                        <Textarea disabled={!canManage} placeholder="Accelerate Scale. \nCommand Success." value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="h-24 text-xl font-black rounded-2xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy (Subtitle)</Label>
                        <Textarea disabled={!canManage} placeholder="The definitive integrated ecosystem..." value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="h-24 rounded-2xl" />
                      </div>

                      <div className="space-y-4 pt-6 border-t border-border/20">
                        <div className="flex justify-between items-center px-1">
                            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                              <Sparkles className="w-4 h-4" /> HERO ANIMATION DESIGN
                            </h4>
                        </div>
                        
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Preset Mesh</Label>
                            <Select disabled={!canManage} value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
                              <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-2xl">
                                  {HERO_ANIMATIONS.map(opt => (
                                    <SelectItem key={opt.id} value={opt.id} disabled={!opt.enabled}>
                                      <div className="flex flex-col py-1">
                                        <span className="font-bold">{opt.name}</span>
                                        <span className="text-[9px] font-medium opacity-60 uppercase">{opt.description}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                        </div>

                        {heroForm.animationPreset === 'CUSTOM_CANVAS' && (
                          <div className="space-y-3 pt-4 animate-fade-in-up">
                              <div className="flex items-center justify-between ml-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Custom Canvas Drawing Logic</Label>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Code className="w-3 h-3" />
                                    <span className="text-[8px] font-bold">JavaScript Node</span>
                                </div>
                              </div>
                              <Textarea 
                                disabled={!hasPermission(APN_PERMISSIONS.CMS_ADVANCED_CODE)}
                                placeholder="// Arguments: ctx, w, h, t, intensity, COLORS" 
                                className="font-mono text-[11px] h-64 bg-gray-950 text-green-400 rounded-2xl p-6 border-primary/20 leading-relaxed"
                                value={heroForm.customCanvasCode}
                                onChange={e => setHeroForm({...heroForm, customCanvasCode: e.target.value})}
                              />
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-secondary/5 rounded-[2rem] border border-border/50 mt-4">
                            <div className="space-y-4">
                              <div className="flex justify-between items-center px-1">
                                  <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><RefreshCcw className="w-3 h-3" /> Propagation Speed</Label>
                                  <span className="text-xs font-black text-primary">{heroForm.animationSpeed.toFixed(1)}x</span>
                              </div>
                              <Slider 
                                disabled={!canManage}
                                value={[heroForm.animationSpeed * 10]} 
                                onValueChange={(v) => setHeroForm({...heroForm, animationSpeed: v[0] / 10})} 
                                min={1} max={30} step={1} 
                              />
                            </div>
                            <div className="space-y-4">
                              <div className="flex justify-between items-center px-1">
                                  <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Move className="w-3 h-3" /> Technical Intensity</Label>
                                  <span className="text-xs font-black text-primary">{heroForm.animationScale.toFixed(1)}x</span>
                              </div>
                              <Slider 
                                disabled={!canManage}
                                value={[heroForm.animationScale * 10]} 
                                onValueChange={(v) => setHeroForm({...heroForm, animationScale: v[0] / 10})} 
                                min={5} max={20} step={1} 
                              />
                            </div>
                        </div>
                      </div>
                  </div>
                  {canManage && (
                    <div className="pt-8 border-t border-border/20 flex justify-end">
                        <Button onClick={handleSaveHero} disabled={isProcessing === 'hero'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                          {isProcessing === 'hero' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-5 h-5" />}
                          Stabilize Hero Mesh
                        </Button>
                    </div>
                  )}
                </Card>

                <div className="space-y-8">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4">
                    <Eye className="w-4 h-4" /> Orchestration Preview
                  </h4>
                  <div className="bg-background rounded-[3rem] border border-border/50 shadow-2xl overflow-hidden min-h-[600px] relative flex flex-col justify-center p-12">
                      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
                      <div className="grid grid-cols-1 gap-12 relative z-10">
                        <div className="space-y-6">
                            <div className="inline-flex items-center rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">
                              {heroForm.badge}
                            </div>
                            <h1 className="text-4xl font-black tracking-tighter leading-none">
                              {heroForm.title.split('\n').map((l: string, i: number, arr: any[]) => (
                                  <span key={i} className={cn(i === arr.length - 1 ? "text-apn-lime" : "")}>
                                    {l}<br/>
                                  </span>
                              ))}
                            </h1>
                        </div>
                        <div className="h-[250px] relative">
                            <HeroAnimation 
                              preset={heroForm.animationPreset} 
                              speed={heroForm.animationSpeed} 
                              intensity={heroForm.animationScale}
                              customCode={heroForm.customCanvasCode}
                            />
                        </div>
                      </div>
                  </div>
                </div>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in-up space-y-12">
            {loadingNodes ? (
              <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
            ) : filteredNodes.length === 0 ? (
              <EmptyState 
                icon={activeCategoryData?.icon || Layout} 
                title="Registry Synchronized" 
                description={`The ${activeCategoryData?.label?.toLowerCase() || 'selected'} mesh is currently under maintenance or awaiting new technical nodes.`} 
              />
            ) : (
              <Card className="border-none glass-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Identity Node (Name)</TableHead>
                      <TableHead>Category / Domain</TableHead>
                      <TableHead className="text-center">Order</TableHead>
                      <TableHead>Lifecycle Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNodes.map(node => (
                      <TableRow key={node.id} className="group hover:bg-primary/[0.02]">
                        <TableCell>
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-transform">
                                 {node.image ? (
                                    <Image src={node.image} alt="" width={24} height={24} className="object-contain" />
                                 ) : <FileText className="w-5 h-5 text-primary" />}
                              </div>
                              <div className="min-w-0">
                                 <p className="font-black text-sm group-hover:text-primary transition-colors truncate">{node.title}</p>
                                 <p className="text-[9px] font-mono text-muted-foreground uppercase">/{node.slug}</p>
                                 {node.approvedByEmail && (
                                   <div className="flex items-center gap-2 mt-1.5 text-[8px] font-black uppercase text-green-600/60 tracking-tighter">
                                      <ShieldCheck className="w-2.5 h-2.5" /> Approved by {node.approvedByEmail}
                                   </div>
                                 )}
                              </div>
                           </div>
                        </TableCell>
                        <TableCell>
                           <div className="flex flex-col gap-1">
                             <Badge variant="outline" className="text-[8px] uppercase tracking-widest bg-secondary/10 border-border/50 font-black w-fit">{node.category}</Badge>
                             {node.toolCategory && (
                               <span className="text-[10px] font-bold text-muted-foreground ml-1">{node.toolCategory}</span>
                             )}
                           </div>
                        </TableCell>
                        <TableCell className="text-center">
                           <span className="font-mono text-xs font-black text-primary/60">{node.displayOrder || 0}</span>
                        </TableCell>
                        <TableCell>
                           <StatusIndicator status={node.status} label={node.status} />
                        </TableCell>
                        <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                              {canManage ? (
                                <>
                                  <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(node)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest bg-secondary/50">
                                     <Edit3 className="w-3.5 h-3.5" /> Edit
                                  </Button>
                                  {node.category !== 'EXPENSE_ITEM' && (
                                    <Link href={`/dashboard/cms/editor/${node.id}`}>
                                       <Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest text-primary hover:bg-primary/5">
                                          <Code className="w-3.5 h-3.5" /> Architect
                                       </Button>
                                    </Link>
                                  )}
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => handlePurge(node.id)}
                                    disabled={isProcessing === node.id}
                                    className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10"
                                  >
                                     {isProcessing === node.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                                  </Button>
                                </>
                              ) : (
                                <Badge variant="outline" className="text-[8px] opacity-40">READ-ONLY</Badge>
                              )}
                           </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}

            {activeTab === 'PORTFOLIO' && (
              <div className="space-y-6 pt-12 animate-fade-in-up">
                 <div className="flex items-center gap-3 ml-4">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                    <h3 className="text-2xl font-black tracking-tight">Auto-Synced Mission Nodes</h3>
                    <Badge variant="success" className="font-black">LIVE MESH</Badge>
                 </div>
                 <p className="text-sm font-medium text-muted-foreground ml-4 max-w-2xl">
                    These partner identities are forensicially synchronized from the Project Desk. When a mission reaches stabilization (Published), its client logo is automatically projected into the reputation mesh.
                 </p>
                 
                 <Card className="border-none glass-card overflow-hidden">
                    <Table>
                       <TableHeader>
                          <TableRow>
                             <TableHead>Partner Identity</TableHead>
                             <TableHead>Mission Origin</TableHead>
                             <TableHead>Visual Asset</TableHead>
                             <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                       </TableHeader>
                       <TableBody>
                          {loadingSync ? (
                            <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                          ) : syncedProjects.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">No mission nodes currently synchronized.</TableCell></TableRow>
                          ) : (
                            syncedProjects.map(proj => (
                              <TableRow key={proj.id} className="group hover:bg-primary/[0.02]">
                                 <TableCell>
                                    <div className="flex items-center gap-4">
                                       <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                                          <Users className="w-5 h-5 text-primary" />
                                       </div>
                                       <div>
                                          <p className="font-black text-sm">{proj.clientName || 'Partner Entity'}</p>
                                          <p className="text-[9px] font-mono text-muted-foreground uppercase">Linked Project</p>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell>
                                    <Badge variant="outline" className="text-[8px] uppercase tracking-widest font-black bg-secondary/10">
                                       {proj.title}
                                    </Badge>
                                 </TableCell>
                                 <TableCell>
                                    <div className="relative w-12 h-8 rounded-lg overflow-hidden border border-border/50 bg-background/50">
                                       <Image 
                                          src={proj.showcaseMetadata?.clientLogo || proj.image || ''} 
                                          alt="" 
                                          fill 
                                          className="object-contain" 
                                       />
                                    </div>
                                 </TableCell>
                                 <TableCell className="text-right">
                                    <Link href={`/dashboard/projects/${proj.id}`}>
                                       <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest h-9 rounded-xl">
                                          Mission Hub <ArrowUpRight className="w-3.5 h-3.5" />
                                       </Button>
                                    </Link>
                                 </TableCell>
                              </TableRow>
                            ))
                          )}
                       </TableBody>
                    </Table>
                 </Card>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modular Node Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">
               {selectedNode ? 'Synchronize Registry Node' : `Initialize ${activeCategoryData?.label || 'Node'}`}
             </DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate clinical content attributes and technical metadata for the {activeCategoryData?.label} mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <ModuleFieldMesh />
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null || !form.title || !form.slug} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Registry Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CMSArchitect() {
  return (
    <Suspense fallback={<div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>}>
      <CMSArchitectContent />
    </Suspense>
  );
}
