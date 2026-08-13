'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Layout, 
  Zap, 
  Monitor, 
  Loader2, 
  Globe, 
  Briefcase, 
  CreditCard, 
  EyeOff, 
  ShieldCheck,
  Shield,
  FileCode,
  ChevronRight,
  SearchCode,
  Code,
  Settings,
  Database,
  Cpu,
  Lightbulb,
  Binary,
  Wrench,
  Link as LinkIcon,
  Eye,
  ImageIcon,
  Sparkles,
  Save,
  Rocket,
  Users,
  Linkedin,
  Twitter,
  Github,
  CheckCircle2,
  Trash,
  ClipboardList,
  Target,
  ListTodo,
  ExternalLink,
  BadgeCheck,
  ArrowUpRight,
  Package as PackageIcon,
  PlusCircle,
  X,
  Bot,
  RefreshCcw,
  Sliders,
  Type,
  AlignLeft,
  LayoutTemplate,
  Mail,
  Phone,
  MapPin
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { stabilizeManagedNode, publishManagedNode } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, ToolCategory, AssistantOrbitConfig, HeroAnimationPreset } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, updateDoc, where, collection, addDoc, deleteDoc } from 'firebase/firestore';

const CMS_CATEGORIES: { id: ManagedCategory | 'TEAM' | 'PARTNERS' | 'PACKAGES'; label: string; icon: any; desc: string }[] = [
  { id: 'SYSTEM', label: 'Systems', icon: Cpu, desc: 'ERP, CRM, POS, LMS nodes.' },
  { id: 'TECHNOLOGY', label: 'Tech Stack', icon: Binary, desc: 'Technical tools, languages, and frameworks.' },
  { id: 'SERVICE', label: 'Services', icon: Zap, desc: 'Technical modules.' },
  { id: 'SOLUTION', label: 'Solutions', icon: Lightbulb, desc: 'Enterprise strategies.' },
  { id: 'INDUSTRY', label: 'Industries', icon: Briefcase, desc: 'Market sector architectures.' },
  { id: 'PARTNERS', label: 'Partner Mesh', icon: BadgeCheck, desc: 'Client logos and reputation nodes.' },
  { id: 'REQUIREMENT', label: 'Onboarding', icon: ClipboardList, desc: 'What we need to get started nodes.' },
  { id: 'PACKAGES', label: 'Packages', icon: PackageIcon, desc: 'Pricing tiers and service bundles.' },
  { id: 'BLOG', label: 'Blogs', icon: FileText, desc: 'Technical articles.' },
  { id: 'TEAM', label: 'The Collective', icon: Users, desc: 'Public identity nodes (Team).' },
  { id: 'LEGAL', label: 'Legal Mesh', icon: Shield, desc: 'Privacy and Terms.' },
  { id: 'PAYMENT', label: 'Payment', icon: CreditCard, desc: 'Dynamic pricing nodes.' },
  { id: 'CUSTOM', label: 'Custom', icon: Layout, desc: 'Bespoke landing nodes.' }
];

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const HERO_ANIMATION_OPTIONS: { value: HeroAnimationPreset; label: string }[] = [
  { value: 'NEURAL_MESH', label: 'Neural Mesh' },
  { value: 'LIQUID_BLOB', label: 'Liquid Blob' },
  { value: 'CYBER_GRID', label: 'Cyber Grid' },
  { value: 'ORBITAL_SYNCH', label: 'Orbital Synch' },
  { value: 'DATA_ASCENT', label: 'Data Ascent' },
  { value: 'V8_ENGINE', label: 'V8 Engine' },
  { value: 'PRISM_SHIFT', label: 'Prism Shift' },
  { value: 'RADAR_OVERSIGHT', label: 'Radar Oversight' },
  { value: 'HEX_FLOW', label: 'Hex Flow' },
  { value: 'COSMIC_DUST', label: 'Cosmic Dust' }
];

