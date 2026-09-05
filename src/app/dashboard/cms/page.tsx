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
  Users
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
import { CURRENCY_SYMBOLS } from '@/lib/currency-mesh';
import { format } from 'date-fns';
import Link from 'next/link';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const COST_TYPES = ['Fixed', 'Hourly', 'Daily', 'Monthly', 'Per Item', 'Custom'];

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
  const [seoUploadProgress, setSeoUploadProgress] = useState(0);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const seoInputRef = useRef<HTMLInputElement>(null);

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
      costType: 'Fixed',
      financeCategory: '',
      features: [] as string[],
      isPopular: false,
      ctaText: 'Initialize Discovery',
      blockType: 'HERO',
      subtitle: '',
      ctaLabel: '',
      ctaLink: '',
      assignedPages: [] as string[],
      // Preset Specific Fields
      heading: '',
      subheading: '',
      primaryCtaLabel: '',
      primaryCtaLink: '',
      secondaryCtaLabel: '',
      secondaryCtaLink: '',
      buttonText: '',
      buttonUrl: '',
      content: '',
      items: [] as any[] // Repeatable items for Features, Stats, FAQ, Logos, Testimonials
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [where('category', '==', activeTab)];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: layoutTemplates } = useQueryMesh<ManagedContentNode>('managed_content', [where('category', '==', 'LAYOUT_TEMPLATE'), where('status', '==', 'published')]);
  const { data: financeCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')]);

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

  const extractedVariables = useMemo(() => {
    if (!form.metadata.templateId) return [];
    const template = layoutTemplates.find(t => t.id === form.metadata.templateId);
    if (!template) return [];
    
    const combinedCode = (template.body?.html || '') + (template.body?.css || '');
    const matches = combinedCode.match(/\{\{(.*?)\}\}/g);
    if (!matches) return [];
    
    const uniqueVars = new Set<string>();
    matches.forEach(m => uniqueVars.add(m.replace(/\{|\}/g, '').trim()));
    return Array.from(uniqueVars);
  }, [form.metadata.templateId, layoutTemplates]);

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
    setSeoUploadProgress(0);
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
        metadata: {
          templateId: node.metadata?.templateId || '',
          templateFields: node.metadata?.templateFields || {},
          basePrice: node.metadata?.basePrice?.toString() || '',
          baseCurrency: node.metadata?.baseCurrency || 'USD',
          costType: node.metadata?.costType || 'Fixed',
          financeCategory: node.metadata?.financeCategory || '',
          features: node.metadata?.features || [],
          isPopular: node.metadata?.isPopular || false,
          ctaText: node.metadata?.ctaText || 'Initialize Discovery',
          blockType: node.metadata?.blockType || 'HERO',
          subtitle: node.metadata?.subtitle || '',
          ctaLabel: node.metadata?.ctaLabel || '',
          ctaLink: node.metadata?.ctaLink || '',
          assignedPages: node.metadata?.assignedPages || [],
          heading: node.metadata?.heading || '',
          subheading: node.metadata?.subheading || '',
          primaryCtaLabel: node.metadata?.primaryCtaLabel || '',
          primaryCtaLink: node.metadata?.primaryCtaLink || '',
          secondaryCtaLabel: node.metadata?.secondaryCtaLabel || '',
          secondaryCtaLink: node.metadata?.secondaryCtaLink || '',
          buttonText: node.metadata?.buttonText || '',
          buttonUrl: node.metadata?.buttonUrl || '',
          content: node.metadata?.content || '',
          items: node.metadata?.items || []
        } as any
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', 
        category: activeTab === 'HERO' ? 'SYSTEM' : activeTab as ManagedCategory, 
        toolCategory: 'Frontend',
        status: 'draft', displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true }, 
        body: { html: '', css: '' }, 
        metadata: {
          templateId: '',
          templateFields: {},
          basePrice: '',
          baseCurrency: 'USD',
          costType: 'Fixed',
          financeCategory: '',
          features: [],
          isPopular: false,
          ctaText: 'Initialize Discovery',
          blockType: 'HERO',
          subtitle: '',
          ctaLabel: '',
          ctaLink: '',
          assignedPages: [],
          heading: '',
          subheading: '',
          primaryCtaLabel: '',
          primaryCtaLink: '',
          secondaryCtaLabel: '',
          secondaryCtaLink: '',
          buttonText: '',
          buttonUrl: '',
          content: '',
          items: []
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

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'seo.ogImage') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > MAX_FILE_SIZE) {
      toast({ variant: 'destructive', title: 'Limit Exceeded', description: 'Technical asset exceeds 10MB ceiling.' });
      return;
    }

    const isSEO = field === 'seo.ogImage';
    const setProgress = isSEO ? setSeoUploadProgress : setUploadProgress;
    
    setIsProcessing('upload');
    setProgress(0.1); 
    
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `cms/${isSEO ? 'seo' : (form.category === 'BLOCK' ? 'blocks' : 'assets')}/${timestamp}_${baseName}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(Math.max(progress, 0.1));
        },
        (error) => {
          toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
          setIsProcessing(null);
          setProgress(0);
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          if (isSEO) {
            setForm(prev => ({ ...prev, seo: { ...prev.seo, ogImage: url } }));
          } else {
            setForm(prev => ({ ...prev, image: url }));
          }
          setIsProcessing(null);
          setProgress(0);
          toast({ title: "Asset Synchronized", description: `Techncial visual propagated to ${isSEO ? 'SEO' : 'registry'} node.` });
        }
      );
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Optimization Failed', description: err.message });
      setIsProcessing(null);
      setProgress(0);
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;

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
        toast({ title: "Node Purged", description: "Registry entry forensicially removed." });
      } else {
        toast({ variant: "destructive", title: "Purge Failed", description: result.error });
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

  const addFeature = () => {
    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, features: [...(prev.metadata.features || []), ''] }
    }));
  };

  const updateFeature = (idx: number, val: string) => {
    const next = [...(form.metadata.features || [])];
    next[idx] = val;
    setForm(prev => ({ ...prev, metadata: { ...prev.metadata, features: next } }));
  };

  const removeFeature = (idx: number) => {
    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, features: prev.metadata.features.filter((_: any, i: number) => i !== idx) }
    }));
  };

  const addBlockItem = () => {
    const type = form.metadata.blockType;
    let newItem = {};
    if (type === 'FEATURES') newItem = { icon: 'Zap', label: '', description: '' };
    if (type === 'STATS') newItem = { value: '', label: '', icon: 'TrendingUp' };
    if (type === 'FAQ') newItem = { question: '', answer: '' };
    if (type === 'LOGO_STRIP') newItem = { logo: '', name: '', url: '' };
    if (type === 'TESTIMONIAL') newItem = { name: '', role: '', content: '', image: '', rating: 5 };

    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, items: [...(prev.metadata.items || []), newItem] }
    }));
  };

  const updateBlockItem = (idx: number, updates: any) => {
    const nextItems = [...(form.metadata.items || [])];
    nextItems[idx] = { ...nextItems[idx], ...updates };
    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, items: nextItems }
    }));
  };

  const removeBlockItem = (idx: number) => {
    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, items: prev.metadata.items.filter((_: any, i: number) => i !== idx) }
    }));
  };

  const togglePageAssignment = (pageId: string) => {
    const current = form.metadata.assignedPages || [];
    const updated = current.includes(pageId) 
      ? current.filter((id: string) => id !== pageId) 
      : [...current, pageId];
    
    setForm({
      ...form,
      metadata: { ...form.metadata, assignedPages: updated }
    });
  };

  const handleFieldChange = (key: string, val: string) => {
    setForm(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        templateFields: {
          ...(prev.metadata.templateFields || {}),
          [key]: val
        }
      }
    }));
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
                   <Plus className="w-5 h-5" /> Initialize Registry Node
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
                             {node.category === 'EXPENSE_ITEM' && node.metadata?.financeCategory && (
                               <span className="text-[10px] font-black text-accent uppercase tracking-tighter ml-1">Type: {node.metadata.financeCategory}</span>
                             )}
                             {node.category === 'BLOCK' && node.metadata?.blockType && (
                               <span className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">{node.metadata.blockType}</span>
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

      {/* Node Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedNode ? 'Synchronize Registry Node' : 'Initialize Managed Node'}</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate clinical content attributes and technical metadata.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Title (Name)</Label>
                   <Input 
                    placeholder="e.g. Technical CRM Node" 
                    value={form.title} 
                    onChange={e => handleTitleChange(e.target.value)} 
                    className="h-12 font-bold" 
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Slug / Key</Label>
                   <Input 
                    placeholder="e.g. erp-mesh" 
                    value={form.slug} 
                    onChange={e => setForm({...form, slug: e.target.value})} 
                    className="h-12 font-mono" 
                   />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Summary (Description)</Label>
                <Textarea placeholder="Core value proposition or content body..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t border-border/20">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Category Domain</Label>
                   <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {CMS_REGISTRY.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Lifecycle Status</Label>
                   <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="draft">DRAFT (DRAFTING)</SelectItem>
                         <SelectItem value="pending_review">PENDING REVIEW</SelectItem>
                         <SelectItem value="approved">APPROVED (STABILIZED)</SelectItem>
                         <SelectItem value="published">PUBLISHED (PUBLIC)</SelectItem>
                         <SelectItem value="archived">ARCHIVED (STABILIZED)</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1 flex items-center gap-2">
                      <ListOrdered className="w-3 h-3" /> Display Order
                   </Label>
                   <Input 
                    type="number" 
                    value={form.displayOrder} 
                    onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})}
                    className="h-11 rounded-xl font-mono"
                   />
                </div>
             </div>

             {selectedNode?.approvedByEmail && (
               <div className="p-6 bg-green-500/5 rounded-3xl border border-green-500/20 flex items-center gap-4 animate-fade-in-up">
                  <UserCheck className="w-6 h-6 text-green-600" />
                  <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Approval Handshake Synchronized</p>
                     <p className="text-xs font-bold text-green-800/80">Authorized by {selectedNode.approvedByEmail} on {selectedNode.approvedAt ? format(selectedNode.approvedAt.toDate(), 'MMMM dd, yyyy HH:mm') : 'N/A'}</p>
                  </div>
               </div>
             )}

             {/* BLOCK SPECIFIC CONFIGURATION MESH */}
             {form.category === 'BLOCK' && (
               <div className="space-y-8 pt-6 border-t border-primary/20 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     <LayoutTemplate className="w-4 h-4" /> Block Architectural Meta
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Block Type Protocol</Label>
                        <Select value={form.metadata.blockType} onValueChange={v => setForm({...form, metadata: { ...form.metadata, blockType: v, items: [] }})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {BLOCK_TYPES.map(type => <SelectItem key={type.value} value={type.value}>{type.label.toUpperCase()}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>

                  {/* DYNAMIC FIELD ORCHESTRATION BY BLOCK TYPE */}
                  <div className="grid grid-cols-1 gap-6 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                    {/* HERO TYPE FIELDS */}
                    {form.metadata.blockType === 'HERO' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Heading</Label>
                          <Input value={form.metadata.heading} onChange={e => setForm({...form, metadata: { ...form.metadata, heading: e.target.value }})} placeholder="Main Arrival Title" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Subheading</Label>
                          <Input value={form.metadata.subheading} onChange={e => setForm({...form, metadata: { ...form.metadata, subheading: e.target.value }})} placeholder="Supporting Narrative" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Primary CTA Label</Label>
                          <Input value={form.metadata.primaryCtaLabel} onChange={e => setForm({...form, metadata: { ...form.metadata, primaryCtaLabel: e.target.value }})} placeholder="Initialize" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Primary CTA Link</Label>
                          <Input value={form.metadata.primaryCtaLink} onChange={e => setForm({...form, metadata: { ...form.metadata, primaryCtaLink: e.target.value }})} placeholder="/dashboard" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Secondary CTA Label</Label>
                          <Input value={form.metadata.secondaryCtaLabel} onChange={e => setForm({...form, metadata: { ...form.metadata, secondaryCtaLabel: e.target.value }})} placeholder="Learn More" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Secondary CTA Link</Label>
                          <Input value={form.metadata.secondaryCtaLink} onChange={e => setForm({...form, metadata: { ...form.metadata, secondaryCtaLink: e.target.value }})} placeholder="/about" />
                        </div>
                      </div>
                    )}

                    {/* CTA TYPE FIELDS */}
                    {form.metadata.blockType === 'CTA' && (
                      <div className="grid grid-cols-1 gap-6 animate-fade-in-up">
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Heading</Label>
                          <Input value={form.metadata.heading} onChange={e => setForm({...form, metadata: { ...form.metadata, heading: e.target.value }})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Button Text</Label>
                          <Input value={form.metadata.buttonText} onChange={e => setForm({...form, metadata: { ...form.metadata, buttonText: e.target.value }})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Button URL</Label>
                          <Input value={form.metadata.buttonUrl} onChange={e => setForm({...form, metadata: { ...form.metadata, buttonUrl: e.target.value }})} />
                        </div>
                      </div>
                    )}

                    {/* TEXT CONTENT FIELDS */}
                    {form.metadata.blockType === 'TEXT_CONTENT' && (
                      <div className="space-y-6 animate-fade-in-up">
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">Title Node</Label>
                          <Input value={form.metadata.heading} onChange={e => setForm({...form, metadata: { ...form.metadata, heading: e.target.value }})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase opacity-60">HTML Content Mesh</Label>
                          <Textarea value={form.metadata.content} onChange={e => setForm({...form, metadata: { ...form.metadata, content: e.target.value }})} className="min-h-[200px]" />
                        </div>
                      </div>
                    )}

                    {/* REPEATABLE ITEMS (FEATURES, STATS, FAQ, LOGOS, TESTIMONIALS) */}
                    {['FEATURES', 'STATS', 'FAQ', 'LOGO_STRIP', 'TESTIMONIAL'].includes(form.metadata.blockType) && (
                      <div className="space-y-8 animate-fade-in-up">
                        <div className="flex justify-between items-center px-1">
                          <h5 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            {form.metadata.blockType === 'FEATURES' && <ListTodo className="w-3.5 h-3.5" />}
                            {form.metadata.blockType === 'STATS' && <BarChart3 className="w-3.5 h-3.5" />}
                            {form.metadata.blockType === 'FAQ' && <HelpCircle className="w-3.5 h-3.5" />}
                            {form.metadata.blockType === 'LOGO_STRIP' && <CheckCircle2 className="w-3.5 h-3.5" />}
                            {form.metadata.blockType === 'TESTIMONIAL' && <Quote className="w-3.5 h-3.5" />}
                            Registry Items
                          </h5>
                          <Button variant="ghost" size="sm" onClick={addBlockItem} className="text-[9px] font-black uppercase tracking-widest gap-2">
                             <PlusCircle className="w-3 h-3" /> Add Item
                          </Button>
                        </div>
                        
                        <div className="space-y-4">
                           {form.metadata.items?.map((item: any, idx: number) => (
                             <Card key={idx} className="p-6 bg-background/50 border-border/50 relative group/item">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => removeBlockItem(idx)}
                                  className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-background border border-border shadow-md opacity-0 group-hover/item:opacity-100 transition-opacity text-destructive"
                                >
                                   <X className="w-3 h-3" />
                                </Button>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   {form.metadata.blockType === 'FEATURES' && (
                                     <>
                                       <Input placeholder="Icon Name (Lucide)" value={item.icon} onChange={e => updateBlockItem(idx, { icon: e.target.value })} className="h-10 text-xs" />
                                       <Input placeholder="Label" value={item.label} onChange={e => updateBlockItem(idx, { label: e.target.value })} className="h-10 text-xs" />
                                       <Textarea placeholder="Description" value={item.description} onChange={e => updateBlockItem(idx, { description: e.target.value })} className="col-span-2 min-h-[60px] text-xs" />
                                     </>
                                   )}
                                   {form.metadata.blockType === 'STATS' && (
                                     <>
                                       <Input placeholder="Value (e.g. 100+)" value={item.value} onChange={e => updateBlockItem(idx, { value: e.target.value })} className="h-10 text-xs font-black" />
                                       <Input placeholder="Label" value={item.label} onChange={e => updateBlockItem(idx, { label: e.target.value })} className="h-10 text-xs" />
                                     </>
                                   )}
                                   {form.metadata.blockType === 'FAQ' && (
                                     <>
                                       <Input placeholder="Question" value={item.question} onChange={e => updateBlockItem(idx, { question: e.target.value })} className="col-span-2 h-10 text-xs font-bold" />
                                       <Textarea placeholder="Answer" value={item.answer} onChange={e => updateBlockItem(idx, { answer: e.target.value })} className="col-span-2 min-h-[60px] text-xs" />
                                     </>
                                   )}
                                   {form.metadata.blockType === 'LOGO_STRIP' && (
                                     <>
                                       <Input placeholder="Partner Name" value={item.name} onChange={e => updateBlockItem(idx, { name: e.target.value })} className="h-10 text-xs" />
                                       <Input placeholder="Logo URL" value={item.logo} onChange={e => updateBlockItem(idx, { logo: e.target.value })} className="h-10 text-xs" />
                                       <Input placeholder="Optional URL" value={item.url} onChange={e => updateBlockItem(idx, { url: e.target.value })} className="col-span-2 h-10 text-xs" />
                                     </>
                                   )}
                                   {form.metadata.blockType === 'TESTIMONIAL' && (
                                     <>
                                       <Input placeholder="Client Name" value={item.name} onChange={e => updateBlockItem(idx, { name: e.target.value })} className="h-10 text-xs font-bold" />
                                       <Input placeholder="Company / Role" value={item.role} onChange={e => updateBlockItem(idx, { role: e.target.value })} className="h-10 text-xs" />
                                       <Textarea placeholder="Testimonial Body" value={item.content} onChange={e => updateBlockItem(idx, { content: e.target.value })} className="col-span-2 min-h-[80px] text-xs" />
                                       <div className="flex items-center gap-4 col-span-2">
                                          <div className="space-y-1 flex-1">
                                            <Label className="text-[8px] font-black uppercase opacity-40">Rating (1-5)</Label>
                                            <Input type="number" min={1} max={5} value={item.rating} onChange={e => updateBlockItem(idx, { rating: parseInt(e.target.value) })} className="h-8 text-xs" />
                                          </div>
                                          <div className="space-y-1 flex-1">
                                            <Label className="text-[8px] font-black uppercase opacity-40">Image URL</Label>
                                            <Input value={item.image} onChange={e => updateBlockItem(idx, { image: e.target.value })} className="h-8 text-xs" />
                                          </div>
                                       </div>
                                     </>
                                   )}
                                </div>
                             </Card>
                           ))}
                           {(!form.metadata.items || form.metadata.items.length === 0) && (
                             <p className="text-center py-6 text-[10px] font-black uppercase text-muted-foreground opacity-40 border-2 border-dashed border-border/40 rounded-2xl">Awaiting Node Ingestion</p>
                           )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* GLOBAL PAGE ASSIGNMENT MESH */}
                  <div className="space-y-6 pt-6 border-t border-border/10">
                     <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Global Page Propagation
                     </h4>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {PAGE_NODES.map((page) => (
                           <div 
                             key={page.id} 
                             onClick={() => togglePageAssignment(page.id)}
                             className={cn(
                               "flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-300 cursor-pointer group",
                               form.metadata.assignedPages?.includes(page.id) 
                                ? "bg-primary/5 border-primary shadow-lg" 
                                : "bg-secondary/5 border-transparent hover:border-primary/20"
                             )}
                           >
                              <div className={cn(
                                "w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110",
                                form.metadata.assignedPages?.includes(page.id) ? "bg-primary text-white" : "bg-background text-muted-foreground border-border/50"
                              )}>
                                 <page.icon className="w-4 h-4" />
                              </div>
                              <span className={cn("text-[9px] font-black uppercase tracking-widest", form.metadata.assignedPages?.includes(page.id) ? "text-primary" : "text-muted-foreground opacity-60")}>
                                 {page.label}
                              </span>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
             )}

             {/* TEMPLATE REUSABILITY MESH */}
             {(form.category === 'BLOCK' || form.category === 'CUSTOM' || form.category === 'SERVICE') && (
               <div className="space-y-8 pt-6 border-t border-primary/20 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     <Paintbrush className="w-4 h-4" /> Layout Blueprint Mesh
                  </h4>
                  
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Reusable Template Blueprint</Label>
                        <Select value={form.metadata.templateId} onValueChange={v => setForm({...form, metadata: { ...form.metadata, templateId: v }})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="No Template (Bespoke Payload)" /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              <SelectItem value="NONE">NONE (Bespoke Node)</SelectItem>
                              {layoutTemplates.map(t => (
                                <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                              ))}
                           </SelectContent>
                        </Select>
                     </div>

                     {extractedVariables.length > 0 && (
                        <div className="space-y-6 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 animate-fade-in-up">
                           <h5 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                              <AtSign className="w-3 h-3" /> Editable Content Fields
                           </h5>
                           <div className="grid grid-cols-1 gap-6">
                              {extractedVariables.map(v => (
                                <div key={v} className="space-y-2">
                                   <Label className="text-[9px] font-black uppercase opacity-60 ml-1">{v.replace(/_/g, ' ')}</Label>
                                   <Textarea 
                                      placeholder={`Enter value for ${v}...`} 
                                      value={form.metadata.templateFields?.[v] || ''}
                                      onChange={e => handleFieldChange(v, e.target.value)}
                                      className="min-h-[80px] rounded-xl bg-background/50 border-border/30 text-xs"
                                   />
                                </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>
               </div>
             )}

             {/* EXPENSE ITEM SPECIFIC MESH */}
             {form.category === 'EXPENSE_ITEM' && (
               <div className="space-y-8 pt-6 border-t border-accent/20 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-accent flex items-center gap-2">
                     <Banknote className="w-4 h-4" /> Standard Cost Configuration
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Standard Amount (Base Cost)</Label>
                        <div className="relative">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
                           <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={form.metadata.basePrice} 
                            onChange={e => setForm({...form, metadata: { ...form.metadata, basePrice: e.target.value }})} 
                            className="h-12 pl-12 text-xl font-black rounded-2xl" 
                           />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Currency Node</Label>
                        <Select value={form.metadata.baseCurrency} onValueChange={v => setForm({...form, metadata: { ...form.metadata, baseCurrency: v }})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {Object.keys(CURRENCY_SYMBOLS).map(code => <SelectItem key={code} value={code}>{code}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Finance Category Mapping</Label>
                        <Select value={form.metadata.financeCategory} onValueChange={v => setForm({...form, metadata: { ...form.metadata, financeCategory: v }})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Link Category" /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {financeCategories.map(cat => <SelectItem key={cat.id} value={cat.title}>{cat.title.toUpperCase()}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Cost Type Protocol</Label>
                        <Select value={form.metadata.costType} onValueChange={v => setForm({...form, metadata: { ...form.metadata, costType: v }})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {COST_TYPES.map(type => <SelectItem key={type} value={type}>{type.toUpperCase()}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>
               </div>
             )}

             {/* PACKAGE SPECIFIC METADATA MESH */}
             {form.category === 'PACKAGES' && (
               <div className="space-y-8 pt-6 border-t border-primary/20 animate-fade-in-up">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     <CreditCard className="w-4 h-4" /> Capital Configuration
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Base Price (Registry Value)</Label>
                        <div className="relative">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                           <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={form.metadata.basePrice} 
                            onChange={e => setForm({...form, metadata: { ...form.metadata, basePrice: e.target.value }})} 
                            className="h-12 pl-12 text-xl font-black rounded-2xl" 
                           />
                        </div>
                     </div>
                     <div className="flex flex-col justify-center gap-3 p-6 bg-primary/5 rounded-[2rem] border border-primary/20">
                        <div className="flex items-center justify-between">
                           <Label htmlFor="is-popular" className="text-[10px] font-black uppercase tracking-widest">Executive Choice (Popular)</Label>
                           <Switch 
                            id="is-popular" 
                            checked={form.metadata.isPopular} 
                            onCheckedChange={c => setForm({...form, metadata: { ...form.metadata, isPopular: c }})} 
                           />
                        </div>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Highlights the card with the "Star" badge.</p>
                     </div>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Action Node Label (CTA)</Label>
                     <Input 
                      placeholder="e.g. Initialize Discovery" 
                      value={form.metadata.ctaText} 
                      onChange={e => setForm({...form, metadata: { ...form.metadata, ctaText: e.target.value }})} 
                     />
                  </div>

                  <div className="space-y-6 pt-4 border-t border-border/10">
                     <div className="flex justify-between items-center px-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Deliverables (Features)</Label>
                        <Button variant="ghost" size="sm" onClick={addFeature} className="text-[9px] font-black uppercase tracking-widest gap-2">
                           <PlusCircle className="w-3.5 h-3.5" /> Add Feature Node
                        </Button>
                     </div>
                     <div className="grid grid-cols-1 gap-4">
                        {(form.metadata.features || []).map((feat: string, i: number) => (
                           <div key={i} className="flex gap-4 items-center bg-secondary/5 p-4 rounded-2xl border border-border/50 animate-fade-in-up">
                              <span className="text-[10px] font-black text-primary/40 font-mono w-6">{String(i + 1).padStart(2, '0')}</span>
                              <Input 
                                placeholder="e.g. 5 Dynamic Page Nodes" 
                                value={feat} 
                                onChange={e => updateFeature(i, e.target.value)} 
                                className="h-10 text-xs rounded-xl bg-background/50 border-none shadow-none focus-visible:ring-1" 
                              />
                              <Button variant="ghost" size="icon" onClick={() => removeFeature(i)} className="h-9 w-9 text-destructive hover:bg-destructive/10 rounded-xl shrink-0">
                                 <Trash2 className="w-4 h-4" />
                              </Button>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
             )}

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <ImageIcon className="w-4 h-4" /> {form.category === 'BLOCK' ? 'Block Visual / Background' : 'Technical Asset (Identity Logo)'}
                </h4>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group shrink-0 mx-auto sm:mx-0">
                      <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                         {form.image ? (
                           <Image src={form.image} alt="" width={64} height={64} className="object-contain" />
                         ) : (
                           <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                         )}
                         {uploadProgress > 0 && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                               <Loader2 className="w-6 h-6 animate-spin text-primary" />
                               <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                            </div>
                         )}
                      </div>
                      <button 
                        onClick={() => logoInputRef.current?.click()}
                        disabled={uploadProgress > 0}
                        className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                      >
                         <Upload className="w-4 h-4" />
                      </button>
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleAssetUpload(e, 'image')} />
                   </div>
                   <div className="flex-1 space-y-3 text-center sm:text-left">
                      <p className="text-sm font-black">{form.category === 'BLOCK' ? 'Visual Propagation' : 'Identity Asset Optimization'}</p>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                         {form.category === 'BLOCK' ? 'Select a high-fidelity visual or background asset for this block.' : 'Select a professional brand logo or icon.'} Max 10MB. Optimized to WebP on upload.
                      </p>
                      <div className="relative pt-2">
                        <LinkIcon className="absolute left-3 top-[calc(50%+4px)] -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
                        <Input 
                          placeholder="Or paste authoritative URL..." 
                          value={form.image} 
                          onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))} 
                          className="h-10 text-[10px] pl-9"
                        />
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <div className="flex items-center justify-between">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     <SearchCode className="w-4 h-4" /> Discovery Optimization (SEO)
                   </h4>
                   <div className="flex items-center gap-3 p-2 bg-secondary/10 rounded-xl border border-border/50">
                      <Label htmlFor="robots-index" className="text-[8px] font-black uppercase tracking-widest">Robots Index</Label>
                      <Switch id="robots-index" checked={form.seo.robotsIndex} onCheckedChange={(c) => setForm({...form, seo: {...form.seo, robotsIndex: c}})} />
                   </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Meta Title</Label>
                         <Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} className="h-11 rounded-xl" placeholder="Registry Browser Title" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Meta Description</Label>
                         <Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} className="rounded-xl h-32 text-xs" placeholder="Search snippet narrative..." />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Discovery Keywords</Label>
                         <Input value={form.seo.keywords} onChange={e => setForm({...form, seo: {...form.seo, keywords: e.target.value}})} className="h-11 rounded-xl" placeholder="tech, enterprise, saas" />
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="space-y-4">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                           <Share2 className="w-3.5 h-3.5" /> Social Identity (OG Image)
                         </Label>
                         <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                            <div className="relative w-24 h-16 bg-background rounded-xl flex items-center justify-center overflow-hidden border border-border/50 shadow-inner">
                               {form.seo.ogImage ? (
                                 <Image src={form.seo.ogImage} alt="" fill className="object-cover" />
                               ) : (
                                 <ImageIcon className="w-5 h-5 opacity-20" />
                               )}
                               {seoUploadProgress > 0 && (
                                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center text-[10px] font-black text-primary">
                                     {Math.round(seoUploadProgress)}%
                                  </div>
                               )}
                            </div>
                            <Button variant="outline" size="sm" onClick={() => seoInputRef.current?.click()} className="rounded-xl h-10 px-4 text-[9px] uppercase font-black tracking-widest">
                               <Upload className="w-3.5 h-3.5 mr-2" /> Select OG Visual
                            </Button>
                            <input type="file" ref={seoInputRef} className="hidden" accept="image/*" onChange={(e) => handleAssetUpload(e, 'seo.ogImage')} />
                         </div>
                      </div>

                      <div className="space-y-2">
                         <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Canonical URL</Label>
                         <div className="relative mt-2">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/40" />
                            <Input value={form.seo.canonicalUrl} onChange={e => setForm({...form, seo: {...form.seo, canonicalUrl: e.target.value}})} className="h-11 rounded-xl pl-10 text-[11px]" placeholder="https://apnwebworks.ca/..." />
                         </div>
                      </div>
                   </div>
                </div>
             </div>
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
