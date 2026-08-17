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
  MapPin, 
  Move, 
  User, 
  UserCheck,
  Banknote,
  Globe2,
  HelpCircle,
  DollarSign,
  MonitorCheck,
  AlertTriangle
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
import type { ManagedContentNode, ManagedCategory, ManagedStatus, ToolCategory, AssistantOrbitConfig, HeroAnimationPreset, PricingMode } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, updateDoc, where, collection, addDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { usePriceResolver } from '@/hooks/use-price-resolver';

const CMS_CATEGORIES: { id: ManagedCategory; label: string; icon: any; desc: string }[] = [
  { id: 'SYSTEM', label: 'Systems', icon: Cpu, desc: 'ERP, CRM, POS, LMS nodes.' },
  { id: 'TECHNOLOGY', label: 'Tech Stack', icon: Binary, desc: 'Technical tools, languages, and frameworks.' },
  { id: 'SERVICE', label: 'Services', icon: Zap, desc: 'Technical modules.' },
  { id: 'SOLUTION', label: 'Solutions', icon: Lightbulb, desc: 'Enterprise strategies.' },
  { id: 'INDUSTRY', label: 'Industries', icon: Briefcase, desc: 'Market sector architectures.' },
  { id: 'PORTFOLIO', label: 'Partner Mesh', icon: BadgeCheck, desc: 'Client logos and reputation nodes.' },
  { id: 'REQUIREMENT', label: 'Onboarding', icon: ClipboardList, desc: 'What we need to get started nodes.' },
  { id: 'PACKAGES', label: 'Packages', icon: PackageIcon, desc: 'Pricing tiers and service bundles.' },
  { id: 'BLOG', label: 'Blogs', icon: FileText, desc: 'Technical articles.' },
  { id: 'LEGAL', label: 'Legal Mesh', icon: Shield, desc: 'Privacy and Terms.' },
  { id: 'PAYMENT', label: 'Payment', icon: CreditCard, desc: 'Dynamic pricing nodes.' },
  { id: 'CUSTOM', label: 'Custom', icon: Layout, desc: 'Bespoke landing nodes.' }
];

const HERO_ANIMATION_OPTIONS: { value: HeroAnimationPreset; label: string }[] = [
  { value: 'BRAND_VISUAL', label: 'Corporate Brand Visual' },
  { value: 'NEURAL_MESH', label: 'Neural Mesh' },
  { value: 'LIQUID_BLOB', label: 'Liquid Blob' },
  { value: 'CYBER_GRID', label: 'Cyber Grid' },
  { value: 'ORBITAL_SYNCH', label: 'Orbital Synch' },
  { value: 'DATA_ASCENT', label: 'Data Ascent' },
  { value: 'V8_ENGINE', label: 'V8 Engine' },
  { value: 'PRISM_SHIFT', label: 'Prism Shift' },
  { value: 'RADAR_OVERSIGHT', label: 'Radar Oversight' },
  { value: 'HEX_FLOW', label: 'Hex Flow' },
  { value: 'COSMIC_DUST', label: 'Cosmic Dust' },
  { value: 'ORBITAL_VORTEX', label: 'Orbital Vortex' }
];

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'CAD', label: 'CA Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'GBP', label: 'Pound (£)' },
  { value: 'INR', label: 'Indian Rupee (₹)' },
  { value: 'LKR', label: 'Sri Lankan Rupee (Rs)' },
];

const COUNTRY_OVERRIDE_LIST = [
  { label: 'Canada', currency: 'CAD', key: 'CA' },
  { label: 'United States', currency: 'USD', key: 'US' },
  { label: 'United Kingdom', currency: 'GBP', key: 'GB' },
  { label: 'India', currency: 'INR', key: 'IN' },
  { label: 'Sri Lanka', currency: 'LKR', key: 'LK' }
];

/**
 * APN Pricing Simulation Hub
 * Inner component to handle simulation state for the preview mesh.
 */