export default function CMSArchitect() {
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO' | 'TEAM' | 'PARTNERS' | 'PACKAGES' | 'ASSISTANT' | 'FOOTER'>('SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: 'SYSTEM' as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory, status: 'draft' as ManagedStatus, 
    displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: '' },
    body: { html: '', css: '' }, metadata: {} as any
  });

  const [packageForm, setPackageForm] = useState({
    name: '', price: '', period: '/mission', description: '',
    features: [''], isPopular: false, ctaText: 'Initialize Discovery',
    status: 'draft' as ManagedStatus, displayOrder: 0
  });

  // --- HERO SYNC ---
  const { data: heroDoc, loading: heroLoading } = useDocMesh<any>('managed_content', 'hero-configuration');
  const [heroForm, setHeroForm] = useState({
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol", primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective", secondaryCtaLink: "/team",
    animationPreset: "NEURAL_MESH" as HeroAnimationPreset, isVisible: true
  });

  // --- ASSISTANT ORBIT SYNC ---
  const { data: assistantDoc, loading: assistantLoading } = useDocMesh<any>('managed_content', 'assistant-configuration');
  const [assistantForm, setAssistantForm] = useState<AssistantOrbitConfig>({
    assistantSvg: '',
    fallbackImageUrl: '',
    assistantSize: 1.0,
    orbitSpeed: 1.0,
    orbitRadius: 280,
    isVisible: true,
    title: 'Your Technical Ally.',
    subtitle: 'Orchestrating a planetary mesh of elite services.'
  });

  // --- FOOTER SYNC ---
  const { data: footerDoc, loading: footerLoading } = useDocMesh<any>('managed_content', 'footer-configuration');
  const [footerForm, setFooterForm] = useState({
    description: '',
    email: '',
    phone: '',
    socials: {
      linkedin: '',
      twitter: '',
      github: ''
    }
  });

  React.useEffect(() => {
    if (heroDoc) {
      setHeroForm({
        title: heroDoc.title || '', subtitle: heroDoc.subtitle || '',
        primaryCtaText: heroDoc.primaryCtaText || '', primaryCtaLink: heroDoc.primaryCtaLink || '',
        secondaryCtaText: heroDoc.secondaryCtaText || '', secondaryCtaLink: heroDoc.secondaryCtaLink || '',
        animationPreset: heroDoc.animationPreset || 'NEURAL_MESH', isVisible: heroDoc.isVisible ?? true
      });
    }
    if (assistantDoc) {
      setAssistantForm({
        assistantSvg: assistantDoc.assistantSvg || '',
        fallbackImageUrl: assistantDoc.fallbackImageUrl || '',
        assistantSize: assistantDoc.assistantSize || 1.0,
        orbitSpeed: assistantDoc.orbitSpeed || 1.0,
        orbitRadius: assistantDoc.orbitRadius || 280,
        isVisible: assistantDoc.isVisible ?? true,
        title: assistantDoc.title || 'Your Technical Ally.',
        subtitle: assistantDoc.subtitle || 'Orchestrating a planetary mesh.'
      });
    }
    if (footerDoc) {
      setFooterForm({
        description: footerDoc.description || '',
        email: footerDoc.email || '',
        phone: footerDoc.phone || '',
        socials: {
          linkedin: footerDoc.socials?.linkedin || '',
          twitter: footerDoc.socials?.twitter || '',
          github: footerDoc.socials?.github || ''
        }
      });
    }
  }, [heroDoc, assistantDoc, footerDoc]);

  const { data: allNodes, loading } = useQueryMesh<ManagedContentNode>('managed_content');
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('packages', [orderBy('displayOrder', 'asc')]);

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => 
      n.category === activeTab && 
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [allNodes, activeTab, searchQuery]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, slug: node.slug, description: node.description, category: node.category,
        toolCategory: node.toolCategory || 'Frontend', status: node.status, 
        displayOrder: node.displayOrder || 0, icon: node.icon || 'Cpu', image: node.image || '',
        websiteUrl: node.websiteUrl || '', isPublic: node.isPublic ?? true,
        seo: { 
          title: node.seo?.title || '', description: node.seo?.description || '', 
          keywords: node.seo?.keywords?.join(', ') || '' 
        },
        body: node.body || { html: '', css: '' }, metadata: node.metadata || {}
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', 
        category: (activeTab === 'HERO' || activeTab === 'TEAM' || activeTab === 'PARTNERS' || activeTab === 'PACKAGES' || activeTab === 'ASSISTANT' || activeTab === 'FOOTER') ? 'SYSTEM' : activeTab as ManagedCategory, 
        toolCategory: 'Frontend', status: 'draft', displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '' }, body: { html: '', css: '' }, metadata: {}
      });
    }
    setIsDialogOpen(true);
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const payload = {
        ...form, id: selectedNode?.id,
        seo: { ...form.seo, keywords: form.seo.keywords.split(',').map(k => k.trim()).filter(Boolean) }
      };
      await stabilizeManagedNode(payload as any);
      toast({ title: "Node Synchronized" });
      setIsDialogOpen(false);
    } finally { setIsProcessing(null); }
  };

  const handleSaveHero = async () => {
    if (!user) return;
    setIsProcessing('hero');
    try {
      await setDoc(doc(db, 'managed_content', 'hero-configuration'), {
        ...heroForm, updatedAt: serverTimestamp()
      });
      toast({ title: "Hero Protocol Stabilized" });
    } finally { setIsProcessing(null); }
  };

  const handleSaveAssistant = async () => {
    if (!user) return;
    setIsProcessing('assistant');
    try {
      const cleanSvg = assistantForm.assistantSvg?.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "");
      await setDoc(doc(db, 'managed_content', 'assistant-configuration'), {
        ...assistantForm, 
        assistantSvg: cleanSvg,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Assistant Mesh Stabilized" });
    } finally { setIsProcessing(null); }
  };

  const handleSaveFooter = async () => {
    if (!user) return;
    setIsProcessing('footer');
    try {
      await setDoc(doc(db, 'managed_content', 'footer-configuration'), {
        ...footerForm, updatedAt: serverTimestamp()
      });
      toast({ title: "Footer Mesh Synchronized" });
    } finally { setIsProcessing(null); }
  };

  const handleOpenPackageDialog = (pkg: any = null) => {
    if (pkg) {
      setSelectedPackage(pkg);
      setPackageForm({
        name: pkg.name || '', price: pkg.price || '', period: pkg.period || '/mission', description: pkg.description || '',
        features: pkg.features || [''], isPopular: pkg.isPopular || false, ctaText: pkg.ctaText || 'Initialize Discovery',
        status: pkg.status || 'draft', displayOrder: pkg.displayOrder || 0
      });
    } else {
      setSelectedPackage(null);
      setPackageForm({
        name: '', price: '', period: '/mission', description: '',
        features: [''], isPopular: false, ctaText: 'Initialize Discovery',
        status: 'draft', displayOrder: 0
      });
    }
    setIsPackageDialogOpen(true);
  };

  const handleSavePackage = async () => {
    if (!user) return;
    setIsProcessing('package-save');
    try {
      const payload = { ...packageForm, features: packageForm.features.filter(f => f.trim() !== ''), updatedAt: serverTimestamp() };
      if (selectedPackage) await updateDoc(doc(db, 'packages', selectedPackage.id), payload);
      else await addDoc(collection(db, 'packages'), { ...payload, createdAt: serverTimestamp() });
      toast({ title: "Package Mesh Synchronized" });
      setIsPackageDialogOpen(false);
    } finally { setIsProcessing(null); }
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">CMS Architect</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Orchestrate high-fidelity corporate narratives and technical toolings.</p>
        </div>
        {['SYSTEM', 'TECHNOLOGY', 'SERVICE', 'SOLUTION', 'INDUSTRY', 'REQUIREMENT', 'BLOG', 'LEGAL', 'PAYMENT', 'CUSTOM', 'PORTFOLIO'].includes(activeTab) && (
          <Button onClick={() => handleOpenDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Initialize Node</Button>
        )}
        {activeTab === 'PACKAGES' && (
          <Button onClick={() => handleOpenPackageDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Initialize Package</Button>
        )}
      </div>

      <Tabs defaultValue="SYSTEM" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          <TabsTrigger value="HERO" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
            <Rocket className="w-4 h-4" /> Hero
          </TabsTrigger>
          <TabsTrigger value="ASSISTANT" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
            <Bot className="w-4 h-4" /> Assistant
          </TabsTrigger>
          <TabsTrigger value="FOOTER" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
            <LayoutTemplate className="w-4 h-4" /> Footer
          </TabsTrigger>
          {CMS_CATEGORIES.map(cat => (
            <TabsTrigger key={cat.id} value={cat.id} className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* FOOTER CONFIG TAB */}
        <TabsContent value="FOOTER" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 space-y-10">
              <div className="space-y-2">
                 <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                    <LayoutTemplate className="w-6 h-6 text-primary" /> Footer Mesh Configuration
                 </h3>
                 <p className="text-sm font-medium text-muted-foreground">Manage the technical baseline for the public footer.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Brand Narrative (Description)</Label>
                       <Textarea 
                        placeholder="High-fidelity integrated ecosystem..." 
                        value={footerForm.description}
                        onChange={e => setFooterForm({...footerForm, description: e.target.value})}
                        className="h-32 rounded-2xl"
                       />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Email</Label>
                          <div className="relative">
                             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                             <Input 
                              placeholder="hello@apn.com" 
                              className="pl-10"
                              value={footerForm.email}
                              onChange={e => setFooterForm({...footerForm, email: e.target.value})}
                             />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Phone</Label>
                          <div className="relative">
                             <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                             <Input 
                              placeholder="+1 (000) 000-0000" 
                              className="pl-10"
                              value={footerForm.phone}
                              onChange={e => setFooterForm({...footerForm, phone: e.target.value})}
                             />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Social Handshake Links</h4>
                    <div className="space-y-4">
                       <div className="space-y-1">
                          <Label className="text-[9px] font-black uppercase tracking-widest ml-1">LinkedIn URL</Label>
                          <div className="relative">
                             <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                             <Input 
                              placeholder="https://linkedin.com/company/..." 
                              className="pl-10"
                              value={footerForm.socials.linkedin}
                              onChange={e => setFooterForm({...footerForm, socials: {...footerForm.socials, linkedin: e.target.value}})}
                             />
                          </div>
                       </div>
                       <div className="space-y-1">
                          <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Twitter (X) URL</Label>
                          <div className="relative">
                             <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                             <Input 
                              placeholder="https://twitter.com/..." 
                              className="pl-10"
                              value={footerForm.socials.twitter}
                              onChange={e => setFooterForm({...footerForm, socials: {...footerForm.socials, twitter: e.target.value}})}
                             />
                          </div>
                       </div>
                       <div className="space-y-1">
                          <Label className="text-[9px] font-black uppercase tracking-widest ml-1">GitHub URL</Label>
                          <div className="relative">
                             <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                             <Input 
                              placeholder="https://github.com/..." 
                              className="pl-10"
                              value={footerForm.socials.github}
                              onChange={e => setFooterForm({...footerForm, socials: {...footerForm.socials, github: e.target.value}})}
                             />
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="pt-8 border-t border-border/20 flex justify-end">
                 <Button onClick={handleSaveFooter} disabled={isProcessing === 'footer'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                    {isProcessing === 'footer' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Stabilize Footer Mesh
                 </Button>
              </div>
           </Card>
        </TabsContent>

        {/* HERO CONFIG TAB */}
        <TabsContent value="HERO" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <Card className="border-none glass-card p-10 space-y-8">
                 <div className="flex justify-between items-start">
                    <div className="space-y-2">
                       <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                          <Rocket className="w-6 h-6 text-primary" /> Origin Configuration
                       </h3>
                       <p className="text-sm font-medium text-muted-foreground">Manage the technical snapshot for the Home Hero.</p>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                        <Label htmlFor="hero-visibility" className="text-[10px] font-black uppercase tracking-widest">Public Visibility</Label>
                        <Switch id="hero-visibility" checked={heroForm.isVisible} onCheckedChange={(c) => setHeroForm({...heroForm, isVisible: c})} />
                     </div>
                 </div>
                 <div className="space-y-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative (Supports \n)</Label>
                       <Textarea placeholder="Accelerate Scale. Command Success." value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="h-24 text-xl font-black rounded-2xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy (Subtitle)</Label>
                       <Textarea placeholder="The definitive integrated ecosystem..." value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="h-24 rounded-2xl" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Primary CTA Label</Label>
                          <Input value={heroForm.primaryCtaText} onChange={e => setHeroForm({...heroForm, primaryCtaText: e.target.value})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Primary Link</Label>
                          <Input value={heroForm.primaryCtaLink} onChange={e => setHeroForm({...heroForm, primaryCtaLink: e.target.value})} />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Animation Preset Mesh</Label>
                       <Select value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
                          <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-2xl">
                             {HERO_ANIMATION_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                 </div>
                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={handleSaveHero} disabled={isProcessing === 'hero'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                       {isProcessing === 'hero' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                       Stabilize Hero Node
                    </Button>
                 </div>
              </Card>
              <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4">
                   <Eye className="w-4 h-4" /> Live Orchestration Preview
                 </h4>
                 <div className="bg-background rounded-[3rem] border border-border/50 shadow-2xl overflow-hidden min-h-[600px] relative flex flex-col justify-center p-12">
                    <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
                    <div className="grid grid-cols-1 gap-12 relative z-10">
                       <div className="space-y-6">
                          <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">
                             {heroForm.title.split('\n').map((l, i) => <React.Fragment key={i}>{l}<br/></React.Fragment>)}
                          </h1>
                          <p className="text-sm font-medium text-muted-foreground line-clamp-3 max-w-md">{heroForm.subtitle}</p>
                       </div>
                       <div className="h-[250px] relative">
                          <HeroAnimation preset={heroForm.animationPreset} className="scale-75" />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </TabsContent>

        {/* ASSISTANT ORBIT CONFIG TAB */}
        <TabsContent value="ASSISTANT" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <Card className="border-none glass-card p-10 space-y-8">
                 <div className="flex justify-between items-start">
                    <div className="space-y-2">
                       <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                          <Bot className="w-6 h-6 text-primary" /> Assistant Lab
                       </h3>
                       <p className="text-sm font-medium text-muted-foreground">Orchestrate the central AI node and orbital service mesh.</p>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                        <Label htmlFor="assistant-visibility" className="text-[10px] font-black uppercase tracking-widest">Public Mesh Visibility</Label>
                        <Switch id="assistant-visibility" checked={assistantForm.isVisible} onCheckedChange={(c) => setAssistantForm({...assistantForm, isVisible: c})} />
                     </div>
                 </div>

                 <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2"><Type className="w-3 h-3" /> Section Title</Label>
                          <Input value={assistantForm.title} onChange={e => setAssistantForm({...assistantForm, title: e.target.value})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2"><AlignLeft className="w-3 h-3" /> Section Subtitle</Label>
                          <Input value={assistantForm.subtitle} onChange={e => setAssistantForm({...assistantForm, subtitle: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2"><Code className="w-3 h-3" /> Assistant SVG Markup</Label>
                       <Textarea 
                        placeholder="<svg>...</svg>" 
                        value={assistantForm.assistantSvg}
                        onChange={e => setAssistantForm({...assistantForm, assistantSvg: e.target.value})}
                        className="h-48 font-mono text-xs leading-relaxed rounded-2xl bg-gray-950 text-green-400"
                       />
                       <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1 italic">Handshake: SVG markup sanitized before stabilization.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                       <div className="space-y-4">
                          <div className="flex justify-between items-center px-1">
                             <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Maximize2 className="w-3 h-3" /> Assistant Size</Label>
                             <span className="text-xs font-black text-primary">{Math.round(assistantForm.assistantSize * 100)}%</span>
                          </div>
                          <Slider 
                            value={[assistantForm.assistantSize * 100]} 
                            onValueChange={(v) => setAssistantForm({...assistantForm, assistantSize: v[0] / 100})} 
                            min={50} max={150} step={1} 
                          />
                       </div>
                       <div className="space-y-4">
                          <div className="flex justify-between items-center px-1">
                             <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><RefreshCcw className="w-3 h-3" /> Orbit Velocity</Label>
                             <span className="text-xs font-black text-primary">{Math.round(assistantForm.orbitSpeed * 100)}%</span>
                          </div>
                          <Slider 
                            value={[assistantForm.orbitSpeed * 100]} 
                            onValueChange={(v) => setAssistantForm({...assistantForm, orbitSpeed: v[0] / 100})} 
                            min={10} max={200} step={1} 
                          />
                       </div>
                    </div>
                 </div>

                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={handleSaveAssistant} disabled={isProcessing === 'assistant'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                       {isProcessing === 'assistant' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                       Stabilize Assistant Mesh
                    </Button>
                 </div>
              </Card>

              <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4">
                   <Monitor className="w-4 h-4" /> Lab Preview
                 </h4>
                 <div className="bg-background rounded-[3rem] border border-border/50 shadow-2xl overflow-hidden h-[650px] relative flex items-center justify-center p-12">
                    <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
                    <div className="text-center relative z-10 pointer-events-none scale-75">
                        <div className="w-48 h-48 md:w-64 md:h-64 rounded-[4rem] bg-background/40 backdrop-blur-3xl border border-primary/20 shadow-2xl flex items-center justify-center overflow-hidden p-8" style={{ scale: assistantForm.assistantSize }}>
                           {assistantForm.assistantSvg ? (
                             <div className="w-full h-full text-primary" dangerouslySetInnerHTML={{ __html: assistantForm.assistantSvg }} />
                           ) : (
                             <Bot className="w-24 h-24 text-primary opacity-20" />
                           )}
                        </div>
                        <p className="mt-8 text-2xl font-black tracking-tighter">{assistantForm.title}</p>
                    </div>
                 </div>
              </div>
           </div>
        </TabsContent>

        {/* Dynamic Nodes Tabs */}
        {CMS_CATEGORIES.filter(c => !['TEAM', 'PARTNERS', 'PACKAGES'].includes(c.id)).map(cat => (
          <TabsContent key={cat.id} value={cat.id} className="animate-fade-in-up space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredNodes.map((node) => (
                <Card key={node.id} className="border-none glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                  <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{node.displayId}</p>
                        <CardTitle className="text-xl font-black truncate max-w-[180px]">{node.title}</CardTitle>
                     </div>
                     <StatusIndicator status={node.status === 'published' ? 'success' : 'pending'} label={node.status} />
                  </CardHeader>
                  <CardContent className="p-8 pt-0 space-y-6">
                     <p className="text-xs font-medium text-muted-foreground line-clamp-2 leading-relaxed">{node.description}</p>
                     <div className="flex items-center justify-between pt-6 border-t border-border/10">
                        <Link href={`/dashboard/cms/editor/${node.id}`}>
                           <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest">
                              <Code className="w-3.5 h-3.5" /> Node Architect
                           </Button>
                        </Link>
                        <div className="flex gap-1">
                           <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(node)} className="rounded-xl h-9 w-9 text-primary"><Edit3 className="w-4 h-4" /></Button>
                           <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                     </div>
                  </CardContent>
                </Card>
              ))}
              {filteredNodes.length === 0 && (
                <div className="col-span-full py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem]">
                   <EmptyState icon={cat.icon} title={`${cat.label} Registry Empty`} description="No content nodes resolved for this category." />
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Node Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedNode ? 'Synchronize Node' : 'Initialize Node'}</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate registry parameters for corporate technical discovery.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                   <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 text-lg font-bold" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug Node</Label>
                   <Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} />
                </div>
             </div>

             <div className="grid grid-cols-3 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                   <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}>
                      <SelectTrigger className="rounded-2xl h-11"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {CMS_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status</Label>
                   <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                      <SelectTrigger className="rounded-2xl h-11"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="draft">DRAFT</SelectItem>
                         <SelectItem value="published">LIVE MESH</SelectItem>
                         <SelectItem value="archived">ARCHIVED</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Icon Node</Label>
                   <Input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Narrative (Description)</Label>
                <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
