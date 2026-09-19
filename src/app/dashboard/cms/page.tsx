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
  Tags as TagsIcon
} from 'lucide-react';
import Link from 'next/link';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { cn } from '@/lib/utils';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { CMS_REGISTRY } from '@/lib/cms-registry';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const SERVICE_ICONS = [
  'Globe', 'Smartphone', 'BarChart3', 'Monitor', 'LayoutGrid', 'Cloud', 'ShoppingCart', 
  'Palette', 'Search', 'RefreshCcw', 'ShieldCheck', 'Megaphone', 'Cpu', 'Layers', 
  'MessageSquare', 'FileText', 'Zap', 'Target'
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB clinical limit

function CMSArchitectContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get('cat') as ManagedCategory;
  
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO'>(catParam || 'SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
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
      assignedPages: [] as string[],
      serviceType: ''
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [
      where('category', '==', activeTab),
      orderBy('displayOrder', 'asc')
    ];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: layoutBlueprints } = useQueryMesh<any>('managed_content', [where('category', '==', 'LAYOUT_TEMPLATE')], 100);
  const { data: standardCosts } = useQueryMesh<any>('managed_content', [where('category', '==', 'EXPENSE_ITEM')], 100);
  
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
          assignedPages: [],
          serviceType: ''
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

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadError(null);
    setIsProcessing('upload');
    setUploadProgress(1);

    const localUrl = URL.createObjectURL(file);
    setForm(prev => ({ ...prev, image: localUrl }));
    
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `cms/assets/${timestamp}_${file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase()}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        },
        (error) => {
          setUploadError(error.message);
          setIsProcessing(null);
          setUploadProgress(0);
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setForm(prev => ({ ...prev, image: url }));
          setIsProcessing(null);
          setUploadProgress(0);
          toast({ title: "Asset Synchronized" });
        }
      );
    } catch (err: any) {
      setUploadError(err.message);
      setIsProcessing(null);
    }
  };

  const addStandardCostToBudget = (itemId: string) => {
    const item = standardCosts.find((i: any) => i.id === itemId);
    if (item && form.category === 'PACKAGES') {
      const features = [...(form.metadata.features || [])];
      if (!features.includes(item.title)) {
        setForm(prev => ({
          ...prev,
          metadata: {
            ...prev.metadata,
            features: [...features, item.title]
          }
        }));
      }
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;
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
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Technical Anomaly", description: err.message });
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
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!canManage) return;
    if (!confirm('Execute clinical purge?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeManagedNode(id);
      if (result.success) toast({ title: "Node Purged" });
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

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            CMS Architect {activeTab !== 'HERO' ? `• ${activeCategoryData?.label || 'Node'}` : `• Hero`}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            {activeTab === 'HERO' ? 'Orchestrate hero section animations and narratives.' : activeCategoryData?.desc || 'Managing technical registries.'}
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
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                          <Sparkles className="w-4 h-4" /> HERO ANIMATION DESIGN
                        </h4>
                        
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Preset Mesh</Label>
                            <Select disabled={!canManage} value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
                              <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl">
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
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Custom Canvas Logic</Label>
                              <Textarea 
                                disabled={!hasPermission(APN_PERMISSIONS.CMS_ADVANCED_CODE)}
                                placeholder="// ctx, w, h, t, intensity, COLORS" 
                                className="font-mono text-[11px] h-64 bg-gray-950 text-green-400 rounded-2xl p-6 border-primary/20"
                                value={heroForm.customCanvasCode}
                                onChange={e => setHeroForm({...heroForm, customCanvasCode: e.target.value})}
                              />
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-secondary/5 rounded-[2rem] border border-border/50 mt-4">
                            <div className="space-y-4">
                              <div className="flex justify-between items-center px-1">
                                  <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><RefreshCcw className="w-3 h-3" /> Speed</Label>
                                  <span className="text-xs font-black text-primary">{heroForm.animationSpeed.toFixed(1)}x</span>
                              </div>
                              <Slider disabled={!canManage} value={[heroForm.animationSpeed * 10]} onValueChange={(v) => setHeroForm({...heroForm, animationSpeed: v[0] / 10})} min={1} max={30} step={1} />
                            </div>
                            <div className="space-y-4">
                              <div className="flex justify-between items-center px-1">
                                  <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Move className="w-3 h-3" /> Intensity</Label>
                                  <span className="text-xs font-black text-primary">{heroForm.animationScale.toFixed(1)}x</span>
                              </div>
                              <Slider disabled={!canManage} value={[heroForm.animationScale * 10]} onValueChange={(v) => setHeroForm({...heroForm, animationScale: v[0] / 10})} min={5} max={20} step={1} />
                            </div>
                        </div>
                      </div>
                  </div>
                  {canManage && (
                    <div className="pt-8 border-t border-border/20 flex justify-end">
                        <Button onClick={handleSaveHero} disabled={isProcessing === 'hero'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                          {isProcessing === 'hero' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-5 h-5" />}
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
                            <HeroAnimation preset={heroForm.animationPreset} speed={heroForm.animationSpeed} intensity={heroForm.animationScale} customCode={heroForm.customCanvasCode} />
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
              <EmptyState icon={activeCategoryData?.icon || Layout} title="Registry Synchronized" description="Mesh is quiescent." />
            ) : (
              <Card className="border-none glass-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Identity Node</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-center">Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNodes.map(node => (
                      <TableRow key={node.id} className="group hover:bg-primary/[0.02]">
                        <TableCell>
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10">
                                 {node.image ? (
                                   <div className="relative w-6 h-6">
                                     <Image src={node.image} alt="" fill className="object-contain" unoptimized />
                                   </div>
                                 ) : <FileText className="w-5 h-5 text-primary" />}
                              </div>
                              <div className="min-w-0">
                                 <p className="font-black text-sm group-hover:text-primary transition-colors truncate">{node.title}</p>
                                 <p className="text-[9px] font-mono text-muted-foreground uppercase">/{node.slug}</p>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] uppercase font-black">{node.category}</Badge></TableCell>
                        <TableCell className="text-center font-mono text-xs font-black text-primary/60">{node.displayOrder || 0}</TableCell>
                        <TableCell><StatusIndicator status={node.status} label={node.status} /></TableCell>
                        <TableCell className="text-right">
                           <div className="flex justify-end gap-2">
                              {canManage && (
                                <>
                                  <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(node)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest bg-secondary/50"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                                  {node.category !== 'EXPENSE_ITEM' && <Link href={`/dashboard/cms/editor/${node.id}`}><Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest text-primary"><Code className="w-3.5 h-3.5" /> Architect</Button></Link>}
                                  <Button variant="ghost" size="icon" onClick={() => handlePurge(node.id)} disabled={isProcessing === node.id} className="h-9 w-9 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                                </>
                              )}
                           </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedNode ? 'Synchronize Node' : 'Initialize Node'}</DialogTitle>
          </DialogHeader>
          <div className="py-6 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                        <Input value={form.title} onChange={e => handleTitleChange(e.target.value)} className="h-12 font-bold" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label>
                        <Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-12 font-mono" />
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Status</Label>
                        <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent><SelectItem value="draft">DRAFT</SelectItem><SelectItem value="published">PUBLISHED</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Order</Label>
                        <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description</Label>
                   <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
                </div>

                {/* CATEGORY-SPECIFIC ATTRIBUTES MESH */}

                {/* BLOCK Architecture */}
                {form.category === 'BLOCK' && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Layers className="w-5 h-5" /> Block Architecture Mesh
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Block Type</Label>
                        <Select value={form.metadata.blockType} onValueChange={v => setForm({...form, metadata: {...form.metadata, blockType: v}})}>
                           <SelectTrigger className="bg-background rounded-xl h-11"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              <SelectItem value="HERO">Hero Node</SelectItem>
                              <SelectItem value="TEXT">Text Narrative</SelectItem>
                              <SelectItem value="CTA">Action Node (CTA)</SelectItem>
                              <SelectItem value="FEATURES">Features Mesh</SelectItem>
                              <SelectItem value="STATS">Telemetry Stats</SelectItem>
                              <SelectItem value="FAQ">FAQ Registry</SelectItem>
                              <SelectItem value="LOGOS">Partner Strip</SelectItem>
                              <SelectItem value="TESTIMONIALS">Reputation Mesh</SelectItem>
                              <SelectItem value="HTML">Bespoke HTML</SelectItem>
                           </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Structural Blueprint</Label>
                        <Select value={form.metadata.templateId} onValueChange={v => setForm({...form, metadata: {...form.metadata, templateId: v}})}>
                          <SelectTrigger className="bg-background rounded-xl h-11"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="DIRECT">Direct Payload</SelectItem>
                            {layoutBlueprints.map(bp => <SelectItem key={bp.id} value={bp.id}>{bp.title}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SYSTEM Protocol */}
                {form.category === 'SYSTEM' && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Cpu className="w-5 h-5" /> System Architecture Mesh
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">System Icon</Label>
                        <Select value={form.icon} onValueChange={v => setForm({...form, icon: v})}>
                          <SelectTrigger className="bg-background rounded-xl h-11"><SelectValue placeholder="Select Icon" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {['Cpu', 'Layers', 'Database', 'Briefcase', 'MessageSquare', 'Layout', 'FileText', 'Zap', 'ShieldCheck'].map(icon => (
                              <SelectItem key={icon} value={icon}>{icon.toUpperCase()}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Registry Category</Label>
                         <Input placeholder="e.g. Enterprise ERP" value={form.metadata?.serviceType || ''} onChange={e => setForm({...form, metadata: {...form.metadata, serviceType: e.target.value}})} className="bg-background rounded-xl h-11" />
                      </div>
                    </div>
                  </div>
                )}

                {/* SERVICE & SOLUTION Protocol */}
                {(form.category === 'SERVICE' || form.category === 'SOLUTION') && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      {form.category === 'SERVICE' ? <Zap className="w-5 h-5" /> : <Lightbulb className="w-5 h-5" />} 
                      {form.category === 'SERVICE' ? 'Service Delivery Mesh' : 'Strategic Solution Mesh'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Icon Representation</Label>
                        <Select value={form.icon} onValueChange={v => setForm({...form, icon: v})}>
                          <SelectTrigger className="bg-background rounded-xl h-11"><SelectValue placeholder="Select Icon" /></SelectTrigger>
                          <SelectContent className="rounded-xl max-h-[300px]">
                            {SERVICE_ICONS.map(icon => (
                              <SelectItem key={icon} value={icon}>{icon.toUpperCase()}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Service Sub-Category</Label>
                         <Input placeholder="e.g. Infrastructure" value={form.metadata?.serviceType || ''} onChange={e => setForm({...form, metadata: {...form.metadata, serviceType: e.target.value}})} className="bg-background rounded-xl h-11" />
                      </div>
                    </div>
                  </div>
                )}
                
                {/* PACKAGES Protocol */}
                {form.category === 'PACKAGES' && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Box className="w-5 h-5" /> Package Capital Node
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Base Price (Display)</Label>
                          <Input type="number" placeholder="2500" value={form.metadata.basePrice} onChange={e => setForm({...form, metadata: {...form.metadata, basePrice: e.target.value}})} className="h-11 rounded-xl bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">CTA Narrative</Label>
                          <Input placeholder="Initialize Discovery" value={form.metadata.ctaText} onChange={e => setForm({...form, metadata: {...form.metadata, ctaText: e.target.value}})} className="h-11 rounded-xl bg-background" />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border/50">
                           <Label className="text-[10px] font-black uppercase tracking-widest">Mark as Popular</Label>
                           <Switch checked={form.metadata.isPopular} onCheckedChange={c => setForm({...form, metadata: {...form.metadata, isPopular: c}})} />
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent flex items-center gap-2">
                              <PlusCircle className="w-3.5 h-3.5" /> Feature Mesh
                           </Label>
                           <Select onValueChange={addStandardCostToBudget}>
                              <SelectTrigger className="rounded-xl h-11 border-accent/20 bg-accent/5">
                                 <SelectValue placeholder="Add from cost registry..." />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {standardCosts.map((item: any) => (
                                   <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Technical Deliverables (Manual Override)</Label>
                          <Textarea 
                            placeholder="Deliverable 1, Deliverable 2..." 
                            value={Array.isArray(form.metadata.features) ? form.metadata.features.join(', ') : ''} 
                            onChange={e => setForm({...form, metadata: {...form.metadata, features: e.target.value.split(',').map(f => f.trim()).filter(Boolean)}})}
                            className="min-h-[100px] rounded-2xl bg-background"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TECHNOLOGY Protocol */}
                {form.category === 'TECHNOLOGY' && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Binary className="w-5 h-5" /> Technology Mesh Node
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Tool Category</Label>
                        <Select value={form.toolCategory} onValueChange={(v: ToolCategory) => setForm({...form, toolCategory: v})}>
                          <SelectTrigger className="bg-background rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {TOOL_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat.toUpperCase()}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Official Documentation Endpoint</Label>
                        <Input placeholder="https://..." value={form.websiteUrl} onChange={e => setForm({...form, websiteUrl: e.target.value})} className="bg-background rounded-xl" />
                      </div>
                    </div>
                  </div>
                )}

                {/* CUSTOM Protocol (Non-Block) */}
                {form.category === 'CUSTOM' && (
                  <div className="space-y-8 pt-10 border-t border-border/20 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <LayoutTemplate className="w-5 h-5" /> Architectural Template
                    </h3>
                    <div className="space-y-4 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Layout Blueprint</Label>
                        <Select value={form.metadata.templateId} onValueChange={v => setForm({...form, metadata: {...form.metadata, templateId: v}})}>
                          <SelectTrigger className="bg-background rounded-xl"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="DIRECT">Direct Payload (No Template)</SelectItem>
                            {layoutBlueprints.map(bp => <SelectItem key={bp.id} value={bp.id}>{bp.title}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SEO Metadata Mesh */}
                <div className="space-y-8 pt-10 border-t border-border/20">
                   <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <SearchCode className="w-5 h-5" /> Search Performance
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/30">
                      <div className="space-y-4">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Meta Title</Label>
                            <Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} className="h-11 bg-background rounded-xl" />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Keywords (Comma Separated)</Label>
                            <Input value={form.seo.keywords} onChange={e => setForm({...form, seo: {...form.seo, keywords: e.target.value}})} className="h-11 bg-background rounded-xl" />
                         </div>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Meta Description</Label>
                         <Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} className="min-h-[120px] bg-background rounded-2xl" />
                      </div>
                   </div>
                </div>

                {/* Identity visual asset */}
                <div className="space-y-6 pt-10 border-t border-border/20">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Identity visual asset
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                      <div className="relative group shrink-0 mx-auto md:mx-0">
                          <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                            {form.image ? (
                               <div className="relative w-16 h-16">
                                 <Image src={form.image} alt="" fill className="object-contain" unoptimized />
                               </div>
                            ) : (
                              <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                            )}
                            {uploadProgress > 0 && (
                                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                  <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                                </div>
                            )}
                          </div>
                          <button 
                            type="button"
                            onClick={() => logoInputRef.current?.click()}
                            disabled={isProcessing === 'upload'}
                            className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                          >
                            <Upload className="w-4 h-4" />
                          </button>
                          <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleAssetUpload} />
                      </div>
                      <div className="flex-1 space-y-4">
                          <div className="space-y-1">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Visual Registry Endpoint</Label>
                            <div className="relative">
                              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
                              <Input placeholder="https://..." value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="h-10 text-[10px] pl-9" />
                            </div>
                          </div>
                      </div>
                  </div>
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null || !form.title} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Node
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