function PricingSimulationNode({ 
  basePrice, 
  baseCurrency, 
  pricingMode, 
  countryPrices 
}: { 
  basePrice: number; 
  baseCurrency: string; 
  pricingMode: PricingMode; 
  countryPrices: Record<string, string>;
}) {
  const [simCountry, setSimCountry] = useState('US');
  const [simCurrency, setSimCurrency] = useState('USD');

  const resolved = usePriceResolver(
    basePrice, 
    baseCurrency, 
    pricingMode, 
    countryPrices, 
    { simulateCountry: simCountry, simulateCurrency: simCurrency }
  );

  const handleCountryChange = (countryKey: string) => {
    setSimCountry(countryKey);
    const targetCurr = COUNTRY_OVERRIDE_LIST.find(c => c.key === countryKey)?.currency || 'USD';
    setSimCurrency(targetCurr);
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between px-1">
          <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
             <MonitorCheck className="w-4 h-4" /> Global Propagation Simulation
          </h4>
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 uppercase font-black text-[8px]">Simulation Mesh</Badge>
       </div>

       <div className="p-8 bg-background border border-border/50 rounded-[2rem] shadow-2xl flex flex-col md:flex-row items-center gap-10">
          <div className="space-y-4 flex-1">
             <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mock Visitor Origin</Label>
             <Select value={simCountry} onValueChange={handleCountryChange}>
                <SelectTrigger className="h-12 rounded-2xl bg-secondary/10 border-transparent">
                   <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                   {COUNTRY_OVERRIDE_LIST.map(loc => (
                     <SelectItem key={loc.key} value={loc.key}>{loc.label} ({loc.currency})</SelectItem>
                   ))}
                </SelectContent>
             </Select>
             <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
               Test how this package node appears to a visitor from the selected geographical node.
             </p>
          </div>

          <div className="w-full md:w-auto min-w-[240px] p-8 bg-secondary/5 rounded-[2rem] border border-border/40 flex flex-col items-center justify-center text-center space-y-4">
             {resolved.isLoading ? (
               <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
             ) : (
               <>
                  <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/60">Resolved Production Price</p>
                  <div className="flex items-baseline gap-2">
                     <span className="text-4xl font-black tracking-tighter">
                        {resolved.symbol}{resolved.amount.toLocaleString()}
                     </span>
                     <span className="text-xs font-black uppercase text-muted-foreground">{resolved.currency}</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Badge variant={resolved.isFallback ? "outline" : "success"} className="text-[8px] px-3 py-1 font-black">
                      {resolved.isFallback ? 'REGISTRY FALLBACK' : 'VALIDATED OVERRIDE'}
                    </Badge>
                    <p className="text-[8px] font-medium text-muted-foreground uppercase">
                       Mode: {resolved.mode.replace('_', ' ')}
                    </p>
                  </div>
               </>
             )}
          </div>
       </div>
    </div>
  );
}

