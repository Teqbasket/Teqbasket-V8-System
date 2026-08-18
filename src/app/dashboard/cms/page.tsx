'use client';

import React, { useState, useMemo, useRef } from 'react';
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
  AlertTriangle,
  Smartphone,
  MousePointer2,
  Upload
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
import type { ManagedContentNode, ManagedCategory, ManagedStatus, ToolCategory, AssistantOrbitConfig, HeroAnimationPreset, PricingMode, HeroAnimationPresetConfig } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, updateDoc, where, collection, addDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { usePriceResolver } from '@/hooks/use-price-resolver';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';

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
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: 'SYSTEM' as ManagedCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: '' }, body: { html: '', css: '' }, metadata: {} as any
  });

  const { data: allNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content');
  const { data: staffMembers } = useQueryMesh<any>('staff_members');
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

  const selectedAnimationConfig = useMemo(() => 
    HERO_ANIMATIONS.find(a => a.id === heroForm.animationPreset), 
    [heroForm.animationPreset]
  );

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => n.category === activeTab && (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [allNodes, activeTab, searchQuery]);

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

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, slug: node.slug, description: node.description, category: node.category,
        status: node.status, displayOrder: node.displayOrder || 0, icon: node.icon || 'Cpu', image: node.image || '',
        websiteUrl: node.websiteUrl || '', isPublic: node.isPublic ?? true,
        seo: { title: node.seo?.title || '', description: node.seo?.description || '', keywords: node.seo?.keywords?.join(', ') || '' },
        body: node.body || { html: '', css: '' }, metadata: node.metadata || {}
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', category: (activeTab === 'HERO' || activeTab === 'TEAM' ) ? 'SYSTEM' : activeTab as ManagedCategory, 
        status: 'draft', displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '' }, body: { html: '', css: '' }, metadata: {}
      });
    }
    setIsDialogOpen(true);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsProcessing('upload');
    const storagePath = `cms/logos/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      () => {},
      (error) => {
        toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        setIsProcessing(null);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        setForm(prev => ({ ...prev, image: url }));
        setIsProcessing(null);
        toast({ title: "Logo Synchronized" });
      }
    );
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeManagedNode({
        ...form,
        id: selectedNode?.id
      });
      if (result.success) {
        toast({ title: "Registry Node Stabilized" });
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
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
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
            <TabsTrigger value="HERO" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2"><Rocket className="w-4 h-4" /> Hero</TabsTrigger>
            {CMS_CATEGORIES.map(cat => (
              <TabsTrigger key={cat.id} value={cat.id} className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
                <cat.icon className="w-4 h-4" /> {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {activeTab !== 'HERO' && (
            <div className="flex gap-4 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Filter Registry..." className="pl-12 rounded-2xl h-12" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <Button onClick={() => handleOpenDialog()} className="h-12 rounded-2xl gap-2 shadow-2xl">
                 <Plus className="w-5 h-5" /> Initialize Node
              </Button>
            </div>
          )}
        </div>

        <TabsContent value="HERO" className="animate-fade-in-up space-y-8">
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
                        <Switch id="hero-visibility" checked={heroForm.isVisible} onCheckedChange={(c) => setHeroForm({...heroForm, isVisible: c})} />
                     </div>
                 </div>

                 <div className="space-y-6 overflow-y-auto max-h-[600px] custom-scrollbar pr-4">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Pulsing Badge Node</Label>
                       <Input placeholder="Operational Intelligence Mesh V8.0" value={heroForm.badge} onChange={e => setHeroForm({...heroForm, badge: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative</Label>
                       <Textarea placeholder="Accelerate Scale. \nCommand Success." value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="h-24 text-xl font-black rounded-2xl" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy (Subtitle)</Label>
                       <Textarea placeholder="The definitive integrated ecosystem..." value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="h-24 rounded-2xl" />
                    </div>

                    <div className="space-y-4 pt-6 border-t border-border/20">
                       <div className="flex justify-between items-center px-1">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                            <Sparkles className="w-4 h-4" /> HERO ANIMATION DESIGN
                          </h4>
                          <div className="flex gap-2">
                             {selectedAnimationConfig?.supportsLogo && <Badge variant="outline" className="text-[7px] font-black bg-primary/5 border-primary/20">LOGO READY</Badge>}
                             {selectedAnimationConfig?.supportsParticles && <Badge variant="outline" className="text-[7px] font-black bg-accent/5 border-accent/20">PARTICLES</Badge>}
                             {selectedAnimationConfig?.supportsGlow && <Badge variant="outline" className="text-[7px] font-black bg-apn-lime/5 border-apn-lime/20">GLOW READY</Badge>}
                          </div>
                       </div>
                       
                       <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Preset Mesh</Label>
                          <Select value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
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
                              placeholder="// Arguments: ctx, w, h, t, intensity, COLORS&#10;ctx.fillStyle = COLORS.cyan;&#10;ctx.fillRect(w/2, h/2, 50, 50);" 
                              className="font-mono text-[11px] h-64 bg-gray-950 text-green-400 rounded-2xl p-6 border-primary/20 leading-relaxed"
                              value={heroForm.customCanvasCode}
                              onChange={e => setHeroForm({...heroForm, customCanvasCode: e.target.value})}
                            />
                            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                               <p className="text-[9px] font-medium text-muted-foreground leading-relaxed italic">
                                  Scoped parameters: <span className="text-primary font-bold">ctx</span> (Canvas2D), <span className="text-primary font-bold">w/h</span> (Viewport), <span className="text-primary font-bold">t</span> (Temporal Delta), <span className="text-primary font-bold">intensity</span> (User Scale), <span className="text-primary font-bold">COLORS</span> (Brand Triad).
                               </p>
                            </div>
                         </div>
                       )}
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-secondary/5 rounded-[2rem] border border-border/50 mt-4">
                          <div className="space-y-4">
                             <div className="flex justify-between items-center px-1">
                                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><RefreshCcw className="w-3 h-3" /> Propagation Speed</Label>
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
                                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Move className="w-3 h-3" /> Technical Intensity</Label>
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
                             {heroForm.title.split('\n').map((l, i, arr) => (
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
        </TabsContent>

        {/* Dynamic Category List */}
        <TabsContent value={activeTab} className="animate-fade-in-up">
           {loadingNodes ? (
             <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
           ) : filteredNodes.length === 0 ? (
             <EmptyState icon={Layout} title="Registry Quiescent" description={`No nodes initialized for ${activeTab}.`} />
           ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {filteredNodes.map(node => (
                 <Card key={node.id} className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden">
                    <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                       <div className="w-12 h-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                          {node.image ? (
                            <Image src={node.image} alt="" width={32} height={32} className="object-contain" />
                          ) : <FileText className="w-6 h-6 text-primary" />}
                       </div>
                       <StatusIndicator status={node.status} label={node.status} />
                    </CardHeader>
                    <CardContent className="p-8 pt-0 space-y-6">
                       <div className="space-y-1">
                          <h3 className="text-xl font-black truncate">{node.title}</h3>
                          <p className="text-[9px] font-mono text-muted-foreground uppercase">/{node.slug}</p>
                       </div>
                       <div className="flex justify-between items-center pt-6 border-t border-border/10">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(node)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest bg-secondary/50">
                             <Edit3 className="w-3.5 h-3.5" /> Edit
                          </Button>
                          <Link href={`/dashboard/cms/editor/${node.id}`}>
                             <Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest text-primary hover:bg-primary/5">
                                <Code className="w-3.5 h-3.5" /> Architect
                             </Button>
                          </Link>
                       </div>
                    </CardContent>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>
      </Tabs>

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
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Title</Label>
                   <Input placeholder="e.g. Technical CRM Node" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 font-bold" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Slug</Label>
                   <Input placeholder="e.g. erp-mesh" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-12 font-mono" />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Narrative Summary</Label>
                <Textarea placeholder="Core value proposition..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-border/20">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Category Domain</Label>
                   <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {CMS_CATEGORIES.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Lifecycle Status</Label>
                   <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                      <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="draft">DRAFT (REGISTRY)</SelectItem>
                         <SelectItem value="published">PUBLISHED (PUBLIC)</SelectItem>
                         <SelectItem value="archived">ARCHIVED (STABILIZED)</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {/* IMAGE / LOGO UPLOAD MESH */}
             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                   <ImageIcon className="w-4 h-4" /> Technical Asset (Logo)
                </h4>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                   <div className="relative group shrink-0">
                      <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner">
                         {form.image ? (
                           <Image src={form.image} alt="" width={64} height={64} className="object-contain" />
                         ) : (
                           <ImageIcon className="w-8 h-8 text-muted-foreground/20" />
                         )}
                      </div>
                      <button 
                        onClick={() => logoInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all"
                      >
                         <Upload className="w-4 h-4" />
                      </button>
                      <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                   </div>
                   <div className="flex-1 space-y-3">
                      <p className="text-sm font-black">Tool/System Logo</p>
                      <p className="text-[10px] text-muted-foreground leading-relaxed uppercase tracking-wider">
                         Upload a vector or high-resolution PNG node for this technical asset. 
                      </p>
                      <div className="relative pt-2">
                        <LinkIcon className="absolute left-3 top-[calc(50%+4px)] -translate-y-1/2 w-3 h-3 text-muted-foreground/40" />
                        <Input 
                          placeholder="Or paste external URL..." 
                          value={form.image} 
                          onChange={e => setForm({...form, image: e.target.value})} 
                          className="h-10 text-[10px] pl-9"
                        />
                      </div>
                   </div>
                </div>
             </div>

             {/* SEO CONFIGURATION MESH */}
             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Discovery Optimization (SEO)</h4>
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Meta Title</Label>
                      <Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} className="h-11 rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Meta Description</Label>
                      <Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} className="rounded-xl h-24" />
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
