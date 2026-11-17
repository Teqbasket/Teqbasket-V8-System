'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FileText, Plus, Search, Edit3, Layout, Zap, Loader2, Globe, Briefcase, FileCode, Code, Cpu, Lightbulb, Binary, 
  Link as LinkIcon, Eye, ImageIcon, Sparkles, Save, Rocket, BadgeCheck, X, RefreshCcw, Upload, Layers, Move, 
  Package as PackageIcon, ChevronRight, SearchCode, ShieldAlert, ArrowRight, Terminal, Database, Smartphone, Trash2, 
  ListOrdered, CheckCircle2, PlusCircle, Star, DollarSign, Share2, Banknote, Box, LayoutTemplate, Monitor, 
  LayoutDashboard, AtSign, AlertCircle, RotateCcw, Tags as TagsIcon, GraduationCap, Paintbrush, ArrowLeft, Heart, 
  Target, Trophy, ShieldCheck, Play, Users, Scale, TrendingUp, Headset, Megaphone, Palette, History, 
  Phone, ListTodo, ExternalLink, Info, CreditCard, Type, Bold, Italic, Underline, List as ListIcon, AlignLeft, 
  AlignCenter, AlignRight, Heading1, Heading2, Heading3, Undo2, Redo2, Table as TableIcon, MousePointer2, ListPlus, 
  HelpCircle, Check, BarChart3, Building2, Lock, BadgeAlert, ClipboardList, Mail, ShoppingCart, TriangleAlert, Cloud, 
  LayoutGrid, Stethoscope, Home, Factory, Bed, Utensils, Truck, Landmark, Flower2, HeartPulse, MessageSquare,
  Copy
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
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

interface CMSCategoryManagerProps {
  category: ManagedCategory | 'HERO';
}

