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
  MousePointer2,
  ListPlus,
  HelpCircle,
  Check,
  BarChart3,
  Building2,
  Lock,
  BadgeAlert,
  ClipboardList,
  Mail,
  ShoppingCart,
  TriangleAlert,
  Cloud,
  LayoutGrid,
  Stethoscope,
  Home,
  Factory,
  Bed,
  Utensils,
  Truck,
  Landmark,
  Flower2,
  HeartPulse,
  MessageSquare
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
import { stabilizeManagedNode, purgeManagedNode, saveContentVersion } from '@/app/actions/cms-management';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { db, storage } from '@/core/firebase/client';
import { collection, serverTimestamp, where, orderBy, setDoc, doc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { HeroAnimation } from '@/components/sections/hero-animations';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory, BillingAvailability, PricingMode } from '@/types/domain';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const REQUIREMENT_ICONS = [
  { id: 'Building2', icon: Building2, label: 'Business' },
  { id: 'FileText', icon: FileText, label: 'Content' },
  { id: 'ImageIcon', icon: ImageIcon, label: 'Images' },
  { id: 'ListTodo', icon: ListTodo, label: 'Features' },
  { id: 'Palette', icon: Palette, label: 'Design' },
  { id: 'Mail', icon: Mail, label: 'Contact' },
  { id: 'Globe', icon: Globe, label: 'Domain' },
  { id: 'ShoppingCart', icon: ShoppingCart, label: 'Commerce' },
  { id: 'Layers', icon: Layers, label: 'References' },
  { id: 'Lock', icon: Lock, label: 'Access' },
  { id: 'BadgeCheck', icon: BadgeCheck, label: 'Verify' },
];

const BLOCK_TYPES = [
  { id: 'HERO', label: 'Hero Section', icon: Rocket, desc: 'Primary landing node with title and CTA.' },
  { id: 'TEXT', label: 'Rich Text Node', icon: FileText, desc: 'Editorial content and narratives.' },
  { id: 'CTA', label: 'Action Bar (CTA)', icon: MousePointer2, desc: 'Secondary conversion points.' },
  { id: 'FEATURES', label: 'Feature Grid', icon: Layers, desc: 'Capability and technical specs mesh.' },
  { id: 'STATS', label: 'Telemetry (Stats)', icon: BarChart3, desc: 'Operational metrics and data points.' },
  { id: 'FAQ', label: 'FAQ Registry', icon: HelpCircle, desc: 'Question and answer stabilization.' },
  { id: 'LOGOS', label: 'Logo Marquee', icon: Globe, desc: 'Partner and technology strip.' },
  { id: 'TESTIMONIALS', label: 'Reputation Mesh', icon: Star, desc: 'Client success narratives.' },
  { id: 'CUSTOM', label: 'Custom Payload', icon: Code, desc: 'Bespoke HTML/CSS orchestration.' },
];

const ONBOARDING_KEYS = [
  { id: 'business_info', label: 'Business Profile' },
  { id: 'branding_assets', label: 'Brand Assets' },
  { id: 'infrastructure', label: 'Site Status (Domain/Host)' },
  { id: 'required_access', label: 'Login Access' },
  { id: 'content', label: 'Site Content' },
  { id: 'requirements', label: 'Project Check' },
  { id: 'technical_specs', label: 'Technical Specs' },
  { id: 'legal_docs', label: 'Legal Handshake' },
];

const BILLING_MODELS: { id: BillingAvailability; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'both', label: 'Monthly & Yearly' },
  { id: 'one_time', label: 'One Time' },
  { id: 'lifetime', label: 'Lifetime' },
];

const SERVICE_ICONS = [
  { id: 'Globe', icon: Globe },
  { id: 'Smartphone', icon: Smartphone },
  { id: 'BarChart3', icon: BarChart3 },
  { id: 'Monitor', icon: Monitor },
  { id: 'LayoutGrid', icon: LayoutGrid },
  { id: 'Cloud', icon: Cloud },
  { id: 'ShoppingCart', icon: ShoppingCart },
  { id: 'Palette', icon: Palette },
  { id: 'Search', icon: Search },
  { id: 'RefreshCcw', icon: RefreshCcw },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Megaphone', icon: Megaphone },
  { id: 'Cpu', icon: Cpu },
  { id: 'Layers', icon: Layers },
  { id: 'MessageSquare', icon: MessageSquare },
  { id: 'FileText', icon: FileText },
  { id: 'Zap', icon: Zap },
  { id: 'Target', icon: Target },
  { id: 'Lightbulb', icon: Lightbulb }
];

