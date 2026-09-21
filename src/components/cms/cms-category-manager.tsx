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
  Tags,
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
  ListTodo
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';

// --- PRISM GLOBAL STABILIZATION ---
if (typeof window !== 'undefined') {
  window.Prism = window.Prism || Prism;
}

import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectLabel, SelectGroup } from '@/components/ui/select';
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
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory } from '@/types/domain';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const SERVICE_ICONS = [
  'Globe', 'Smartphone', 'BarChart3', 'Monitor', 'LayoutGrid', 'Cloud', 'ShoppingCart', 
  'Palette', 'Search', 'RefreshCcw', 'ShieldCheck', 'Megaphone', 'Cpu', 'Layers', 
  'MessageSquare', 'FileText', 'Zap', 'Target', 'Lightbulb'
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
  const [uploadError, setUploadError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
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
      serviceType: '',
      serviceCategoryId: '',
      internalBudgetItems: [],
      financeCategory: '',
      portfolioHero: { badge: 'OUR PORTFOLIO', title: '', subtitle: '', handwritten: 'From Concept to Reality', bgImage: '' },
      portfolioStats: [
        { label: 'Projects Completed', value: '100+', icon: 'Briefcase', color: 'text-blue-600' },
        { label: 'Happy Clients', value: '50+', icon: 'Users', color: 'text-primary' },
        { label: 'Industries Served', value: '15+', icon: 'Star', color: 'text-green-500' },
        { label: 'Client Satisfaction', value: '98%', icon: 'Globe', color: 'text-apn-cyan' }
      ],
      featuredCaseStudy: {
        title: 'From Local Store to Global Brand',
        subtitle: 'See how we transformed MG Jewels with a modern e-commerce platform.',
        image: '',
        stats: [
          { label: 'Increased Sales', value: '+280%' },
          { label: 'More Traffic', value: '3.5x' },
          { label: 'Retention', value: '60%' }
        ],
        testimonial: {
          quote: '',
          name: '',
          role: '',
          photo: ''
        }
      },
      aboutHero: { badge: 'ABOUT US', title: '', subtitle: '' },
      aboutStats: [
        { label: 'Projects Delivered', value: '100+', icon: 'Briefcase' },
        { label: 'Happy Clients', value: '50+', icon: 'Users' },
        { label: 'Years Experience', value: '5+', icon: 'Trophy' },
        { label: 'Client Satisfaction', value: '99.9%', icon: 'ShieldCheck' }
      ],
      whoWeAre: { 
        badge: 'WHO WE ARE', 
        title: 'Building Digital Solutions for a Better Tomorrow', 
        description: '', 
        imageMain: '', 
        imageSecondary: '', 
        pillars: [
          { title: 'Our Mission', desc: '', icon: 'Target' },
          { title: 'Our Vision', desc: '', icon: 'Eye' },
          { title: 'Our Values', desc: '', icon: 'Heart' }
        ]
      },
      journey: [
        { year: '2020', title: '' },
        { year: '2021', title: '' },
        { year: '2022', title: '' },
        { year: '2024', title: '' },
        { year: '2026', title: '' }
      ],
      globalPresence: { 
        title: 'Working with Clients Worldwide', 
        description: '', 
        bgImage: '',
        locations: [
          { country: 'Canada', count: '40+', flag: '🇨🇦' },
          { country: 'USA', count: '25+', flag: '🇺🇸' },
          { country: 'UK', count: '15+', flag: '🇬🇧' },
          { country: 'Other Regions', count: '20+', flag: '🌐' }
        ]
      },
      teamHero: { badge: 'OUR PEOPLE. OUR STRENGTH.', title: '', subtitle: '', handwritten: 'Great People Build Great Things', bgImage: '' },
      teamStats: [
        { label: 'Team Members', value: '15+', icon: 'Users', color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Years Together', value: '5+', icon: 'ShieldCheck', color: 'text-green-500', bg: 'bg-green-500/10' },
        { label: 'Passionate', value: '100%', icon: 'Heart', color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'A Smarter Tomorrow', value: '1 Goal', icon: 'TrendingUp', color: 'text-apn-cyan', bg: 'bg-apn-cyan/10' }
      ],
      teamCulture: { 
        title: 'Our Culture', 
        subtitle: 'A positive, creative and growth-driven environment.', 
        image: '', 
        values: [
          { title: 'Collaborative', desc: 'We support and grow together.', icon: 'Users', color: 'text-blue-500' },
          { title: 'Innovative', desc: 'We embrace new ideas.', icon: 'Lightbulb', color: 'text-green-500' },
          { title: 'Balanced', desc: 'We value work and life.', icon: 'Scale', color: 'text-primary' },
          { title: 'Impact Driven', desc: 'We create real value.', icon: 'Target', color: 'text-accent' }
        ] 
      },
      servicesHero: { badge: 'OUR SERVICES', title: 'Digital Solutions \nfor a Smarter Tomorrow', subtitle: '', handwritten: 'Your Growth Partner', bgImage: '' },
      servicesStats: [
        { label: 'Categories', value: '10+', icon: 'Box' },
        { label: 'Happy Clients', value: '500+', icon: 'Users' },
        { label: 'Satisfaction', value: '98%', icon: 'ShieldCheck' }
      ],
      industriesHero: { badge: 'INDUSTRIES', title: 'Industry-Focused \nDigital Solutions', subtitle: 'Every industry has unique challenges. We deliver tailored web, app and ERP solutions.', handwritten: 'Different Industries Stronger Together', bgImage: '' },
      industriesSubBar: [
        { label: 'Tailored Solutions', icon: 'Zap' },
        { label: 'Industry Expertise', icon: 'Target' },
        { label: 'Real Business Impact', icon: 'ShieldCheck' }
      ],
      pricingHero: { badge: 'PRICING PLANS', title: 'Flexible Plans for \nEvery Business', subtitle: 'Professional digital solutions tailored to your goals, industry and budget.', handwritten: 'Ideas Solutions Growth', bgImage: '' },
      pricingAssurance: [
        { label: 'Transparent Pricing', icon: 'ShieldCheck' },
        { label: 'Customizable Solutions', icon: 'Settings' },
        { label: 'Dedicated Support', icon: 'Headset' }
      ],
      pricingAddOns: [
        { label: 'Extra Pages', price: '$20 /page', icon: 'FileText' },
        { label: 'Content Writing', price: '$50 /page', icon: 'Edit3' },
        { label: 'SEO Optimization', price: '$199 /project', icon: 'Target' },
        { label: 'Logo Design', price: '$299', icon: 'Palette' },
        { label: 'Maintenance Plan', price: '$49 /month', icon: 'History' },
        { label: 'Speed Optimization', price: '$149', icon: 'Zap' }
      ]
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
  
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: portfolioConfig } = useDocMesh<any>('managed_content', 'portfolio-configuration');
  const { data: aboutConfig } = useDocMesh<any>('managed_content', 'about-configuration');
  const { data: teamConfig } = useDocMesh<any>('managed_content', 'team-configuration');
  const { data: pricingConfig } = useDocMesh<any>('managed_content', 'pricing-configuration');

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

  useEffect(() => {
    const activeConfig = activeTab === 'PORTFOLIO_PAGE' ? portfolioConfig : 
                        activeTab === 'ABOUT' ? aboutConfig : 
                        activeTab === 'TEAM' ? teamConfig : 
                        activeTab === 'PRICING_PAGE' ? pricingConfig : null;
    
    if (activeConfig) {
      setForm(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          ...activeConfig
        }
      }));
    }
  }, [activeTab, portfolioConfig, aboutConfig, teamConfig, pricingConfig]);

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
          
          // Deep path update logic
          const pathParts = path.split('.');
          if (pathParts[0] === 'meta') {
             const updatedMeta = { ...form.metadata };
             let current: any = updatedMeta;
             for (let i = 1; i < pathParts.length - 1; i++) {
                if (!current[pathParts[i]]) current[pathParts[i]] = {};
                current = current[pathParts[i]];
             }
             current[pathParts[pathParts.length - 1]] = url;
             setForm(prev => ({ ...prev, metadata: updatedMeta }));
          } else {
             setForm(prev => ({ ...prev, [path as any]: url }));
          }
          toast({ title: 'Asset Stabilized' });
        }
      );
    } catch (e) { setUploadProgress(0); }
  };

  const handleSaveConfig = async (docId: string, payload: any) => {
    if (!user) return;
    setIsProcessing(docId);
    try {
      await setDoc(doc(db, 'managed_content', docId), {
        ...payload,
        id: docId,
        category: activeTab,
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Registry Updated" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save_node');
    try {
      const res = await stabilizeManagedNode({ ...form, id: selectedNode?.id });
      if (res.success) {
        toast({ title: "Node Synchronized" });
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Executive purge?')) return;
    const res = await purgeManagedNode(id);
    if (res.success) toast({ title: "Node Purged" });
  };

  const openNodeDialog = (node: any = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        ...form,
        title: node.title, slug: node.slug, description: node.description,
        status: node.status, displayOrder: node.displayOrder, icon: node.icon || 'Cpu',
        image: node.image || '', metadata: node.metadata || {}
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: 'New Node', 
        slug: 'new-node-' + Date.now(), 
        description: '',
        category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
        toolCategory: 'Frontend',
        status: 'draft', 
        displayOrder: 0,
        icon: activeTab === 'SERVICE' ? 'Zap' : activeTab === 'SERVICE_CATEGORY' ? 'ListTodo' : 'Cpu',
        image: '',
        websiteUrl: '',
        isPublic: true,
        seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true },
        body: { html: '', css: '' },
        metadata: {} 
      });
    }
    setIsDialogOpen(true);
  };

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            {activeTab === 'HERO' ? 'Hero Architect' : activeTab.replace('_', ' ')}
          </h1>
          <p className="text-muted-foreground text-lg font-medium">Orchestrate the digital discovery mesh for {activeTab}.</p>
        </div>
        {activeTab !== 'HERO' && !activeTab.includes('_PAGE') && activeTab !== 'ABOUT' && activeTab !== 'TEAM' && (
          <Button onClick={() => openNodeDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl">
            <Plus className="w-5 h-5 mr-2" /> Initialize Node
          </Button>
        )}
      </div>

      {/* 2. DYNAMIC CONTENT BRANCHING */}
      {activeTab === 'HERO' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 animate-fade-in-up">
           <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Hero Title</Label>
                    <Textarea value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="text-3xl font-black min-h-[120px]" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary ml-1">Subtitle narrative</Label>
                    <Textarea value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary CTA</Label>
                       <Input value={heroForm.primaryCtaText} onChange={e => setHeroForm({...heroForm, primaryCtaText: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Secondary CTA</Label>
                       <Input value={heroForm.secondaryCtaText} onChange={e => setHeroForm({...heroForm, secondaryCtaText: e.target.value})} />
                    </div>
                 </div>
              </div>

              <div className="space-y-8 pt-8 border-t border-border/20">
                 <h4 className="text-[11px] font-black uppercase text-primary">Animation Mesh</h4>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Visual Preset</Label>
                       <Select value={heroForm.animationPreset} onValueChange={(v: any) => setHeroForm({...heroForm, animationPreset: v})}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             {HERO_ANIMATIONS.map(anim => <SelectItem key={anim.id} value={anim.id}>{anim.name}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Speed Multiplier</Label>
                       <Input type="number" step="0.1" value={heroForm.animationSpeed} onChange={e => setHeroForm({...heroForm, animationSpeed: parseFloat(e.target.value) || 1.0})} />
                    </div>
                 </div>
              </div>

              <div className="pt-8 border-t border-border/20 flex justify-end">
                 <Button onClick={() => handleSaveConfig('hero-configuration', heroForm)} disabled={isProcessing === 'hero-configuration'} className="h-14 px-12 rounded-[2rem] shadow-2xl">
                    {isProcessing === 'hero-configuration' ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />} Stabilize Hero
                 </Button>
              </div>
           </Card>

           <div className="space-y-8">
              <h4 className="text-[11px] font-black uppercase text-primary ml-4">Live Projection</h4>
              <div className="aspect-video w-full bg-slate-900 rounded-[3rem] border-4 border-gray-800 shadow-3xl overflow-hidden relative group">
                 <HeroAnimation preset={heroForm.animationPreset} speed={heroForm.animationSpeed} intensity={heroForm.animationScale} />
                 <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent p-12 flex flex-col justify-center">
                    <Badge variant="outline" className="text-white border-white/20 w-fit mb-4">{heroForm.badge}</Badge>
                    <h2 className="text-4xl font-black text-white uppercase whitespace-pre-wrap">{heroForm.title}</h2>
                 </div>
              </div>
           </div>
        </div>
      ) : ['PORTFOLIO_PAGE', 'ABOUT', 'TEAM', 'PRICING_PAGE'].includes(activeTab) ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 animate-fade-in-up">
           <Card className="border-none glass-card p-10 space-y-10">
              <h3 className="text-2xl font-black uppercase font-headline">Page Global Meta</h3>
              <div className="space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
                 {/* Shared Hero Fields */}
                 <div className="space-y-6">
                    <Label className="text-[11px] font-black uppercase text-primary">Hero Configuration</Label>
                    <div className="space-y-4">
                       <Input placeholder="Badge" value={form.metadata[`${activeTab.toLowerCase()}Hero`]?.badge} onChange={e => {
                          const meta = { ...form.metadata };
                          const key = `${activeTab.toLowerCase()}Hero`;
                          if (!meta[key]) meta[key] = {};
                          meta[key].badge = e.target.value;
                          setForm({...form, metadata: meta});
                       }} />
                       <Input placeholder="Main H1" value={form.metadata[`${activeTab.toLowerCase()}Hero`]?.title} onChange={e => {
                          const meta = { ...form.metadata };
                          const key = `${activeTab.toLowerCase()}Hero`;
                          if (!meta[key]) meta[key] = {};
                          meta[key].title = e.target.value;
                          setForm({...form, metadata: meta});
                       }} />
                       <Textarea placeholder="Supporting Copy" value={form.metadata[`${activeTab.toLowerCase()}Hero`]?.subtitle} onChange={e => {
                          const meta = { ...form.metadata };
                          const key = `${activeTab.toLowerCase()}Hero`;
                          if (!meta[key]) meta[key] = {};
                          meta[key].subtitle = e.target.value;
                          setForm({...form, metadata: meta});
                       }} />
                    </div>
                 </div>
              </div>
              <div className="pt-8 border-t border-border/20 flex justify-end">
                 <Button onClick={() => handleSaveConfig(`${activeTab.toLowerCase()}-configuration`, form.metadata)} disabled={isProcessing !== null} className="h-14 px-16 rounded-[2rem] shadow-2xl">
                    <Save className="mr-2" /> Stabilize Page Meta
                 </Button>
              </div>
           </Card>

           <div className="p-10 bg-primary/5 rounded-[3rem] border border-primary/20 flex flex-col justify-center text-center space-y-6 opacity-40">
              <Eye className="w-12 h-12 mx-auto" />
              <p className="text-xl font-black uppercase tracking-widest">Projection Active</p>
           </div>
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden">
           <Table>
              <TableHeader>
                 <TableRow><TableHead>Identity Node</TableHead><TableHead>Status</TableHead><TableHead>Order</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                 {loadingNodes ? (
                   <TableRow><TableCell colSpan={4} className="p-12 text-center"><Loader2 className="animate-spin text-primary mx-auto" /></TableCell></TableRow>
                 ) : catNodes.length === 0 ? (
                   <TableRow><TableCell colSpan={4} className="p-24 text-center opacity-40 uppercase font-black text-xs">Registry Quiescent</TableCell></TableRow>
                 ) : catNodes.map((n) => (
                   <TableRow key={n.id} className="group hover:bg-primary/[0.02]">
                      <TableCell>
                         <div className="flex items-center gap-4">
                            <div className={cn("w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center border group-hover:scale-110 transition-all", activeTab === 'SERVICE_CATEGORY' ? "text-primary" : "")}>
                               {activeTab === 'SERVICE_CATEGORY' ? <ListTodo className="w-5 h-5" /> : <FileText className="w-5 h-5 text-primary" />}
                            </div>
                            <div>
                               <p className="font-bold text-sm">{n.title}</p>
                               <p className="text-[10px] font-mono opacity-40 uppercase">{n.slug}</p>
                            </div>
                         </div>
                      </TableCell>
                      <TableCell><StatusIndicator status={n.status} label={n.status} /></TableCell>
                      <TableCell><Badge variant="outline" className="font-mono">{n.displayOrder}</Badge></TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => openNodeDialog(n)} className="h-9 w-9 rounded-xl"><Edit3 className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePurge(n.id)} className="h-9 w-9 rounded-xl text-destructive"><Trash2 className="w-4 h-4" /></Button>
                         </div>
                      </TableCell>
                   </TableRow>
                 ))}
              </TableBody>
           </Table>
        </Card>
      )}

      {/* 3. NODE EDITOR DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black">Node Attributes</DialogTitle>
             <DialogDescription>Modify parameters for the {activeTab} mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
                <div className="space-y-2"><Label>Slug (Registry URL)</Label><Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" /></div>
             </div>
             <div className="space-y-2"><Label>Narrative Description</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
             
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label>Display Status</Label>
                   <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                      <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="draft">DRAFT</SelectItem>
                         <SelectItem value="published">PUBLISHED</SelectItem>
                         <SelectItem value="archived">ARCHIVED</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2"><Label>Sort Priority</Label><Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} /></div>
             </div>

             {/* SERVICE SPECIFIC: CATEGORY LINKING */}
             {activeTab === 'SERVICE' && (
               <div className="space-y-4 pt-6 border-t border-border/20 animate-fade-in-up">
                 <Label className="text-[11px] font-black uppercase text-primary">Service Categorization</Label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Technical Category</Label>
                       <Select 
                        value={form.metadata?.serviceCategoryId || ''} 
                        onValueChange={v => setForm(prev => ({ ...prev, metadata: { ...prev.metadata, serviceCategoryId: v } }))}
                       >
                          <SelectTrigger className="h-11 rounded-xl bg-secondary/5">
                             <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectGroup>
                                <SelectLabel>Available Categories</SelectLabel>
                                {serviceCategories.map((sc: any) => (
                                  <SelectItem key={sc.id} value={sc.id}>{sc.title}</SelectItem>
                                ))}
                             </SelectGroup>
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Icon Representation</Label>
                       <Select 
                        value={form.icon || 'Zap'} 
                        onValueChange={v => setForm(prev => ({ ...prev, icon: v }))}
                       >
                          <SelectTrigger className="h-11 rounded-xl bg-secondary/5">
                             <SelectValue placeholder="Select Icon" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <div className="grid grid-cols-4 gap-2 p-2">
                                {SERVICE_ICONS.map(ic => (
                                  <SelectItem key={ic} value={ic}>{ic}</SelectItem>
                                ))}
                             </div>
                          </SelectContent>
                       </Select>
                    </div>
                 </div>
               </div>
             )}

             <div className="space-y-6 pt-6 border-t border-border/20">
                <Label className="text-[11px] font-black uppercase text-primary">Visual Nodes</Label>
                <div className="flex gap-6 items-center p-6 bg-secondary/5 rounded-3xl border border-border/50">
                   <div className="relative w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden">
                      {form.image ? <Image src={form.image} alt="" fill className="object-cover" unoptimized /> : <ImageIcon className="w-8 h-8 opacity-20" />}
                      {uploadProgress > 0 && <div className="absolute inset-0 bg-background/80 flex items-center justify-center"><Loader2 className="animate-spin" /></div>}
                </div>
                   <Button onClick={() => logoInputRef.current?.click()} variant="outline" className="h-10 rounded-xl uppercase font-black text-[9px]"><Upload className="w-3 h-3 mr-2" /> Select Managed Asset</Button>
                   <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'image')} />
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/30">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save_node' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="mr-2" />} Stabilize Registry Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