export function CMSCategoryManager({ category: activeTab }: CMSCategoryManagerProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFormTab, setActiveFormTab] = useState('general');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const [uploadProgressMesh, setUploadProgressMesh] = useState<Record<string, number>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  
  const [form, setForm] = useState<any>({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Zap', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: [] as string[], canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      tags: [], serviceCategoryId: '', packageCategoryIds: [],
      basePrice: '', features: [], billingAvailability: 'both',
      pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
      monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
      showInComparison: false, ctaText: 'Initialize Discovery',
      pageAssignment: 'NONE', blockType: 'HERO',
      onboardingKey: '', instructionalNarrative: '', isMandatory: true,
      projectType: '', projectFocus: '', liveUrl: '', tagline: '', tools: [], customTools: []
    }
  });

  const constraints = useMemo(() => [
    where('category', '==', activeTab === 'HERO' ? 'SYSTEM' : activeTab),
    where('isDeleted', '==', false),
    orderBy('displayOrder', 'asc')
  ], [activeTab]);

  const { data: catNodes, loading: loadingNodes, error: queryError } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: serviceCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'SERVICE_CATEGORY'), where('isDeleted', '==', false), where('status', '==', 'published')], 100);
  const { data: packageCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'PACKAGE_CATEGORY'), where('isDeleted', '==', false), where('status', '==', 'published')], 100);
  const { data: technologies } = useQueryMesh<any>('managed_content', [where('category', '==', 'TECHNOLOGY'), where('isDeleted', '==', false), where('status', '==', 'published')], 100);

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
      const timestamp = Date.now();
      const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `cms/${activeTab}/${timestamp}_${baseName}.webp`;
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
      const payload: any = {
        title: form.title,
        slug: form.slug,
        description: form.description || '',
        category: form.category,
        status: form.status,
        displayOrder: form.displayOrder || 0,
        icon: form.icon || 'Zap',
        image: form.image || '',
        websiteUrl: form.websiteUrl || '',
        isPublic: form.isPublic ?? true,
        seo: { ...form.seo },
        body: { ...form.body },
        metadata: { ...form.metadata }
      };

      const res = await stabilizeManagedNode({ ...payload, id: selectedNode?.id });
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
      setForm({ 
        title: node.title || '',
        slug: node.slug || '',
        description: node.description || '',
        category: node.category || (activeTab === 'HERO' ? 'SYSTEM' : activeTab),
        status: node.status || 'draft',
        displayOrder: node.displayOrder || 0,
        icon: node.icon || 'Zap',
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        isPublic: node.isPublic ?? true,
        body: node.body || { html: '', css: '' }, 
        metadata: {
          tags: node.metadata?.tags || [],
          serviceCategoryId: node.metadata?.serviceCategoryId || '',
          packageCategoryIds: node.metadata?.packageCategoryIds || [],
          basePrice: node.metadata?.basePrice?.toString() || '',
          features: node.metadata?.features || [],
          billingAvailability: node.metadata?.billingAvailability || 'both',
          pricingMode: node.metadata?.pricingMode || 'AUTO_CONVERSION',
          monthlyPrice: node.metadata?.monthlyPrice?.toString() || '',
          yearlyPrice: node.metadata?.yearlyPrice?.toString() || '',
          monthlyDiscount: node.metadata?.monthlyDiscount?.toString() || '',
          yearlyDiscount: node.metadata?.yearlyDiscount?.toString() || '',
          baseCurrency: node.metadata?.baseCurrency || 'USD',
          showInComparison: node.metadata?.showInComparison || false,
          ctaText: node.metadata?.ctaText || 'Initialize Discovery',
          pageAssignment: node.metadata?.pageAssignment || 'NONE',
          blockType: node.metadata?.blockType || 'HERO',
          onboardingKey: node.metadata?.onboardingKey || '',
          instructionalNarrative: node.metadata?.instructionalNarrative || '',
          isMandatory: node.metadata?.isMandatory ?? true,
          projectType: node.metadata?.projectType || '',
          projectFocus: node.metadata?.projectFocus || '',
          liveUrl: node.metadata?.liveUrl || '',
          tagline: node.metadata?.tagline || '',
          tools: node.metadata?.tools || [],
          customTools: node.metadata?.customTools || []
        }, 
        seo: {
          title: node.seo?.title || '',
          description: node.seo?.description || '',
          keywords: node.seo?.keywords || [],
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        }
      });
    } else {
      setSelectedNode(null);
      setForm({
        title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        status: 'draft', displayOrder: 0, icon: 'Zap', image: '', isPublic: true,
        seo: { title: '', description: '', keywords: [], canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: {
          tags: [], serviceCategoryId: '', packageCategoryIds: [],
          basePrice: '', features: [], billingAvailability: 'both',
          pricingMode: 'AUTO_CONVERSION', monthlyPrice: '', yearlyPrice: '',
          monthlyDiscount: '', yearlyDiscount: '', baseCurrency: 'USD',
          showInComparison: false, ctaText: 'Initialize Discovery',
          pageAssignment: 'NONE', blockType: 'HERO',
          onboardingKey: '', instructionalNarrative: '', isMandatory: true,
          projectType: '', projectFocus: '', liveUrl: '', tagline: '', tools: [], customTools: []
        }
      });
    }
    setIsDialogOpen(true);
  };

  const handleAddFeature = () => {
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

  const handleAddCustomTool = () => {
    const current = form.metadata.customTools || [];
    setForm({ ...form, metadata: { ...form.metadata, customTools: [...current, ''] } });
  };

  const updateCustomTool = (idx: number, val: string) => {
    const current = [...(form.metadata.customTools || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, customTools: current } });
  };

  const removeCustomTool = (idx: number) => {
    const current = [...(form.metadata.customTools || [])];
    current.splice(idx, 1);
    setForm({ ...form, metadata: { ...form.metadata, customTools: current } });
  };

  const handleAddTag = (tag: string) => {
    if (!tag.trim()) return;
    const current = form.metadata.tags || [];
    if (current.includes(tag.trim().toUpperCase())) return;
    setForm({ ...form, metadata: { ...form.metadata, tags: [...current, tag.trim().toUpperCase()] } });
  };

  const removeTag = (tag: string) => {
    const current = form.metadata.tags || [];
    setForm({ ...form, metadata: { ...form.metadata, tags: current.filter((t: string) => t !== tag) } });
  };

  const toggleTool = (techId: string) => {
    const current = form.metadata.tools || [];
    const updated = current.includes(techId) ? current.filter((id: string) => id !== techId) : [...current, techId];
    setForm({ ...form, metadata: { ...form.metadata, tools: updated } });
  };

  const filteredNodes = useMemo(() => {
    return catNodes.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [catNodes, searchQuery]);

  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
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
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6">Create Required Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(error.message); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 text-[10px] font-black uppercase">Copy Error Details</Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {(activeTab as string).replace(/_/g, ' ')}
          </h1>
        </div>
        {!(activeTab as string).includes('_PAGE') && (
          <Button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-2">
            <Plus className="w-5 h-5" /> Initialize Node
          </Button>
        )}
      </div>

      <div className="relative w-full max-w-lg mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Query registry..." className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      </div>

      {queryError ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-4">
           <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
           <div className="space-y-2"><p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p></div>
           {renderDiagnosticPanel(queryError)}
           <Button variant="outline" className="mt-10 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl" onClick={() => window.location.reload()}><RotateCcw className="w-4 h-4" /> Retry Handshake</Button>
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <Table>
            <TableHeader><TableRow><TableHead>Identity Node</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {loadingNodes ? (
                <TableRow><TableCell colSpan={3} className="text-center p-12"><Loader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow>
              ) : filteredNodes.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center p-24 text-muted-foreground opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
              ) : (
                filteredNodes.map(n => {
                  const IconComp = ICON_MAP[n.icon || 'Zap'] || Zap;
                  return (
                    <TableRow key={n.id}>
                      <TableCell><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10"><IconComp className="w-5 h-5 text-primary" /></div><div><p className="font-bold">{n.title}</p><p className="text-[10px] font-mono opacity-60 uppercase">{n.slug}</p></div></div></TableCell>
                      <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                      <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="rounded-xl"><Edit3 className="w-4 h-4" /></Button><Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="text-destructive rounded-xl" disabled={isProcessing === n.id}>{isProcessing === n.id ? <Loader2 className="animate-spin w-4 h-4" /> : <Trash2 className="w-4 h-4" />}</Button></TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh]">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
            <div className="space-y-1"><Badge variant="outline" className="uppercase font-black text-primary border-primary/20">{(form.category as string)}</Badge><DialogTitle className="text-3xl font-black uppercase">{form.title || 'New Node'}</DialogTitle></div>
            <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}><X className="w-6 h-6" /></Button>
          </header>
          
          <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="bg-background/50 border-b rounded-none h-14 px-8 gap-8 shrink-0">
              <TabsTrigger value="general" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">General</TabsTrigger>
              <TabsTrigger value="content" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Content</TabsTrigger>
              <TabsTrigger value="seo" className="font-black uppercase text-[10px] h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">SEO</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              <TabsContent value="general" className="space-y-8 mt-0 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label><Input value={form.title || ''} onChange={e => handleTitleChange(e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label><Input value={form.slug || ''} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" /></div>
                </div>

                {form.category === 'PORTFOLIO' && (
                  <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-10 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Zap className="w-6 h-6 text-primary" /> Technical Portfolio Mesh</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Type</Label><Input placeholder="e.g. Web Application" value={form.metadata.projectType || ''} onChange={e => setForm({...form, metadata: {...form.metadata, projectType: e.target.value}})} /></div>
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Focus</Label><Input placeholder="e.g. Admin Dashboard" value={form.metadata.projectFocus || ''} onChange={e => setForm({...form, metadata: {...form.metadata, projectFocus: e.target.value}})} /></div>
                       </div>
                       <div className="space-y-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">View Project URL</Label><Input placeholder="https://..." value={form.metadata.liveUrl || ''} onChange={e => setForm({...form, metadata: {...form.metadata, liveUrl: e.target.value}})} /></div>
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Card Tagline</Label><Input placeholder="e.g. TECHNICAL PROTOCOL" value={form.metadata.tagline || ''} onChange={e => setForm({...form, metadata: {...form.metadata, tagline: e.target.value}})} /></div>
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Strategic Visual Tags</Label>
                       <div className="flex flex-wrap gap-2 mb-4">
                          {(form.metadata.tags || []).map((tag: string) => (
                            <Badge key={tag} className="gap-2 px-3 py-1 font-black">
                               {tag}
                               <X className="w-3 h-3 cursor-pointer" onClick={() => removeTag(tag)} />
                            </Badge>
                          ))}
                       </div>
                       <div className="flex gap-2">
                          <Input placeholder="Enter tag (e.g. WEB)..." id="new-tag-input" onKeyDown={e => e.key === 'Enter' && (handleAddTag((e.target as HTMLInputElement).value), (e.target as HTMLInputElement).value = '')} />
                          <Button onClick={() => { const input = document.getElementById('new-tag-input') as HTMLInputElement; handleAddTag(input.value); input.value = ''; }} variant="secondary">Add</Button>
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technology Stack (Tools Registry)</Label>
                       <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                          {technologies.map((tech: any) => (
                            <div 
                              key={tech.id} 
                              onClick={() => toggleTool(tech.id)}
                              className={cn(
                                "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                                form.metadata.tools?.includes(tech.id) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-border/50"
                              )}
                            >
                               <Checkbox checked={form.metadata.tools?.includes(tech.id) || false} />
                               <span className="text-[8px] font-black uppercase tracking-widest">{tech.title}</span>
                            </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <div className="flex justify-between items-center">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Custom Technology Stack (Add Option 1, 2, 3...)</Label>
                          <Button variant="ghost" size="sm" onClick={handleAddCustomTool} className="text-[9px] font-black uppercase gap-2 h-9 rounded-xl">
                             <PlusCircle className="w-4 h-4" /> Add Tool Option
                          </Button>
                       </div>
                       <div className="space-y-3">
                          {(form.metadata.customTools || []).map((tool: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-4 bg-background p-3 rounded-2xl border border-border/40 group animate-fade-in-up">
                               <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center border border-primary/10 shrink-0"><Terminal className="w-4 h-4 text-primary" /></div>
                               <Input value={tool || ''} onChange={e => updateCustomTool(idx, e.target.value)} placeholder="Enter tool name (e.g. Node.js)..." className="h-10 border-none bg-transparent shadow-none font-bold text-xs focus-visible:ring-0" />
                               <Button variant="ghost" size="icon" onClick={() => removeCustomTool(idx)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          ))}
                       </div>
                    </div>
                  </div>
                )}

                {form.category === 'PACKAGES' && (
                  <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-10 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Banknote className="w-6 h-6 text-primary" /> Strategic Investment Mesh</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Base Price (Registry Value)</Label><Input type="number" placeholder="0.00" value={form.metadata.basePrice || ''} onChange={e => setForm({...form, metadata: {...form.metadata, basePrice: e.target.value}})} className="h-12 text-2xl font-black rounded-xl" /></div>
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Standard Currency</Label><Select value={form.metadata.baseCurrency || 'USD'} onValueChange={v => setForm({...form, metadata: {...form.metadata, baseCurrency: v}})}><SelectTrigger className="h-12 rounded-xl bg-background"><SelectValue placeholder="Select Currency" /></SelectTrigger><SelectContent className="rounded-xl">{CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>)}</SelectContent></Select></div>
                       </div>
                       <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Availability Protocol</Label>
                          <Select value={form.metadata.billingAvailability || 'both'} onValueChange={v => setForm({...form, metadata: {...form.metadata, billingAvailability: v}})}><SelectTrigger className="h-12 rounded-xl bg-background"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="monthly">Monthly Cycle Only</SelectItem><SelectItem value="yearly">Yearly Cycle Only</SelectItem><SelectItem value="both">Both Cycles Active</SelectItem><SelectItem value="one_time">Single Settlement</SelectItem><SelectItem value="lifetime">Permanent Access</SelectItem></SelectContent></Select>
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-6 border-t border-border/10">
                       <div className="space-y-6">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Zap className="w-4 h-4" /> Monthly Offer Node</h4>
                          <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Monthly Rate</Label><Input type="number" value={form.metadata.monthlyPrice || ''} onChange={e => setForm({...form, metadata: {...form.metadata, monthlyPrice: e.target.value}})} className="h-11 rounded-xl bg-background" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Discount (%)</Label><Input type="number" value={form.metadata.monthlyDiscount || ''} onChange={e => setForm({...form, metadata: {...form.metadata, monthlyDiscount: e.target.value}})} className="h-11 rounded-xl bg-background" /></div>
                          </div>
                       </div>
                       <div className="space-y-6">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-accent flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Yearly Offer Node</h4>
                          <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Yearly Rate</Label><Input type="number" value={form.metadata.yearlyPrice || ''} onChange={e => setForm({...form, metadata: {...form.metadata, yearlyPrice: e.target.value}})} className="h-11 rounded-xl bg-background" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Discount (%)</Label><Input type="number" value={form.metadata.yearlyDiscount || ''} onChange={e => setForm({...form, metadata: {...form.metadata, yearlyDiscount: e.target.value}})} className="h-11 rounded-xl bg-background" /></div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-border/10">
                       <div className="flex justify-between items-center"><h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Technical Features List</h4><Button variant="ghost" size="sm" onClick={handleAddFeature} className="text-[9px] font-black uppercase gap-2 h-9 rounded-xl"><PlusCircle className="w-4 h-4" /> Add Feature Node</Button></div>
                       <div className="space-y-3">
                          {(form.metadata.features || []).map((feat: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-4 bg-background p-3 rounded-2xl border border-border/40 group animate-fade-in-up">
                               <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center border border-primary/10 shrink-0"><CheckCircle2 className="w-4 h-4 text-primary" /></div>
                               <Input value={feat || ''} onChange={e => updateFeature(idx, e.target.value)} placeholder="Technical deliverable..." className="h-10 border-none bg-transparent shadow-none font-bold text-xs focus-visible:ring-0" />
                               <Button variant="ghost" size="icon" onClick={() => removeFeature(idx)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></Button>
                            </div>
                          ))}
                       </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px]" /></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Visual (Preview)</Label>
                    <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2.5rem] border border-border/50">
                        <div className="relative w-24 h-24 bg-background rounded-2xl border border-border/50 overflow-hidden shadow-inner flex items-center justify-center">
                          {form.image ? (
                            <Image src={form.image} alt="" fill className="object-cover" unoptimized />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                          )}
                          {uploadProgressMesh['image'] > 0 && (
                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin text-primary" />
                              <span className="text-[8px] font-black">{Math.round(uploadProgressMesh['image'])}%</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-4">
                           <Button variant="outline" size="sm" onClick={() => document.getElementById('asset-upload')?.click()} className="rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest gap-2">
                              <Upload className="w-3.5 h-3.5" /> Upload Asset
                           </Button>
                           <input id="asset-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'image')} />
                           <p className="text-[8px] font-bold text-muted-foreground uppercase leading-relaxed">High-fidelity preview visual for discovery. Max 2MB.</p>
                        </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lifecycle Status</Label><Select value={form.status || 'draft'} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="draft">DRAFT</SelectItem><SelectItem value="published">PUBLISHED</SelectItem><SelectItem value="archived">ARCHIVED</SelectItem></SelectContent></Select></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Rank</Label><Input type="number" value={form.displayOrder || 0} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} /></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry visual (Icon)</Label>
                  <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-10 gap-3 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                    {(form.category === 'INDUSTRY' ? INDUSTRY_ICONS : SERVICE_ICONS).map(item => {
                      const IconComp = item.icon;
                      return (<button key={item.id} type="button" onClick={() => setForm({...form, icon: item.id})} className={cn("aspect-square rounded-xl border flex items-center justify-center transition-all", form.icon === item.id ? "bg-primary border-primary text-white shadow-lg" : "bg-background border-border/50 text-muted-foreground hover:border-primary/20")}><IconComp className="w-5 h-5" /></button>);
                    })}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="content" className="h-full mt-0 animate-fade-in-up">
                <div className="flex flex-col h-full border-2 rounded-[2.5rem] overflow-hidden bg-gray-950">
                  <header className="p-4 bg-white/5 border-b border-white/10 flex justify-between items-center shrink-0"><span className="text-[10px] font-black uppercase text-white/40">HTML Payload Mesh</span></header>
                  <div className="flex-1 overflow-y-auto p-8"><Editor value={form.body.html || ''} onValueChange={code => setForm({...form, body: {...form.body, html: code}})} highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')} padding={0} className="font-mono text-sm text-gray-300 h-full" textareaClassName="focus:outline-none" style={{ fontFamily: '"Source Code Pro", "Fira code", "Fira Mono", monospace', minHeight: '100%' }} /></div>
                </div>
              </TabsContent>

              <TabsContent value="seo" className="space-y-8 mt-0 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Title</Label><Input value={form.seo.title || ''} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Search Description</Label><Textarea value={form.seo.description || ''} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} /></div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-8 border-t bg-secondary/5 shrink-0">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-8 h-12">Cancel</Button>
            <Button onClick={handleSaveNode} disabled={isProcessing === 'save_node'} className="px-16 rounded-[2rem] h-14 font-black uppercase text-xs tracking-widest shadow-2xl bg-primary text-white">
              {isProcessing === 'save_node' ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'CAD', label: 'CA Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'Pound Sterling (£)' },
];
