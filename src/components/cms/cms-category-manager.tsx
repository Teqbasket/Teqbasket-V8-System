'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
  Layers,
  Move,
  Package as PackageIcon,
  ChevronRight,
  SearchCode,
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database,
  Smartphone,
  Trash2,
  ListOrdered,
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
  AtSign,
  AlertCircle,
  RotateCcw,
  Tags as TagsIcon,
  GraduationCap,
  Paintbrush,
  ArrowLeft,
  Heart,
  Target,
  Trophy,
  ShieldCheck,
  Play,
  Users,
  Scale,
  TrendingUp,
  Headset,
  Megaphone,
  Palette,
  History,
  Phone,
  Quote,
  ListTodo,
  ExternalLink,
  Info,
  CreditCard,
  Type,
  Bold,
  Italic,
  Underline,
  List as ListIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Undo2,
  Redo2,
  Table as TableIcon,
  MousePointer2
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import { format } from 'date-fns';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  (window as any).Prism = Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectLabel, SelectSeparator, SelectGroup } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode, purgeManagedNode, saveContentVersion, rollbackNode } from '@/app/actions/cms-management';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { HeroAnimation } from '@/components/sections/hero-animations';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory } from '@/types/domain';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const SERVICE_ICONS = [
  'Globe', 'Smartphone', 'BarChart3', 'Monitor', 'LayoutGrid', 'Cloud', 'ShoppingCart', 
  'Palette', 'Search', 'RefreshCcw', 'ShieldCheck', 'Megaphone', 'Cpu', 'Layers', 
  'MessageSquare', 'FileText', 'Zap', 'Target', 'Lightbulb'
];

const INDUSTRY_ICONS = [
  'Briefcase', 'Building2', 'Stethoscope', 'Home', 'ShoppingCart', 'Factory', 
  'GraduationCap', 'Bed', 'Utensils', 'Truck', 'Cpu', 'Zap', 'ShieldCheck', 
  'HeartPulse', 'Scale', 'Landmark', 'Flower2'
];

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'CAD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface CMSCategoryManagerProps {
  category: ManagedCategory | 'HERO';
}