const INDUSTRY_ICONS = [
  { id: 'Briefcase', icon: Briefcase },
  { id: 'Building2', icon: Building2 },
  { id: 'Stethoscope', icon: Stethoscope },
  { id: 'Home', icon: Home },
  { id: 'ShoppingCart', icon: ShoppingCart },
  { id: 'Factory', icon: Factory },
  { id: 'GraduationCap', icon: GraduationCap },
  { id: 'Bed', icon: Bed },
  { id: 'Utensils', icon: Utensils },
  { id: 'Truck', icon: Truck },
  { id: 'Cpu', icon: Cpu },
  { id: 'Zap', icon: Zap },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'HeartPulse', icon: HeartPulse },
  { id: 'Scale', icon: Scale },
  { id: 'Landmark', icon: Landmark },
  { id: 'Flower2', icon: Flower2 }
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
  const [activeFormTab, setActiveFormTab] = useState('general');
  const [activeEditorMode, setActiveEditorMode] = useState<'visual' | 'code'>('visual');
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const featuredImageRef = useRef<HTMLInputElement>(null);
  const ogImageInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  // --- MEDIA RELIABILITY MESH ---
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [uploadProgressMesh, setUploadProgressMesh] = useState<Record<string, number>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      authorUid: '', authorName: '', publishDate: format(new Date(), 'yyyy-MM-dd'),
      tags: [], blogCategory: '', serviceCategoryId: '', packageCategoryIds: [],
      basePrice: '', features: [], additionalMedia: [], billingAvailability: 'both',
      pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
      monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
      showInComparison: false, comparisonMetrics: {}, ctaText: 'Initialize Discovery',
      pageAssignment: 'NONE', blockType: 'HERO', blockData: {},
      showcaseProjectId: '', liveUrl: '', caseStudyUrl: '',
      onboardingKey: '', instructionalNarrative: '', isMandatory: true, dataType: 'TEXT'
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
  const { data: projects } = useQueryMesh<any>('projects', [where('isDeleted', '==', false)], 500);
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');

  const [heroForm, setHeroForm] = useState({
    badge: "Operational Intelligence Mesh V8.0",
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol", primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective", secondaryCtaLink: "/team",
    animationPreset: "BRAND_VISUAL" as HeroAnimationPreset,
    animationSpeed: 1.0, animationScale: 1.0, isVisible: true, customCanvasCode: ''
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

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm(prev => ({ ...prev, title, slug: prev.slug.startsWith('new-node-') || !prev.slug ? slug : prev.slug }));
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;

    const previewUrl = URL.createObjectURL(file);
    setLocalPreviews(prev => ({ ...prev, [path]: previewUrl }));
    setUploadProgressMesh(prev => ({ ...prev, [path]: 1 }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const storagePath = `cms/${activeTab}/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi, '_')}.webp`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed', 
        (snap) => setUploadProgressMesh(prev => ({ ...prev, [path]: (snap.bytesTransferred / snap.totalBytes) * 100 })),
        (err) => { setUploadErrors(prev => ({ ...prev, [path]: err.message })); setUploadProgressMesh(prev => ({ ...prev, [path]: 0 })); },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgressMesh(prev => ({ ...prev, [path]: 0 }));
          if (path === 'image') setForm(prev => ({ ...prev, image: url }));
          else if (path.startsWith('metadata.')) setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [path.split('.')[1]]: url } }));
          else if (path.startsWith('seo.')) setForm(prev => ({ ...prev, seo: { ...prev.seo, [path.split('.')[1] as any]: url } }));
          toast({ title: 'Media Stabilized' });
        }
      );
    } catch (err: any) { setUploadErrors(prev => ({ ...prev, [path]: err.message })); }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const res = await stabilizeManagedNode({ ...form, id: selectedNode?.id });
      if (res.success) { toast({ title: "Node Synchronized" }); setIsDialogOpen(false); }
    } finally { setIsProcessing(null); }
  };

  const openNodeDialog = (node: any = null) => {
    setActiveFormTab('general');
    if (node) {
      setSelectedNode(node);
      setForm({ ...node, body: node.body || { html: '', css: '' }, metadata: node.metadata || {} });
    } else {
      setSelectedNode(null);
      setForm({
        title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        toolCategory: 'Frontend', status: 'draft', displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: { authorUid: user?.uid, authorName: user?.displayName, publishDate: format(new Date(), 'yyyy-MM-dd') } as any
      });
    }
    setIsDialogOpen(true);
  };

  const BLOG_TOOLBAR = [
    { label: 'H1', icon: Heading1, html: '<h1>Title</h1>' },
    { label: 'Bold', icon: Bold, html: '<b>Text</b>' },
    { label: 'List', icon: ListIcon, html: '<ul><li>Item</li></ul>' }
  ];

  if (!permissionsLoaded) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {activeTab.replace(/_/g, ' ')}
          </h1>
        </div>
        {!activeTab.includes('_PAGE') && (
          <Button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-2">
            <Plus className="w-5 h-5" /> Initialize Node
          </Button>
        )}
      </div>

      <Card className="border-none glass-card overflow-hidden shadow-2xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Identity Node</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadingNodes ? <TableRow><TableCell colSpan={3} className="text-center p-12"><Loader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow> : 
             catNodes.map(n => (
              <TableRow key={n.id}>
                <TableCell><p className="font-bold">{n.title}</p><p className="text-[10px] font-mono opacity-60 uppercase">{n.slug}</p></TableCell>
                <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                <TableCell className="text-right">
                   <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)}><Edit3 className="w-4 h-4" /></Button>
                   <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh]">
           <header className="p-8 border-b bg-secondary/5 flex justify-between items-center">
              <div className="space-y-1">
                 <Badge variant="outline" className="uppercase font-black text-primary border-primary/20">{activeTab}</Badge>
                 <DialogTitle className="text-3xl font-black uppercase">{form.title || 'New Node'}</DialogTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}><X className="w-6 h-6" /></Button>
           </header>
           
           <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="flex-1 flex flex-col overflow-hidden">
              <TabsList className="bg-background/50 border-b rounded-none h-14 px-8 gap-8">
                 <TabsTrigger value="general" className="font-black uppercase text-[10px]">General</TabsTrigger>
                 {(activeTab === 'SERVICE' || activeTab === 'PACKAGES') && <TabsTrigger value="relations" className="font-black uppercase text-[10px]">Relations</TabsTrigger>}
                 {activeTab === 'BLOCK' && <TabsTrigger value="block" className="font-black uppercase text-[10px]">Block Mesh</TabsTrigger>}
                 <TabsTrigger value="content" className="font-black uppercase text-[10px]">Content</TabsTrigger>
                 <TabsTrigger value="seo" className="font-black uppercase text-[10px]">SEO</TabsTrigger>
              </TabsList>

              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                 <TabsContent value="general" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label><Input value={form.title} onChange={e => handleTitleChange(e.target.value)} /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label><Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" /></div>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
                 </TabsContent>

                 <TabsContent value="relations" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="p-8 bg-secondary/5 rounded-3xl border border-border/50">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Service Category</Label>
                          <Select value={form.metadata.serviceCategoryId} onValueChange={v => setForm({...form, metadata: {...form.metadata, serviceCategoryId: v}})}>
                             <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Category" /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                {serviceCategories.map((sc: any) => <SelectItem key={sc.id} value={sc.id}>{sc.title}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="content" className="h-full mt-0 animate-fade-in-up">
                    <div className="flex flex-col h-full border-2 rounded-[2rem] overflow-hidden bg-gray-950">
                       <header className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase text-white/40">HTML Payload</span>
                       </header>
                       <div className="flex-1 overflow-y-auto p-8">
                          <Editor
                             value={form.body.html}
                             onValueChange={code => setForm({...form, body: {...form.body, html: code}})}
                             highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                             padding={0}
                             className="font-mono text-sm text-gray-300 h-full"
                             textareaClassName="focus:outline-none"
                          />
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="seo" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Meta Title</Label><Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} /></div>
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Meta Description</Label><Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} /></div>
                       </div>
                    </div>
                 </TabsContent>
              </div>
           </Tabs>

           <DialogFooter className="p-8 border-t bg-secondary/5 shrink-0">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-8 h-12">Cancel</Button>
              <Button onClick={handleSaveNode} disabled={isProcessing === 'save_node'} className="px-12 rounded-[2rem] h-14 font-black uppercase text-xs tracking-widest shadow-2xl">
                 {isProcessing === 'save_node' ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