export default function CMSArchitect() {
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO' | 'TEAM' | 'ASSISTANT' | 'FOOTER'>('SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: 'SYSTEM' as ManagedCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: '' }, body: { html: '', css: '' }, metadata: {} as any
  });

  const [staffForm, setStaffForm] = useState({
    name: '',
    designation: '',
    category: 'leadership',
    bio: '',
    photoURL: '',
    socialLinks: {
      linkedin: '',
      twitter: '',
      github: ''
    },
    displayOrder: 0,
    isPublic: true,
    status: 'active'
  });

  // --- REGISTRY SYNC MESH ---
  const { data: allNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content');
  const { data: staffMembers, loading: loadingStaff } = useQueryMesh<any>('staff_members');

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
    isVisible: true
  });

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
        isVisible: heroDoc.isVisible ?? true
      });
    }
  }, [heroDoc]);

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => 
      n.category === activeTab && 
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [allNodes, activeTab, searchQuery]);

  const filteredStaff = useMemo(() => {
    return staffMembers.filter(s => 
      (s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.email?.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [staffMembers, searchQuery]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, slug: node.slug, description: node.description, category: node.category,
        status: node.status, displayOrder: node.displayOrder || 0, icon: node.icon || 'Cpu', image: node.image || '',
        websiteUrl: node.websiteUrl || '', isPublic: node.isPublic ?? true,
        seo: { title: node.seo?.title || '', description: node.seo?.description || '', keywords: node.seo?.keywords?.join(', ') || '' },
        body: node.body || { html: '', css: '' }, metadata: node.metadata || {
          basePrice: '',
          baseCurrency: 'USD',
          pricingMode: 'AUTO_CONVERSION' as PricingMode,
          countryPrices: {}
        }
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', category: (activeTab === 'HERO' || activeTab === 'TEAM' ) ? 'SYSTEM' : activeTab as ManagedCategory, 
        status: 'draft', displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '' }, body: { html: '', css: '' }, metadata: {
          basePrice: '',
          baseCurrency: 'USD',
          pricingMode: 'AUTO_CONVERSION' as PricingMode,
          countryPrices: {}
        }
      });
    }
    setIsDialogOpen(true);
  };

  const handleOpenStaffDialog = (staff: any | null = null) => {
    if (staff) {
      setSelectedStaff(staff);
      setStaffForm({
        name: staff.name || '',
        designation: staff.designation || '',
        category: staff.category || 'leadership',
        bio: staff.bio || '',
        photoURL: staff.photoURL || '',
        socialLinks: {
          linkedin: staff.socialLinks?.linkedin || '',
          twitter: staff.socialLinks?.twitter || '',
          github: staff.socialLinks?.github || ''
        },
        displayOrder: staff.displayOrder || 0,
        isPublic: staff.isPublic ?? true,
        status: staff.status || 'active'
      });
    } else {
      setSelectedStaff(null);
      setStaffForm({
        name: '', designation: '', category: 'leadership', bio: '', photoURL: '',
        socialLinks: { linkedin: '', twitter: '', github: '' },
        displayOrder: 0, isPublic: true, status: 'active'
      });
    }
    setIsTeamDialogOpen(true);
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

  const handleSaveStaff = async () => {
    if (!user || !selectedStaff?.id) return;
    setIsProcessing('staff');
    try {
      await updateDoc(doc(db, 'staff_members', selectedStaff.id), {
        ...staffForm,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Personnel Node Synchronized" });
      setIsTeamDialogOpen(false);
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

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">CMS Architect</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Orchestrate high-fidelity corporate narratives and technical toolings.</p>
        </div>
      </div>

      <Tabs defaultValue="SYSTEM" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          <TabsTrigger value="HERO" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2"><Rocket className="w-4 h-4" /> Hero</TabsTrigger>
          {CMS_CATEGORIES.map(cat => (
            <TabsTrigger key={cat.id} value={cat.id} className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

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
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Pulsing Badge Node</Label>
                       <Input placeholder="Operational Intelligence Mesh V8.0" value={heroForm.badge} onChange={e => setHeroForm({...heroForm, badge: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative (Use \n for line breaks)</Label>
                       <Textarea placeholder="Accelerate Scale. \nCommand Success." value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="h-24 text-xl font-black rounded-2xl" />
                       <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1 italic">Note: The final line after \n will be highlighted in lime.</p>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy (Subtitle)</Label>
                       <Textarea placeholder="The definitive integrated ecosystem..." value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="h-24 rounded-2xl" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2">Primary Action Node</h4>
                          <div className="space-y-4">
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Label</Label>
                                <Input value={heroForm.primaryCtaText} onChange={e => setHeroForm({...heroForm, primaryCtaText: e.target.value})} />
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">URL / Registry Path</Label>
                                <Input value={heroForm.primaryCtaLink} onChange={e => setHeroForm({...heroForm, primaryCtaLink: e.target.value})} />
                             </div>
                          </div>
                       </div>
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2">Secondary Action Node</h4>
                          <div className="space-y-4">
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Label</Label>
                                <Input value={heroForm.secondaryCtaText} onChange={e => setHeroForm({...heroForm, secondaryCtaText: e.target.value})} />
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">URL / Registry Path</Label>
                                <Input value={heroForm.secondaryCtaLink} onChange={e => setHeroForm({...heroForm, secondaryCtaLink: e.target.value})} />
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-border/20">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                         <Sparkles className="w-4 h-4" /> HERO ANIMATION DESIGN
                       </h4>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Visual Preset Mesh</Label>
                          <Select value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
                             <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                             <SelectContent className="rounded-2xl">
                                {HERO_ANIMATION_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-secondary/5 rounded-[2rem] border border-border/50 mt-4">
                          <div className="space-y-4">
                             <div className="flex justify-between items-center px-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><RefreshCcw className="w-3 h-3" /> Warp Speed</Label>
                                <span className="text-xs font-black text-primary">{heroForm.animationSpeed.toFixed(1)}x</span>
                             </div>
                             <Slider 
                               value={[heroForm.animationSpeed * 10]} 
                               onValueChange={(v) => setHeroForm({...heroForm, animationSpeed: v[0] / 10})} 
                               min={1} max={30} step={1} 
                             />
                          </div>
                          <div className="space-y-4">
                             <div className="flex justify-between items-center px-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Move className="w-3 h-3" /> Mesh Scale</Label>
                                <span className="text-xs font-black text-primary">{heroForm.animationScale.toFixed(1)}x</span>
                             </div>
                             <Slider 
                               value={[heroForm.animationScale * 10]} 
                               onValueChange={(v) => setHeroForm({...heroForm, animationScale: v[0] / 10})} 
                               min={5} max={20} step={1} 
                             />
                          </div>
                       </div>
                    </div>
                 </div>
                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={handleSaveHero} disabled={isProcessing === 'hero'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                       {isProcessing === 'hero' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-5 h-5" />}
                       Stabilize Hero Mesh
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
                          <div className="inline-flex items-center rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">
                             {heroForm.badge}
                          </div>
                          <h1 className="text-4xl font-black tracking-tighter leading-none">
                             {heroForm.title.split('\n').map((l, i, arr) => (
                                <span key={i} className={cn(i === arr.length - 1 ? "text-apn-lime" : "")}>
                                   {l}<br/>
                                </span>
                             ))}
                          </h1>
                          <p className="text-sm font-medium text-muted-foreground line-clamp-3 max-w-md">{heroForm.subtitle}</p>
                       </div>
                       <div className="h-[250px] relative">
                          <HeroAnimation 
                            preset={heroForm.animationPreset} 
                            speed={heroForm.animationSpeed} 
                            scale={heroForm.animationScale}
                          />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </TabsContent>

        {/* TEAM TAB: Specialized Personnel Management */}
        <TabsContent value="TEAM" className="animate-fade-in-up space-y-8">
           <div className="flex justify-between items-center bg-secondary/10 p-6 rounded-[2rem] border border-border/50">
              <div className="relative w-full max-w-md">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                 <Input placeholder="Search The Collective..." className="pl-12 h-12" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <Badge variant="outline" className="px-6 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary">
                 {filteredStaff.length} Public Identity Nodes
              </Badge>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredStaff.map((member) => (
                <Card key={member.id} className="border-none glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                  <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
                     <div className="flex items-center gap-4">
                        <Avatar className="h-14 w-14 border-2 border-primary/10">
                           <AvatarImage src={member.photoURL} />
                           <AvatarFallback className="font-black text-primary bg-primary/5">{member.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1">
                           <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">ORDER {member.displayOrder}</p>
                           <CardTitle className="text-xl font-black truncate">{member.name}</CardTitle>
                        </div>
                     </div>
                     <StatusIndicator status={member.isPublic ? 'success' : 'pending'} label={member.isPublic ? 'PUBLIC' : 'INTERNAL'} />
                  </CardHeader>
                  <CardContent className="p-8 pt-0 space-y-6">
                     <p className="text-xs font-black uppercase tracking-widest text-primary/80">{member.designation}</p>
                     <p className="text-xs font-medium text-muted-foreground line-clamp-2 leading-relaxed">{member.bio || 'Professional identity narrative synchronizing...'}</p>
                     <div className="flex items-center justify-between pt-6 border-t border-border/10">
                        <div className="flex gap-2">
                           {member.socialLinks?.linkedin && <Linkedin className="w-4 h-4 text-muted-foreground" />}
                           {member.socialLinks?.twitter && <Twitter className="w-4 h-4 text-muted-foreground" />}
                           {member.socialLinks?.github && <Github className="w-4 h-4 text-muted-foreground" />}
                        </div>
                        <div className="flex gap-1">
                           <button onClick={() => handleOpenStaffDialog(member)} className="p-2 rounded-xl hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-colors">
                              <Edit3 className="w-4 h-4" />
                           </button>
                        </div>
                     </div>
                  </CardContent>
                </Card>
              ))}
           </div>
        </TabsContent>

        {/* Dynamic Managed Content Tabs */}
        {CMS_CATEGORIES.filter(c => !['HERO', 'TEAM'].includes(c.id)).map(cat => (
          <TabsContent key={cat.id} value={cat.id} className="animate-fade-in-up space-y-8">
            <div className="flex justify-end">
               <Button onClick={() => handleOpenDialog()} className="gap-2 rounded-2xl shadow-xl">
                  <Plus className="w-5 h-5" /> Initialize {cat.label} Node
               </Button>
            </div>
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
                     
                     {/* SPECIALIZED PACKAGES TELEMETRY */}
                     {cat.id === 'PACKAGES' && (
                        <div className="grid grid-cols-2 gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                           <div className="space-y-1">
                              <p className="text-[8px] font-black uppercase text-muted-foreground">Mode</p>
                              <Badge variant="outline" className="text-[7px] font-black">{node.metadata?.pricingMode?.replace('_', ' ') || 'AUTO'}</Badge>
                           </div>
                           <div className="space-y-1 text-right">
                              <p className="text-[8px] font-black uppercase text-muted-foreground">Capital Base</p>
                              <p className="text-xs font-black">{node.metadata?.baseCurrency} {node.metadata?.basePrice}</p>
                           </div>
                           {node.metadata?.pricingMode === 'MANUAL_COUNTRY' && (
                             <div className="col-span-2 pt-2 border-t border-border/10">
                                <p className="text-[8px] font-black uppercase text-muted-foreground">Manual Overrides: <span className="text-primary">{Object.keys(node.metadata?.countryPrices || {}).length} Nodes</span></p>
                             </div>
                           )}
                        </div>
                     )}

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

             {/* PRICING MESH: Exclusive to PACKAGES category */}
             {form.category === 'PACKAGES' && (
               <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-12 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-4">
                        <Banknote className="w-6 h-6 text-primary" />
                        <h4 className="text-xl font-black tracking-tight uppercase">Pricing Orchestration</h4>
                     </div>
                     <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 uppercase font-black text-[9px]">Registry Node</Badge>
                  </div>

                  {/* SIMULATION MESH (Preview) */}
                  <PricingSimulationNode 
                    basePrice={parseFloat(form.metadata.basePrice) || 0} 
                    baseCurrency={form.metadata.baseCurrency} 
                    pricingMode={form.metadata.pricingMode} 
                    countryPrices={form.metadata.countryPrices} 
                  />

                  {/* STEP 1: CONVERSION PROTOCOL */}
                  <div className="p-6 bg-background/50 rounded-3xl border border-border/50 space-y-6">
                    <div className="flex items-center justify-between">
                       <div className="space-y-1">
                          <Label className="text-sm font-black uppercase tracking-tight">Automatically convert this package price by visitor currency?</Label>
                          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">Enables global exchange rate mesh propagation.</p>
                       </div>
                       <Switch 
                        checked={form.metadata.pricingMode === 'AUTO_CONVERSION'} 
                        onCheckedChange={(checked) => setForm({
                          ...form, 
                          metadata: {
                            ...form.metadata, 
                            pricingMode: checked ? 'AUTO_CONVERSION' : 'MANUAL_COUNTRY'
                          }
                        })} 
                       />
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-secondary/10 rounded-2xl">
                       <HelpCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                       <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                         When ACTIVE, the system utilizing a 1-hour liquid cache mesh of global exchange rates to project prices. When INACTIVE, you must define exact regional nodes or use the fallback.
                       </p>
                    </div>
                  </div>
                  
                  {/* STEP 2: BASE CAPITAL (ALWAYS REQUIRED) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-primary/10">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Base Capital Value (Global Fallback Node)</Label>
                        <div className="relative">
                           <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                           <Input 
                            type="number" 
                            placeholder="0.00" 
                            value={form.metadata.basePrice} 
                            onChange={e => setForm({...form, metadata: {...form.metadata, basePrice: e.target.value}})} 
                            className="h-14 pl-12 font-black text-2xl bg-background"
                           />
                        </div>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest ml-1 italic text-center">Note: This is the definitive fallback node for all unspecified regions.</p>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Base Currency Node</Label>
                        <Select value={form.metadata.baseCurrency} onValueChange={v => setForm({...form, metadata: {...form.metadata, baseCurrency: v}})}>
                           <SelectTrigger className="rounded-2xl h-14 bg-background"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {CURRENCY_OPTIONS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>

                  {/* STEP 3: MANUAL OVERRIDES (ONLY IF AUTO_CONVERSION IS OFF) */}
                  {form.metadata.pricingMode === 'MANUAL_COUNTRY' && (
                    <div className="space-y-8 pt-8 border-t border-primary/10 animate-fade-in-up">
                       <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-3">
                             <Globe2 className="w-5 h-5 text-primary" />
                             <h5 className="text-[10px] font-black uppercase tracking-widest">Country Override Ledger</h5>
                          </div>
                          <Badge variant="outline" className="text-[7px] font-black uppercase">Fixed Pricing Mesh</Badge>
                       </div>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          {COUNTRY_OVERRIDE_LIST.map(loc => (
                            <div key={loc.key} className="space-y-2 p-6 bg-background rounded-[1.5rem] border border-border/50 shadow-sm hover:border-primary/40 transition-all group">
                               <div className="flex justify-between items-center px-1 mb-1">
                                  <Label className="text-[9px] font-black uppercase opacity-60 group-hover:text-primary transition-colors">{loc.label}</Label>
                                  <Badge variant="secondary" className="h-4 px-1.5 text-[7px] font-black opacity-40 uppercase">{loc.currency}</Badge>
                               </div>
                               <div className="relative">
                                  <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30" />
                                  <Input 
                                    placeholder="0.00" 
                                    value={form.metadata.countryPrices?.[loc.key] || ''} 
                                    onChange={e => setForm({...form, metadata: {...form.metadata, countryPrices: {...form.metadata.countryPrices, [loc.key]: e.target.value}}})} 
                                    className="h-11 pl-10 rounded-xl bg-secondary/5 border-transparent focus:bg-background"
                                  />
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                  )}

                  <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4 shadow-inner">
                     <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                     <p className="text-[10px] font-bold text-primary/80 uppercase tracking-widest leading-relaxed">
                        Precision Guard: All pricing parameters are forensicially synchronized with the global capital mesh. Ensure base currency matches the primary operational hub.
                     </p>
                  </div>
               </div>
             )}

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Narrative (Description)</Label>
                <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Personnel Architect Dialog (TEAM) */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <UserCheck className="w-8 h-8 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Personnel Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate public identity parameters for The Collective.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Name</Label>
                      <Input value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} className="h-12 font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Corporate Designation</Label>
                      <Input value={staffForm.designation} onChange={e => setStaffForm({...staffForm, designation: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Badge Category</Label>
                      <Select value={staffForm.category} onValueChange={(v: any) => setStaffForm({...staffForm, category: v})}>
                         <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="leadership">LEADERSHIP</SelectItem>
                            <SelectItem value="core-team">CORE TEAM</SelectItem>
                            <SelectItem value="advisory">ADVISORY</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Visual Profile URL</Label>
                      <Input value={staffForm.photoURL} onChange={e => setStaffForm({...staffForm, photoURL: e.target.value})} placeholder="https://..." />
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Order</Label>
                         <Input type="number" value={staffForm.displayOrder} onChange={e => setStaffForm({...staffForm, displayOrder: parseInt(e.target.value) || 0})} />
                      </div>
                      <div className="flex flex-col justify-center space-y-2 pt-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Public Toggle</Label>
                         <Switch checked={staffForm.isPublic} onCheckedChange={(c) => setStaffForm({...staffForm, isPublic: c})} />
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Narrative (Bio)</Label>
                <Textarea value={staffForm.bio} onChange={e => setStaffForm({...staffForm, bio: e.target.value})} className="min-h-[100px] rounded-2xl" placeholder="Professional trajectory..." />
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <LinkIcon className="w-4 h-4" /> Social Handshake Mesh
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">LinkedIn</Label>
                      <Input value={staffForm.socialLinks.linkedin} onChange={e => setStaffForm({...staffForm, socialLinks: {...staffForm.socialLinks, linkedin: e.target.value}})} placeholder="https://..." />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Twitter (X)</Label>
                      <Input value={staffForm.socialLinks.twitter} onChange={e => setStaffForm({...staffForm, socialLinks: {...staffForm.socialLinks, twitter: e.target.value}})} placeholder="https://..." />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">GitHub</Label>
                      <Input value={staffForm.socialLinks.github} onChange={e => setStaffForm({...staffForm, socialLinks: {...staffForm.socialLinks, github: e.target.value}})} placeholder="https://..." />
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsTeamDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveStaff} disabled={isProcessing !== null} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'staff' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Personnel Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