export function CMSCategoryManager({ category: activeTab }: CMSCategoryManagerProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeFormTab, setActiveFormTab] = useState('general');
  const [activeEditorMode, setActiveEditorMode] = useState<'visual' | 'code'>('visual');
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const featuredImageRef = useRef<HTMLInputElement>(null);
  const ogImageInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      authorUid: '',
      authorName: '',
      publishDate: format(new Date(), 'yyyy-MM-dd'),
      tags: [] as string[],
      blogCategory: '',
      templateId: '',
      templateFields: {} as Record<string, string>,
      basePrice: '',
      baseCurrency: 'USD',
      billingAvailability: 'both',
      monthlyPrice: '',
      yearlyPrice: '',
      monthlyDiscount: '',
      yearlyDiscount: '',
      features: [] as string[],
      isPopular: false,
      showInComparison: false,
      comparisonMetrics: {} as Record<string, any>,
      ctaText: 'Initialize Discovery',
      serviceCategoryId: '',
      packageCategoryIds: [] as string[],
      additionalMedia: [] as string[]
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [
      where('category', '==', activeTab),
      orderBy('isDeleted', 'asc'),
      orderBy('status', 'asc'),
      orderBy('displayOrder', 'asc')
    ];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: serviceCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE_CATEGORY'), where('status', '==', 'published')], 100);
  const { data: packageCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'PACKAGE_CATEGORY'), where('status', '==', 'published')], 100);
  
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');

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

  useEffect(() => {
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

  // --- AUTOSAVE PROTOCOL (BLOG & CONTENT) ---
  useEffect(() => {
    if ((activeTab !== 'BLOG' && activeTab !== 'SERVICE' && activeTab !== 'INDUSTRY') || !isDialogOpen || !selectedNode?.id) return;
    
    // Only autosave if content has changed significantly relative to the established node
    const timer = setTimeout(async () => {
      if (form.body.html !== selectedNode.body?.html && form.body.html.length > 0) {
        try {
          const result = await saveContentVersion(selectedNode.id, form.body, 'Automated Registry Snapshot');
          if (result.success) {
            setLastAutoSave(new Date());
          }
        } catch (e) {
          console.warn('[AUTOSAVE] Registry handshake deferred.');
        }
      }
    }, 30000); // 30-second clinical cycle
    
    return () => clearTimeout(timer);
  }, [form.body.html, isDialogOpen, activeTab, selectedNode?.id, selectedNode?.body?.html]);

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm(prev => ({ ...prev, title, slug: prev.slug.startsWith('new-node-') || !prev.slug ? slug : prev.slug }));
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadProgress(1);
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const storagePath = `cms/${activeTab}/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi, '_')}.webp`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snap) => setUploadProgress((snap.bytesTransferred / snap.totalBytes) * 100),
        (err) => { toast({ variant: 'destructive', title: 'Upload Failed' }); setUploadProgress(0); },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgress(0);
          
          if (path.startsWith('metadata.')) {
             const field = path.replace('metadata.', '');
             setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [field]: url } }));
          } else if (path === 'additionalMedia') {
             setForm(prev => ({ 
               ...prev, 
               metadata: { 
                 ...prev.metadata, 
                 additionalMedia: [...(prev.metadata.additionalMedia || []), url] 
               } 
             }));
          } else if (path.startsWith('seo.')) {
             const field = path.replace('seo.', '');
             setForm(prev => ({ ...prev, seo: { ...prev.seo, [field]: url } }));
          } else {
             setForm(prev => ({ ...prev, [path as any]: url }));
          }
          toast({ title: 'Asset Stabilized' });
        }
      );
    } catch (e) { setUploadProgress(0); }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const res = await stabilizeManagedNode({ ...form, id: selectedNode?.id });
      if (res.success) {
        toast({ title: "Node Synchronized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: 'destructive', title: 'Sync Failed', description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveConfig = async (docId: string, data: any) => {
    if (!user || !db) return;
    setIsProcessing(docId);
    try {
      await setDoc(doc(db, 'managed_content', docId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      }, { merge: true });
      toast({ title: "Configuration Stabilized" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical removal of this node from the registry?')) return;
    const res = await purgeManagedNode(id);
    if (res.success) toast({ title: "Node Purged" });
  };

  const togglePackageCategory = (catId: string) => {
    const current = form.metadata.packageCategoryIds || [];
    const updated = current.includes(catId) ? current.filter((id: string) => id !== catId) : [...current, catId];
    setForm({ ...form, metadata: { ...form.metadata, packageCategoryIds: updated } });
  };

  const addFeature = () => {
    const current = form.metadata.features || [];
    setForm({ ...form, metadata: { ...form.metadata, features: [...current, ''] } });
  };

  const updateFeature = (idx: number, val: string) => {
    const current = [...(form.metadata.features || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, features: current } });
  };

  const removeFeature = (idx: number) => {
    const current = [...(form.metadata.features || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, features: current } });
  };

  const updateComparisonMetric = (key: string, val: any) => {
    setForm(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        comparisonMetrics: {
          ...(prev.metadata.comparisonMetrics || {}),
          [key]: val
        }
      }
    }));
  };

  const openNodeDialog = (node: any = null) => {
    setActiveFormTab('general');
    setActiveEditorMode('visual');
    setLastAutoSave(null);
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title || '',
        slug: node.slug || '',
        description: node.description || '',
        category: node.category || activeTab,
        toolCategory: node.toolCategory || 'Frontend',
        status: node.status || 'draft',
        displayOrder: node.displayOrder || 0,
        icon: node.icon || 'Zap',
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        isPublic: node.isPublic ?? true,
        seo: {
          title: node.seo?.title || '',
          description: node.seo?.description || '',
          keywords: node.seo?.keywords || [],
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        },
        body: {
          html: node.body?.html || '',
          css: node.body?.css || ''
        },
        metadata: node.metadata || { 
          authorUid: user?.uid || '',
          authorName: user?.displayName || '',
          publishDate: format(new Date(), 'yyyy-MM-dd'),
          tags: [],
          blogCategory: '',
          serviceCategoryId: '', 
          packageCategoryIds: [],
          basePrice: '', 
          features: [], 
          additionalMedia: [],
          billingAvailability: 'both',
          monthlyPrice: '',
          yearlyPrice: '',
          monthlyDiscount: '',
          yearlyDiscount: '',
          baseCurrency: 'USD',
          showInComparison: false,
          comparisonMetrics: {}
        }
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', 
        slug: '', 
        description: '',
        category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        toolCategory: 'Frontend',
        status: 'draft', 
        displayOrder: 0,
        icon: activeTab === 'SERVICE' ? 'Zap' : activeTab === 'INDUSTRY' ? 'Briefcase' : 'Cpu',
        image: '',
        websiteUrl: '',
        isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: { 
          authorUid: user?.uid || '',
          authorName: user?.displayName || '',
          publishDate: format(new Date(), 'yyyy-MM-dd'),
          tags: [],
          blogCategory: '',
          serviceCategoryId: '', 
          packageCategoryIds: [], 
          basePrice: '', 
          features: [], 
          additionalMedia: [],
          billingAvailability: 'both',
          monthlyPrice: '',
          yearlyPrice: '',
          monthlyDiscount: '',
          yearlyDiscount: '',
          baseCurrency: 'USD',
          showInComparison: false,
          comparisonMetrics: {}
        } 
      });
    }
    setIsDialogOpen(true);
  };

  const insertBlogSnippet = (html: string) => {
    setForm(prev => ({
      ...prev,
      body: {
        ...prev.body,
        html: prev.body.html + "\n" + html
      }
    }));
  };

  const BLOG_TOOLBAR = [
    { label: 'H1', icon: Heading1, html: '<h1>Heading 1</h1>' },
    { label: 'H2', icon: Heading2, html: '<h2>Heading 2</h2>' },
    { label: 'H3', icon: Heading3, html: '<h3>Heading 3</h3>' },
    { label: 'Bold', icon: Bold, html: '<b>Bold Text</b>' },
    { label: 'Italic', icon: Italic, html: '<i>Italic Text</i>' },
    { label: 'Quote', icon: Quote, html: '<blockquote>"Professional Insight Mesh"</blockquote>' },
    { label: 'List', icon: ListIcon, html: '<ul>\n  <li>Node 1</li>\n  <li>Node 2</li>\n</ul>' },
    { label: 'Link', icon: LinkIcon, html: '<a href="#" class="accent">Internal Link</a>' },
    { label: 'Button', icon: MousePointer2, html: '<div class="btn-container"><a href="/dashboard" class="btn">Registry Access</a></div>' },
    { label: 'Image', icon: ImageIcon, html: '<figure>\n  <img src="https://picsum.photos/seed/apn/800/400" alt="Technical Discovery">\n  <figcaption>Technical Visualization Node 01</figcaption>\n</figure>' },
    { label: 'Table', icon: TableIcon, html: '<table>\n  <thead>\n    <tr><th>Parameter</th><th>Value</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Latency</td><td>24ms</td></tr>\n  </tbody>\n</table>' }
  ];

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {activeTab === 'HERO' ? 'Hero Architect' : activeTab.replace(/_/g, ' ')}
          </h1>
          <p className="text-muted-foreground text-lg font-medium">Orchestrate the registry nodes for {activeTab}.</p>
        </div>
        {activeTab !== 'HERO' && !activeTab.includes('_PAGE') && !['ABOUT', 'TEAM', 'PRICING_PAGE'].includes(activeTab) && (
          <Button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl">
            <Plus className="w-5 h-5 mr-2" /> Initialize Node
          </Button>
        )}
      </div>

      {activeTab === 'HERO' ? (
        <Card className="border-none glass-card p-10 space-y-10">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <div className="space-y-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Hero Title</Label>
                    <Textarea value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="text-3xl font-black min-h-[120px] rounded-3xl" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Subtitle narrative</Label>
                    <Textarea value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="rounded-2xl" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary CTA</Label>
                       <Input value={heroForm.primaryCtaText} onChange={e => setHeroForm({...heroForm, primaryCtaText: e.target.value})} className="h-11 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Secondary CTA</Label>
                       <Input value={heroForm.secondaryCtaText} onChange={e => setHeroForm({...heroForm, secondaryCtaText: e.target.value})} className="h-11 rounded-xl" />
                    </div>
                 </div>
                 <div className="space-y-4 pt-4 border-t border-border/10">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Animation Protocol</Label>
                    <Select value={heroForm.animationPreset} onValueChange={(v: any) => setHeroForm({...heroForm, animationPreset: v})}>
                       <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                       <SelectContent className="rounded-xl">
                          {HERO_ANIMATIONS.map(anim => (
                             <SelectItem key={anim.id} value={anim.id} className="text-xs font-bold">{anim.name}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <div className="space-y-6">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Live Projection</Label>
                 <div className="aspect-video w-full bg-slate-900 rounded-[3rem] border-4 border-gray-800 shadow-3xl overflow-hidden relative">
                    <HeroAnimation preset={heroForm.animationPreset} speed={heroForm.animationSpeed} />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-12 flex flex-col justify-center">
                       <Badge variant="outline" className="text-white border-white/20 w-fit mb-4">{heroForm.badge}</Badge>
                       <h2 className="text-4xl font-black text-white uppercase whitespace-pre-wrap">{heroForm.title}</h2>
                    </div>
                 </div>
              </div>
           </div>
           <div className="pt-8 border-t border-border/20 flex justify-end">
              <Button onClick={() => handleSaveConfig('hero-configuration', heroForm)} disabled={isProcessing === 'hero-configuration'} className="h-14 px-12 rounded-[2rem] shadow-2xl">
                 {isProcessing === 'hero-configuration' ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />} Stabilize Hero
              </Button>
           </div>
        </Card>
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
           <Table>
              <TableHeader>
                 <TableRow>
                   <TableHead>Identity Node</TableHead>
                   <TableHead>Status</TableHead>
                   <TableHead className="text-center">Order</TableHead>
                   <TableHead className="text-right">Actions</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody>
                 {loadingNodes ? (
                   <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow>
                 ) : catNodes.length === 0 ? (
                   <TableRow><TableCell colSpan={4} className="p-24 text-center opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
                 ) : catNodes.map((n) => (
                   <TableRow key={n.id} className="group hover:bg-primary/[0.02] transition-all">
                      <TableCell>
                         <div className="flex items-center gap-4">
                            <div className={cn(
                               "w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center border group-hover:scale-110 transition-all",
                               n.status === 'published' ? "bg-primary/10 border-primary/20 text-primary" : "bg-secondary/10 border-border/50"
                            )}>
                               {activeTab === 'BLOG' ? <FileText className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
                            </div>
                            <div>
                               <p className="font-black text-sm uppercase tracking-tight">{n.title}</p>
                               <p className="text-[9px] font-mono opacity-40 uppercase tracking-widest">{n.slug}</p>
                            </div>
                         </div>
                      </TableCell>
                      <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                      <TableCell className="text-center"><Badge variant="outline" className="font-mono text-[8px] h-5">{n.displayOrder}</Badge></TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary"><Edit3 className="w-4.5 h-4.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/10"><Trash2 className="w-4.5 h-4.5" /></Button>
                         </div>
                      </TableCell>
                   </TableRow>
                 ))}
              </TableBody>
           </Table>
        </Card>
      )}

      {/* NODE ARCHITECT DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <header className="p-8 md:p-10 border-b border-border/30 bg-secondary/5 flex justify-between items-start shrink-0">
             <div className="space-y-2">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                      {activeTab === 'SERVICE' ? <Zap className="w-6 h-6 text-primary" /> : activeTab === 'PACKAGES' ? <Box className="w-6 h-6 text-primary" /> : activeTab === 'BLOG' ? <FileText className="w-6 h-6 text-primary" /> : <Briefcase className="w-6 h-6 text-primary" />}
                   </div>
                   <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-widest">{activeTab} ARCHITECT</Badge>
                   {lastAutoSave && (
                     <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20 animate-fade-in-up">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span className="text-[7px] font-black uppercase text-green-600">Saved {format(lastAutoSave, 'HH:mm:ss')}</span>
                     </div>
                   )}
                </div>
                <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">
                  {form.title || `Initialize ${activeTab} Node`}
                </DialogTitle>
                <DialogDescription className="font-medium text-lg">Orchestrate a clinical technical {activeTab.toLowerCase()} mesh.</DialogDescription>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-12 w-12"><X className="w-8 h-8" /></Button>
          </header>

          <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="flex-1 flex flex-col overflow-hidden">
             <div className="px-10 border-b border-border/20 bg-background/50 backdrop-blur-md sticky top-0 z-20">
                <TabsList className="bg-transparent h-16 p-0 gap-10">
                   <TabsTrigger value="general" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <Briefcase className="w-4 h-4" /> General Mesh
                   </TabsTrigger>
                   {activeTab === 'PACKAGES' ? (
                     <>
                        <TabsTrigger value="capital" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                           <Banknote className="w-4 h-4" /> Capital Protocol
                        </TabsTrigger>
                        <TabsTrigger value="comparison" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                           <ListTodo className="w-4 h-4" /> Comparison Mesh
                        </TabsTrigger>
                     </>
                   ) : (
                     <TabsTrigger value="content" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                        {activeTab === 'BLOG' ? <Edit3 className="w-4 h-4" /> : <Terminal className="w-4 h-4" />} {activeTab === 'BLOG' ? 'Rich Editor' : 'Technical Content'}
                     </TabsTrigger>
                   )}
                   <TabsTrigger value="media" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <ImageIcon className="w-4 h-4" /> Visual Propagation
                   </TabsTrigger>
                   <TabsTrigger value="seo" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-black uppercase text-[10px] tracking-widest gap-2">
                      <SearchCode className="w-4 h-4" /> Discovery Node (SEO)
                   </TabsTrigger>
                </TabsList>
             </div>

             <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                <TabsContent value="general" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">{activeTab} Name</Label>
                            <Input 
                              placeholder={`e.g. ${activeTab === 'PACKAGES' ? 'Professional V8' : 'Healthcare Vertical'}`}
                              value={form.title} 
                              onChange={e => handleTitleChange(e.target.value)} 
                              className="h-14 text-xl font-black rounded-2xl" 
                            />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Slug</Label>
                            <div className="relative">
                               <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                               <Input 
                                placeholder="url-safe-identifier" 
                                value={form.slug} 
                                onChange={e => setForm({...form, slug: e.target.value})} 
                                className="pl-12 font-mono text-xs h-12 rounded-xl bg-secondary/5" 
                               />
                            </div>
                         </div>

                         {activeTab === 'BLOG' && (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Publish Terminus (Date)</Label>
                                 <Input type="date" value={form.metadata.publishDate} onChange={e => setForm({...form, metadata: { ...form.metadata, publishDate: e.target.value }})} className="h-11 rounded-xl" />
                              </div>
                              <div className="space-y-2">
                                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Author Identity</Label>
                                 <Input value={form.metadata.authorName} onChange={e => setForm({...form, metadata: { ...form.metadata, authorName: e.target.value }})} className="h-11 rounded-xl bg-secondary/5" placeholder="System Author" />
                              </div>
                           </div>
                         )}

                         {activeTab === 'SERVICE' && (
                           <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Category</Label>
                              <Select 
                                value={form.metadata.serviceCategoryId} 
                                onValueChange={v => setForm({...form, metadata: { ...form.metadata, serviceCategoryId: v }})}
                              >
                                 <SelectTrigger className="h-12 rounded-2xl bg-background border-border/50">
                                    <SelectValue placeholder="Link to Discovery Group" />
                                 </SelectTrigger>
                                 <SelectContent className="rounded-xl">
                                    <SelectGroup>
                                       <SelectLabel>Operational Categories</SelectLabel>
                                       {serviceCategories.map((sc: any) => (
                                         <SelectItem key={sc.id} value={sc.id}>{sc.title}</SelectItem>
                                       ))}
                                    </SelectGroup>
                                 </SelectContent>
                              </Select>
                           </div>
                         )}

                         {activeTab === 'PACKAGES' && (
                           <div className="space-y-4 pt-4">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                                <PlusCircle className="w-3 h-3" /> Strategic Segments (Multi-Category)
                              </Label>
                              <div className="flex flex-wrap gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/40">
                                {packageCategories.map(cat => (
                                  <Badge 
                                    key={cat.id}
                                    onClick={() => togglePackageCategory(cat.id)}
                                    variant={form.metadata.packageCategoryIds?.includes(cat.id) ? 'default' : 'outline'}
                                    className="cursor-pointer font-black text-[8px] uppercase px-3 py-1.5 rounded-xl transition-all"
                                  >
                                    {cat.title}
                                  </Badge>
                                ))}
                                {packageCategories.length === 0 && <p className="text-[9px] opacity-40 uppercase font-black px-2">No categories resolved.</p>}
                              </div>
                           </div>
                         )}
                      </div>

                      <div className="space-y-6">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status Protocol</Label>
                            <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                               <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <SelectItem value="draft">DRAFT NODE</SelectItem>
                                  <SelectItem value="published">PUBLISHED LIVE</SelectItem>
                                  <SelectItem value="archived">ARCHIVED</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Sort Order</Label>
                            <Input 
                              type="number" 
                              value={form.displayOrder} 
                              onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} 
                              className="h-12 rounded-xl font-bold"
                            />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Visual Icon</Label>
                            <Select value={form.icon} onValueChange={v => setForm({...form, icon: v})}>
                               <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <div className="grid grid-cols-4 gap-2 p-2">
                                     {(activeTab === 'INDUSTRY' ? INDUSTRY_ICONS : SERVICE_ICONS).map(ic => (
                                       <SelectItem key={ic} value={ic} className="flex items-center justify-center p-2 rounded-lg">{ic}</SelectItem>
                                     ))}
                                  </div>
                               </SelectContent>
                            </Select>
                         </div>
                         {activeTab === 'PACKAGES' && (
                           <div className="flex items-center justify-between p-6 bg-primary/5 rounded-2xl border border-primary/10">
                              <div className="space-y-1">
                                 <Label className="text-sm font-black uppercase tracking-widest">Most Popular</Label>
                                 <p className="text-[9px] text-muted-foreground">Highlight as recommended tier.</p>
                              </div>
                              <Switch checked={form.metadata.isPopular} onCheckedChange={c => setForm({...form, metadata: { ...form.metadata, isPopular: c }})} />
                           </div>
                         )}
                      </div>
                   </div>

                   <div className="space-y-10 pt-10 border-t border-border/10">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description (Grid View)</Label>
                        <Textarea 
                          placeholder="Character-optimized summary for listing grids..." 
                          value={form.description} 
                          onChange={e => setForm({...form, description: e.target.value})} 
                          className="min-h-[100px] rounded-[2rem] text-sm font-medium leading-relaxed p-6"
                        />
                      </div>

                      {activeTab === 'PACKAGES' && (
                        <div className="space-y-6 animate-fade-in-up">
                           <div className="flex justify-between items-center">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                                 <ListTodo className="w-4 h-4" /> Included Features (Repeatable Ledger)
                              </Label>
                              <Button variant="ghost" size="sm" onClick={addFeature} className="text-[9px] font-black uppercase tracking-widest gap-2">
                                 <PlusCircle className="w-3 h-3" /> Add Node
                              </Button>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {form.metadata.features?.map((feat: string, idx: number) => (
                                <div key={idx} className="relative group">
                                   <Input 
                                    placeholder={`Feature Node ${idx + 1}`} 
                                    value={feat} 
                                    onChange={e => updateFeature(idx, e.target.value)} 
                                    className="h-12 rounded-xl pr-12 text-xs font-bold"
                                   />
                                   <button 
                                    onClick={() => removeFeature(idx)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                                   >
                                      <X className="w-3.5 h-3.5" />
                                   </button>
                                </div>
                              ))}
                              {form.metadata.features?.length === 0 && (
                                <div className="col-span-full p-8 text-center border-2 border-dashed border-border/30 rounded-3xl opacity-40">
                                   <p className="text-[10px] font-black uppercase tracking-widest">No features stabilized.</p>
                                </div>
                              )}
                           </div>
                        </div>
                      )}
                   </div>
                </TabsContent>

                <TabsContent value="capital" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-10">
                         <div className="space-y-4">
                            <Label className="text-[11px] font-black uppercase text-primary">Billing Availability</Label>
                            <Select 
                              value={form.metadata.billingAvailability} 
                              onValueChange={v => setForm({...form, metadata: { ...form.metadata, billingAvailability: v }})}
                            >
                               <SelectTrigger className="h-12 rounded-xl bg-secondary/10 border-border/40"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  <SelectItem value="monthly">MONTHLY PROTOCOL ONLY</SelectItem>
                                  <SelectItem value="yearly">YEARLY PROTOCOL ONLY</SelectItem>
                                  <SelectItem value="both">DUAL (MONTHLY & YEARLY)</SelectItem>
                                  <SelectItem value="one_time">ONE-TIME SETTLEMENT</SelectItem>
                                  <SelectItem value="lifetime">LIFETIME ACCESS NODE</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>

                         <div className="space-y-6 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20">
                            <div className="flex items-center gap-3 mb-2">
                               <DollarSign className="w-5 h-5 text-primary" />
                               <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Price Stabilization</h4>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-8">
                               <div className="space-y-2">
                                  <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Monthly Price</Label>
                                  <Input 
                                    type="number" 
                                    placeholder="0.00" 
                                    disabled={form.metadata.billingAvailability === 'yearly'}
                                    value={form.metadata.monthlyPrice} 
                                    onChange={e => setForm({...form, metadata: { ...form.metadata, monthlyPrice: e.target.value }})} 
                                    className="h-11 rounded-xl bg-background" 
                                  />
                               </div>
                               <div className="space-y-2">
                                  <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Yearly Price</Label>
                                  <Input 
                                    type="number" 
                                    placeholder="0.00" 
                                    disabled={form.metadata.billingAvailability === 'monthly'}
                                    value={form.metadata.yearlyPrice} 
                                    onChange={e => setForm({...form, metadata: { ...form.metadata, yearlyPrice: e.target.value }})} 
                                    className="h-11 rounded-xl bg-background" 
                                  />
                               </div>
                               <div className="space-y-2">
                                  <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Monthly Discount (%)</Label>
                                  <Input type="number" placeholder="0" value={form.metadata.monthlyDiscount} onChange={e => setForm({...form, metadata: { ...form.metadata, monthlyDiscount: e.target.value }})} className="h-11 rounded-xl bg-background" />
                               </div>
                               <div className="space-y-2">
                                  <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Yearly Discount (%)</Label>
                                  <Input type="number" placeholder="0" value={form.metadata.yearlyDiscount} onChange={e => setForm({...form, metadata: { ...form.metadata, yearlyDiscount: e.target.value }})} className="h-11 rounded-xl bg-background" />
                               </div>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Primary Currency</Label>
                            <Select value={form.metadata.baseCurrency} onValueChange={v => setForm({...form, metadata: { ...form.metadata, baseCurrency: v }})}>
                               <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                               <SelectContent className="rounded-xl">
                                  {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code} ({c.symbol})</SelectItem>)}
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Call-To-Action Narrative</Label>
                            <Input value={form.metadata.ctaText} onChange={e => setForm({...form, metadata: { ...form.metadata, ctaText: e.target.value }})} className="h-12 rounded-xl" />
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="comparison" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="flex justify-between items-center bg-primary/5 p-8 rounded-[2.5rem] border border-primary/20">
                      <div className="space-y-1">
                         <h3 className="text-xl font-black uppercase tracking-tight">Show in Comparison Table</h3>
                         <p className="text-sm font-medium text-muted-foreground">Select to project this package into the public comparison mesh.</p>
                      </div>
                      <Switch checked={form.metadata.showInComparison} onCheckedChange={c => setForm({...form, metadata: { ...form.metadata, showInComparison: c }})} />
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                         <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Technical Specs</h4>
                         <div className="space-y-4">
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">Technical Page Count</Label>
                               <Input placeholder="e.g. Up to 15" value={form.metadata.comparisonMetrics?.pageCount || ''} onChange={e => updateComparisonMetric('pageCount', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">Technical SEO Mesh</Label>
                               <Input placeholder="e.g. Advanced" value={form.metadata.comparisonMetrics?.seoMesh || ''} onChange={e => updateComparisonMetric('seoMesh', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">CRM / ERP Integration</Label>
                               <Input placeholder="e.g. Standard" value={form.metadata.comparisonMetrics?.crmIntegration || ''} onChange={e => updateComparisonMetric('crmIntegration', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">Security Certification</Label>
                               <Input placeholder="e.g. Premium EV" value={form.metadata.comparisonMetrics?.securityCert || ''} onChange={e => updateComparisonMetric('securityCert', e.target.value)} />
                            </div>
                         </div>
                      </div>
                      <div className="space-y-6">
                         <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Operational Specs</h4>
                         <div className="space-y-4">
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">Support Handshake</Label>
                               <Input placeholder="e.g. 24/7 Direct" value={form.metadata.comparisonMetrics?.supportHandshake || ''} onChange={e => updateComparisonMetric('supportHandshake', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[9px] font-black uppercase opacity-60">E-Commerce Protocol</Label>
                               <Input placeholder="e.g. Enterprise" value={form.metadata.comparisonMetrics?.ecommerceProtocol || ''} onChange={e => updateComparisonMetric('ecommerceProtocol', e.target.value)} />
                            </div>
                            <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl border border-border/50">
                               <Label className="text-[10px] font-black uppercase">Responsive Engineering</Label>
                               <Switch checked={form.metadata.comparisonMetrics?.isResponsive} onCheckedChange={c => updateComparisonMetric('isResponsive', c)} />
                            </div>
                            <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl border border-border/50">
                               <Label className="text-[10px] font-black uppercase">Registry Access</Label>
                               <Switch checked={form.metadata.comparisonMetrics?.hasRegistryAccess} onCheckedChange={c => updateComparisonMetric('hasRegistryAccess', c)} />
                            </div>
                         </div>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="content" className="mt-0 h-full animate-fade-in-up">
                   <div className="flex flex-col h-full border-2 border-border/40 rounded-[2.5rem] overflow-hidden bg-gray-950">
                      <header className="p-4 px-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <Terminal className="w-4 h-4 text-primary" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-white/60">
                              {activeTab === 'BLOG' ? 'Narrative Architect' : 'Technical Payload Architect (HTML)'}
                            </span>
                         </div>
                         <div className="flex items-center gap-4">
                            {activeTab === 'BLOG' && (
                              <div className="flex bg-gray-900 rounded-lg p-1 border border-white/10 mr-4">
                                <button onClick={() => setActiveEditorMode('visual')} className={cn("px-3 py-1 rounded text-[8px] font-black uppercase", activeEditorMode === 'visual' ? "bg-primary text-white" : "text-gray-500 hover:text-white")}>Visual</button>
                                <button onClick={() => setActiveEditorMode('code')} className={cn("px-3 py-1 rounded text-[8px] font-black uppercase", activeEditorMode === 'code' ? "bg-primary text-white" : "text-gray-500 hover:text-white")}>HTML</button>
                              </div>
                            )}
                            <Badge variant="outline" className="text-[7px] font-mono text-white/40 border-white/10 uppercase">MIME: text/html</Badge>
                         </div>
                      </header>

                      {activeTab === 'BLOG' && activeEditorMode === 'visual' && (
                        <div className="bg-gray-900 border-b border-white/5 p-2 flex flex-wrap gap-1 px-8">
                           {BLOG_TOOLBAR.map(tool => (
                             <button key={tool.label} onClick={() => insertBlogSnippet(tool.html)} className="p-2 hover:bg-white/10 rounded-lg text-white/60 transition-all flex items-center gap-2">
                                <tool.icon className="w-4 h-4" />
                             </button>
                           ))}
                           <div className="w-[1px] h-6 bg-white/10 mx-2 self-center" />
                           <button className="p-2 hover:bg-white/10 rounded-lg text-white/60"><Undo2 className="w-4 h-4" /></button>
                           <button className="p-2 hover:bg-white/10 rounded-lg text-white/60"><Redo2 className="w-4 h-4" /></button>
                        </div>
                      )}

                      <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                         <Editor
                           value={form.body.html}
                           onValueChange={code => setForm(prev => ({ ...prev, body: { ...prev.body, html: code } }))}
                           highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                           padding={0}
                           className="font-mono text-sm leading-relaxed text-gray-300"
                           textareaClassName="focus:outline-none"
                           style={{ fontFamily: '"Source Code Pro", monospace', minHeight: '100%' }}
                         />
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="media" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">{activeTab === 'BLOG' ? 'Featured Image' : 'Primary Discovery Image'}</Label>
                         <div className="flex flex-col gap-6 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 items-center text-center">
                            <div className="relative w-48 aspect-video bg-background rounded-2xl overflow-hidden border-2 border-border/50 shadow-inner flex items-center justify-center">
                               {form.image ? (
                                 <Image src={form.image} alt="" fill className="object-cover" unoptimized />
                               ) : (
                                 <ImageIcon className="w-12 h-12 text-muted-foreground/20" />
                               )}
                               {uploadProgress > 0 && (
                                 <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                    <span className="text-[8px] font-black">{Math.round(uploadProgress)}%</span>
                                 </div>
                               )}
                            </div>
                            <Button onClick={() => featuredImageRef.current?.click()} variant="outline" className="rounded-xl h-11 px-8 font-black uppercase text-[10px] tracking-widest">
                               <Upload className="w-4 h-4 mr-2" /> Upload Asset
                            </Button>
                            <input type="file" ref={featuredImageRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'image')} />
                         </div>
                      </div>
                      <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50 flex flex-col justify-center gap-4">
                         <div className="flex items-center gap-3">
                            <Info className="w-6 h-6 text-primary" />
                            <p className="text-sm font-black uppercase tracking-tight">Technical Assets</p>
                         </div>
                         <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                            Upload a high-fidelity visual representing the {activeTab.toLowerCase()}. Asset will be optimized to WebP mesh automatically.
                         </p>
                      </div>
                   </div>
                </TabsContent>

                <TabsContent value="seo" className="mt-0 space-y-12 animate-fade-in-up">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Title (SEO)</Label>
                            <Input 
                              placeholder="Title as seen in Search Mesh..." 
                              value={form.seo.title} 
                              onChange={e => setForm({...form, seo: { ...form.seo, title: e.target.value }})} 
                              className="h-12 rounded-xl"
                            />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Narrative (Description)</Label>
                            <Textarea 
                              placeholder="Search result snippet..." 
                              value={form.seo.description} 
                              onChange={e => setForm({...form, seo: { ...form.seo, description: e.target.value }})} 
                              className="min-h-[100px] rounded-2xl text-xs font-medium"
                            />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">OpenGraph Image Node</Label>
                            <div className="flex items-center gap-4 p-6 bg-secondary/5 rounded-2xl border border-border/50">
                               <div className="relative w-16 h-16 bg-background rounded-xl overflow-hidden border border-border/50 flex items-center justify-center shrink-0">
                                  {form.seo.ogImage ? <Image src={form.seo.ogImage} alt="" fill className="object-cover" unoptimized /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                               </div>
                               <div className="flex-1 space-y-2">
                                  <Input placeholder="URL or leave empty for default" value={form.seo.ogImage} onChange={e => setForm({...form, seo: { ...form.seo, ogImage: e.target.value }})} className="h-10 text-[10px]" />
                                  <Button size="sm" variant="outline" onClick={() => ogImageInputRef.current?.click()} className="h-8 rounded-lg text-[9px] uppercase font-black"><Upload className="w-3 h-3 mr-2" /> Upload OG</Button>
                                  <input type="file" ref={ogImageInputRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'seo.ogImage')} />
                               </div>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-8">
                         <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Canonical Mesh Node (URL)</Label>
                            <div className="relative">
                               <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                               <Input 
                                placeholder="https://www.apnwebworks.ca/..." 
                                value={form.seo.canonicalUrl} 
                                onChange={e => setForm({...form, seo: { ...form.seo, canonicalUrl: e.target.value }})} 
                                className="pl-12 h-12 rounded-xl text-xs"
                               />
                            </div>
                         </div>
                         <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                            <div className="space-y-1">
                               <p className="text-sm font-black uppercase tracking-widest">Robots Registry</p>
                               <p className="text-[9px] font-medium text-muted-foreground uppercase">Allow search crawlers to index this node.</p>
                            </div>
                            <Switch checked={form.seo.robotsIndex} onCheckedChange={c => setForm({...form, seo: { ...form.seo, robotsIndex: c }})} />
                         </div>
                      </div>
                   </div>
                </TabsContent>
             </div>
          </Tabs>

          <DialogFooter className="p-8 md:p-10 border-t border-border/30 bg-secondary/5 shrink-0">
             <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-3 text-muted-foreground opacity-60">
                   <ShieldCheck className="w-4 h-4" />
                   <span className="text-[8px] font-black uppercase tracking-[0.4em]">Registry Handshake Active</span>
                </div>
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="px-10 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-border/50">Abort</Button>
                   <Button onClick={handleSaveNode} disabled={isProcessing !== null || !form.title || !form.slug} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                      {isProcessing === 'save_node' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} 
                      Stabilize {activeTab}
                   </Button>
                </div>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
