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
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, ToolCategory, BillingAvailability } from '@/types/domain';
import { where, orderBy } from 'firebase/firestore';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const BLOCK_TYPES = [
  { id: 'HERO', label: 'Hero Section', icon: Rocket, desc: 'Primary landing node with title and CTA.' },
  { id: 'TEXT', label: 'Rich Text Node', icon: FileText, desc: 'Editorial content and narratives.' },
  { id: 'CTA', label: 'Action Bar (CTA)', icon: MousePointer2, desc: 'Secondary conversion points.' },
  { id: 'FEATURES', label: 'Feature Grid', icon: Layers, desc: 'Capability and technical specs mesh.' },
  { id: 'STATS', label: 'Telemetry (Stats)', icon: BarChart3, desc: 'Operational metrics and data points.' },
  { id: 'LOGOS', label: 'Logo Marquee', icon: Globe, desc: 'Partner and technology strip.' },
  { id: 'CUSTOM', label: 'Custom Payload', icon: Code, desc: 'Bespoke HTML/CSS orchestration.' },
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

const ICON_MAP: Record<string, any> = {
  ...Object.fromEntries(SERVICE_ICONS.map(i => [i.id, i.icon])),
  ...Object.fromEntries(INDUSTRY_ICONS.map(i => [i.id, i.icon])),
  Cpu, Layers, Database, Briefcase, MessageSquare, Layout, FileText, Zap, ShieldCheck, Target, Lightbulb, Rocket, MousePointer2
};

const ONBOARDING_KEYS = [
  { id: 'business_info', label: 'Business Profile' },
  { id: 'branding_assets', label: 'Brand Assets' },
  { id: 'infrastructure', label: 'Site Status (Domain/Host)' },
  { id: 'required_access', label: 'Login Access' },
  { id: 'content', label: 'Site Content' },
  { id: 'requirements', label: 'Project Check' },
];

const BILLING_MODELS: { id: BillingAvailability; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'both', label: 'Monthly & Yearly' },
  { id: 'one_time', label: 'One Time' },
  { id: 'lifetime', label: 'Lifetime' },
];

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const [uploadProgressMesh, setUploadProgressMesh] = useState<Record<string, number>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState<any>({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      tags: [], serviceCategoryId: '', packageCategoryIds: [],
      basePrice: '', features: [], billingAvailability: 'both',
      pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
      monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
      showInComparison: false, ctaText: 'Initialize Discovery',
      pageAssignment: 'NONE', blockType: 'HERO',
      onboardingKey: '', instructionalNarrative: '', isMandatory: true
    }
  });

  const constraints = useMemo(() => [
    where('category', '==', activeTab === 'HERO' ? 'SYSTEM' : activeTab),
    orderBy('isDeleted', 'asc'),
    orderBy('displayOrder', 'asc')
  ], [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: serviceCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE_CATEGORY'), where('status', '==', 'published')], 100);
  const { data: packageCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'PACKAGE_CATEGORY'), where('status', '==', 'published')], 100);

  const handleTitleChange = (title: string) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm((prev: any) => ({ ...prev, title, slug: prev.slug === '' ? slug : prev.slug }));
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;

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
          if (path === 'image') setForm((prev: any) => ({ ...prev, image: url }));
          else if (path.startsWith('seo.')) setForm((prev: any) => ({ ...prev, seo: { ...prev.seo, [path.split('.')[1]]: url } }));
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

  const handlePurge = async (id: string) => {
    if (!confirm('Permanent removal?')) return;
    setIsProcessing(id);
    try {
      const res = await purgeManagedNode(id);
      if (res.success) toast({ title: "Node Purged" });
    } finally { setIsProcessing(null); }
  };

  const openNodeDialog = (node: any = null) => {
    setActiveFormTab('general');
    if (node) {
      setSelectedNode(node);
      setForm({ ...node, body: node.body || { html: '', css: '' }, metadata: node.metadata || {}, seo: node.seo || { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true } });
    } else {
      setSelectedNode(null);
      setForm({
        title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        status: 'draft', displayOrder: 0, icon: 'Zap', image: '', isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: { serviceCategoryId: '', packageCategoryIds: [], basePrice: '', features: [], billingAvailability: 'both' } as any
      });
    }
    setIsDialogOpen(true);
  };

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
                   <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="rounded-xl"><Edit3 className="w-4 h-4" /></Button>
                   <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="text-destructive rounded-xl"><Trash2 className="w-4 h-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {!loadingNodes && catNodes.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center p-24 text-muted-foreground opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
            )}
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
              <TabsList className="bg-background/50 border-b rounded-none h-14 px-8 gap-8 shrink-0">
                 <TabsTrigger value="general" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">General</TabsTrigger>
                 {(activeTab === 'SERVICE' || activeTab === 'PACKAGES') && <TabsTrigger value="relations" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Relations</TabsTrigger>}
                 {activeTab === 'BLOCK' && <TabsTrigger value="block" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Block Mesh</TabsTrigger>}
                 <TabsTrigger value="content" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Content</TabsTrigger>
                 <TabsTrigger value="seo" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">SEO</TabsTrigger>
              </TabsList>

              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                 <TabsContent value="general" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label><Input value={form.title} onChange={e => handleTitleChange(e.target.value)} /></div>
                       <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label><Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" /></div>
                    </div>
                    
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px]" /></div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lifecycle Status</Label>
                          <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                             <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-xl">
                                <SelectItem value="draft">DRAFT</SelectItem>
                                <SelectItem value="published">PUBLISHED</SelectItem>
                                <SelectItem value="archived">ARCHIVED</SelectItem>
                             </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Rank</Label>
                          <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} />
                       </div>
                    </div>

                    <div className="space-y-4">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Visual (Icon)</Label>
                       <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-10 gap-3 p-6 bg-secondary/5 rounded-3xl border border-border/50">
                          {(activeTab === 'INDUSTRY' ? INDUSTRY_ICONS : SERVICE_ICONS).map(icon => (
                            <button
                              key={icon.id}
                              onClick={() => setForm({...form, icon: icon.id})}
                              className={cn(
                                "aspect-square rounded-xl border flex items-center justify-center transition-all",
                                form.icon === icon.id ? "bg-primary border-primary text-white shadow-lg" : "bg-background border-border/50 text-muted-foreground hover:border-primary/20"
                              )}
                            >
                               <icon.icon className="w-5 h-5" />
                            </button>
                          ))}
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="relations" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Layers className="w-6 h-6 text-primary" /> Relationship Mesh</h3>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {activeTab === 'SERVICE' && (
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Parent Service Category</Label>
                              <Select value={form.metadata.serviceCategoryId} onValueChange={v => setForm({...form, metadata: {...form.metadata, serviceCategoryId: v}})}>
                                <SelectTrigger className="h-12 rounded-xl bg-background"><SelectValue placeholder="Select Category" /></SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    {serviceCategories.map((sc: any) => <SelectItem key={sc.id} value={sc.id}>{sc.title}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {activeTab === 'PACKAGES' && (
                             <div className="space-y-2">
                               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Parent Package Category</Label>
                               <div className="flex flex-wrap gap-2 p-4 bg-background rounded-2xl border border-border/50">
                                  {packageCategories.map((pc: any) => (
                                    <Badge 
                                      key={pc.id}
                                      onClick={() => {
                                        const current = form.metadata.packageCategoryIds || [];
                                        const updated = current.includes(pc.id) ? current.filter((id: string) => id !== pc.id) : [...current, pc.id];
                                        setForm({...form, metadata: {...form.metadata, packageCategoryIds: updated}});
                                      }}
                                      variant={form.metadata.packageCategoryIds?.includes(pc.id) ? 'default' : 'outline'}
                                      className="cursor-pointer font-black text-[8px] px-3 py-1"
                                    >
                                      {pc.title.toUpperCase()}
                                    </Badge>
                                  ))}
                               </div>
                             </div>
                          )}
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="block" className="space-y-8 mt-0 animate-fade-in-up">
                    <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Block Type Blueprint</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                             {BLOCK_TYPES.map(type => (
                               <button 
                                key={type.id}
                                onClick={() => setForm({...form, metadata: {...form.metadata, blockType: type.id}})}
                                className={cn(
                                  "flex items-start gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                                  form.metadata.blockType === type.id ? "bg-primary/5 border-primary" : "bg-background border-transparent hover:border-primary/20"
                                )}
                               >
                                  <div className={cn("p-2 rounded-xl", form.metadata.blockType === type.id ? "bg-primary text-white" : "bg-secondary text-primary")}><type.icon className="w-5 h-5" /></div>
                                  <div className="min-w-0">
                                     <p className="text-[10px] font-black uppercase leading-tight">{type.label}</p>
                                     <p className="text-[8px] font-medium text-muted-foreground uppercase mt-1 leading-snug">{type.desc}</p>
                                  </div>
                               </button>
                             ))}
                          </div>
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="content" className="h-full mt-0 animate-fade-in-up">
                    <div className="flex flex-col h-full border-2 rounded-[2rem] overflow-hidden bg-gray-950">
                       <header className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase text-white/40">HTML Payload Mesh</span>
                          <div className="flex gap-2">
                             <Button variant="ghost" size="sm" onClick={() => setForm({...form, body: {...form.body, html: DEFAULT_HTML_BLUEPRINT}})} className="text-[8px] font-black uppercase text-primary hover:bg-primary/10">Insert Boilerplate</Button>
                          </div>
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
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Title</Label><Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} /></div>
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Description</Label><Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} /></div>
                       </div>
                    </div>
                 </TabsContent>
              </div>
           </Tabs>

           <DialogFooter className="p-8 border-t bg-secondary/5 shrink-0">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-8 h-12">Cancel</Button>
              <Button onClick={handleSaveNode} disabled={isProcessing === 'save_node'} className="px-16 rounded-[2rem] h-14 font-black uppercase text-xs tracking-widest shadow-2xl bg-primary">
                 {isProcessing === 'save_node' ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const DEFAULT_HTML_BLUEPRINT = `<!-- APN Technical Blueprint -->
<section class="apn-discovery-mesh py-12">
  <div class="max-w-4xl mx-auto space-y-6">
    <h2 class="text-3xl font-black uppercase tracking-tight">Technical Specification</h2>
    <p class="text-lg font-medium leading-relaxed opacity-80">
      Establish technical objectives and delivery protocols.
    </p>
  </div>
</section>`;
