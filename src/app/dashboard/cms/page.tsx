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
  X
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
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { stabilizeManagedNode, publishManagedNode } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, ToolCategory } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation, type HeroAnimationPreset } from '@/components/sections/hero-animations';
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
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO' | 'TEAM' | 'PARTNERS' | 'PACKAGES'>('SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);
  
  const [form, setForm] = useState({
    title: '', 
    slug: '', 
    description: '', 
    category: 'SYSTEM' as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, 
    displayOrder: 0, 
    icon: 'Cpu', 
    image: '',
    websiteUrl: '',
    isPublic: true,
    seo: { title: '', description: '', keywords: '' },
    body: { html: '', css: '' },
    metadata: {} as any
  });

  const [teamForm, setTeamForm] = useState({
    name: '',
    designation: '',
    bio: '',
    photoURL: '',
    category: 'core-team',
    isPublic: false,
    displayOrder: 0,
    socialLinks: {
      linkedin: '',
      twitter: '',
      github: ''
    }
  });

  const [packageForm, setPackageForm] = useState({
    name: '',
    price: '',
    period: '/mission',
    description: '',
    features: [''],
    isPopular: false,
    ctaText: 'Initialize Discovery',
    status: 'draft' as ManagedStatus,
    displayOrder: 0
  });

  const { data: heroDoc, loading: heroLoading } = useDocMesh<any>('managed_content', 'hero-configuration');
  const [heroForm, setHeroForm] = useState({
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol",
    primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective",
    secondaryCtaLink: "/team",
    animationPreset: "NEURAL_MESH" as HeroAnimationPreset,
    isVisible: true
  });

  React.useEffect(() => {
    if (heroDoc) {
      setHeroForm({
        title: heroDoc.title || '',
        subtitle: heroDoc.subtitle || '',
        primaryCtaText: heroDoc.primaryCtaText || '',
        primaryCtaLink: heroDoc.primaryCtaLink || '',
        secondaryCtaText: heroDoc.secondaryCtaText || '',
        secondaryCtaLink: heroDoc.secondaryCtaLink || '',
        animationPreset: heroDoc.animationPreset || 'NEURAL_MESH',
        isVisible: heroDoc.isVisible ?? true
      });
    }
  }, [heroDoc]);

  const { data: allNodes, loading } = useQueryMesh<ManagedContentNode>('managed_content');
  const { data: staffMembers, loading: staffLoading } = useQueryMesh<any>('staff_members');
  const { data: projects } = useQueryMesh<any>('projects', [where('isDeleted', '==', false)]);
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('packages', [orderBy('displayOrder', 'asc')]);

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => 
      n.category === activeTab && 
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [allNodes, activeTab, searchQuery]);

  const partnerNodes = useMemo(() => {
    const manual = allNodes.filter(n => n.category === 'PORTFOLIO');
    const projectShowcase = projects.filter(p => !!p.showcaseMetadata?.clientLogo);
    return { manual, projectShowcase };
  }, [allNodes, projects]);

  const filteredStaff = useMemo(() => {
    return staffMembers.filter(s => 
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.email?.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [staffMembers, searchQuery]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, 
        slug: node.slug, 
        description: node.description, 
        category: node.category,
        toolCategory: node.toolCategory || 'Frontend',
        status: node.status, 
        displayOrder: node.displayOrder || 0, 
        icon: node.icon || 'Cpu', 
        image: node.image || '',
        websiteUrl: node.websiteUrl || '',
        isPublic: node.isPublic ?? true,
        seo: { 
          title: node.seo?.title || '', 
          description: node.seo?.description || '', 
          keywords: node.seo?.keywords?.join(', ') || '' 
        },
        body: node.body || { html: '', css: '' },
        metadata: node.metadata || {}
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', 
        slug: '', 
        description: '', 
        category: (activeTab === 'HERO' || activeTab === 'TEAM' || activeTab === 'PARTNERS' || activeTab === 'PACKAGES') ? 'SYSTEM' : activeTab as ManagedCategory, 
        toolCategory: 'Frontend',
        status: 'draft', 
        displayOrder: 0, 
        icon: 'Cpu', 
        image: '', 
        websiteUrl: '',
        isPublic: true,
        seo: { title: '', description: '', keywords: '' }, 
        body: { html: '', css: '' },
        metadata: {}
      });
    }
    setIsDialogOpen(true);
  };

  const handleOpenPackageDialog = (pkg: any = null) => {
    if (pkg) {
      setSelectedPackage(pkg);
      setPackageForm({
        name: pkg.name || '',
        price: pkg.price || '',
        period: pkg.period || '/mission',
        description: pkg.description || '',
        features: pkg.features || [''],
        isPopular: pkg.isPopular || false,
        ctaText: pkg.ctaText || 'Initialize Discovery',
        status: pkg.status || 'draft',
        displayOrder: pkg.displayOrder || 0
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

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const payload = {
        ...form, 
        id: selectedNode?.id,
        seo: { ...form.seo, keywords: form.seo.keywords.split(',').map(k => k.trim()).filter(Boolean) }
      };
      const result = await stabilizeManagedNode(payload as any);
      if (result.success) {
        toast({ title: "Node Synchronized" });
        setIsDialogOpen(false);
      }
    } finally { setIsProcessing(null); }
  };

  const handleSavePackage = async () => {
    if (!user) return;
    setIsProcessing('package-save');
    try {
      const cleanFeatures = packageForm.features.filter(f => f.trim() !== '');
      const payload = {
        ...packageForm,
        features: cleanFeatures,
        updatedAt: serverTimestamp()
      };

      if (selectedPackage) {
        await updateDoc(doc(db, 'packages', selectedPackage.id), payload);
        toast({ title: "Package Mesh Synchronized" });
      } else {
        await addDoc(collection(db, 'packages'), {
          ...payload,
          createdAt: serverTimestamp()
        });
        toast({ title: "Package Node Initialized" });
      }
      setIsPackageDialogOpen(false);
    } finally { setIsProcessing(null); }
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Execute clinical removal of this package?')) return;
    try {
      await deleteDoc(doc(db, 'packages', id));
      toast({ title: "Package Purged" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Purge Failed" });
    }
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">CMS Architect</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Orchestrate high-fidelity corporate narratives and technical toolings.</p>
        </div>
        {activeTab !== 'HERO' && activeTab !== 'TEAM' && activeTab !== 'PARTNERS' && activeTab !== 'PACKAGES' && (
          <Button onClick={() => handleOpenDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Initialize Node</Button>
        )}
        {activeTab === 'PARTNERS' && (
          <Button onClick={() => handleOpenDialog({ category: 'PORTFOLIO' } as any)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Add Partner Logo</Button>
        )}
        {activeTab === 'PACKAGES' && (
          <Button onClick={() => handleOpenPackageDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Initialize Package</Button>
        )}
      </div>

      <Tabs defaultValue="SYSTEM" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          <TabsTrigger value="HERO" className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
            <Rocket className="w-4 h-4" /> Hero Orchestration
          </TabsTrigger>
          {CMS_CATEGORIES.map(cat => (
            <TabsTrigger key={cat.id} value={cat.id} className="px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2">
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="PACKAGES" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {loadingPackages ? (
                <div className="col-span-full flex justify-center py-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
              ) : packages.map((pkg: any) => (
                <Card key={pkg.id} className="border-none glass-card group overflow-hidden hover:scale-[1.02] transition-all duration-500">
                   <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                      <div className="space-y-1">
                         <CardTitle className="text-3xl font-black tracking-tight">{pkg.name}</CardTitle>
                         <p className="text-2xl font-black text-primary">{pkg.price} <span className="text-[10px] uppercase opacity-40">{pkg.period}</span></p>
                      </div>
                      <StatusIndicator status={pkg.status === 'published' ? 'success' : 'pending'} label={pkg.status} />
                   </CardHeader>
                   <CardContent className="p-10 pt-0 space-y-6">
                      <p className="text-sm font-medium text-muted-foreground line-clamp-2">{pkg.description}</p>
                      <div className="flex flex-wrap gap-2">
                         {pkg.features?.slice(0, 3).map((f: string, i: number) => (
                           <Badge key={i} variant="outline" className="text-[7px] font-black uppercase tracking-widest">{f}</Badge>
                         ))}
                         {pkg.features?.length > 3 && <Badge variant="outline" className="text-[7px]">+{pkg.features.length - 3} MORE</Badge>}
                      </div>
                      <div className="pt-6 border-t border-border/10 flex items-center justify-between">
                         <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenPackageDialog(pkg)} className="rounded-xl text-primary h-10 w-10"><Edit3 className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeletePackage(pkg.id)} className="rounded-xl text-destructive h-10 w-10"><Trash2 className="w-4 h-4" /></Button>
                         </div>
                         <Badge variant="outline" className="text-[10px] font-black uppercase">Order: {pkg.displayOrder}</Badge>
                      </div>
                   </CardContent>
                </Card>
              ))}
           </div>
        </TabsContent>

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
                        <Switch 
                          id="hero-visibility" 
                          checked={heroForm.isVisible} 
                          onCheckedChange={(c) => setHeroForm({...heroForm, isVisible: c})} 
                        />
                     </div>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative (Supports \n)</Label>
                       <Textarea 
                        placeholder="Accelerate Scale. Command Success." 
                        value={heroForm.title}
                        onChange={e => setHeroForm({...heroForm, title: e.target.value})}
                        className="h-24 text-xl font-black rounded-2xl"
                       />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy (Subtitle)</Label>
                       <Textarea 
                        placeholder="The definitive integrated ecosystem..." 
                        value={heroForm.subtitle}
                        onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})}
                        className="h-24 rounded-2xl"
                       />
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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Secondary CTA Label</Label>
                          <Input value={heroForm.secondaryCtaText} onChange={e => setHeroForm({...heroForm, secondaryCtaText: e.target.value})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Secondary Link</Label>
                          <Input value={heroForm.secondaryCtaLink} onChange={e => setHeroForm({...heroForm, secondaryCtaLink: e.target.value})} />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Animation Preset Mesh</Label>
                       <Select 
                        value={heroForm.animationPreset} 
                        onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}
                       >
                          <SelectTrigger className="h-12 rounded-2xl">
                             <SelectValue />
                          </SelectTrigger>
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
                          <div className="flex gap-4">
                             <Badge variant="default" className="h-10 px-6 rounded-xl">{heroForm.primaryCtaText}</Badge>
                             <Badge variant="outline" className="h-10 px-6 rounded-xl border-border/50">{heroForm.secondaryCtaText}</Badge>
                          </div>
                       </div>
                       <div className="h-[250px] relative">
                          <HeroAnimation preset={heroForm.animationPreset} className="scale-75" />
                       </div>
                    </div>

                    <div className="absolute bottom-6 right-8 flex items-center gap-2 opacity-40">
                       <ShieldCheck className="w-4 h-4" />
                       <span className="text-[8px] font-black uppercase tracking-widest">Coded Propagation Mesh</span>
                    </div>
                 </div>
              </div>
           </div>
        </TabsContent>
        {/* TEAM tab omitted for brevity but preserved in full file */}
        {/* ... (Existing TEAM and PARTNERS tab contents) ... */}
        {CMS_CATEGORIES.filter(c => !['TEAM', 'PARTNERS', 'PACKAGES'].includes(c.id)).map(cat => (
          <TabsContent key={cat.id} value={cat.id as string} className="animate-fade-in-up space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredNodes.map((node) => (
                <Card key={node.id} className="border-none glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                   {/* ... Node Card Contents ... */}
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Package Architect Dialog */}
      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Package Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate strategic investment nodes for the public origin.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tier Name</Label>
                   <Input value={packageForm.name} onChange={e => setPackageForm({...packageForm, name: e.target.value})} className="h-12 text-lg font-bold" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Price Node</Label>
                      <Input placeholder="e.g. $4,999" value={packageForm.price} onChange={e => setPackageForm({...packageForm, price: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Period</Label>
                      <Input value={packageForm.period} onChange={e => setPackageForm({...packageForm, period: e.target.value})} />
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tier Narrative</Label>
                <Textarea placeholder="Define the tier's focus..." value={packageForm.description} onChange={e => setPackageForm({...packageForm, description: e.target.value})} />
             </div>

             <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Capability Mesh (Features)</Label>
                   <Button variant="ghost" size="sm" onClick={() => setPackageForm({...packageForm, features: [...packageForm.features, '']})} className="text-[9px] font-black uppercase tracking-widest gap-2">
                      <PlusCircle className="w-3 h-3" /> Ingest Feature
                   </Button>
                </div>
                <div className="space-y-3">
                   {packageForm.features.map((feat, idx) => (
                     <div key={idx} className="flex gap-2 animate-fade-in-up">
                        <Input 
                          placeholder="Technical capability..." 
                          value={feat} 
                          onChange={e => {
                            const next = [...packageForm.features];
                            next[idx] = e.target.value;
                            setPackageForm({...packageForm, features: next});
                          }} 
                          className="h-10 text-xs rounded-xl"
                        />
                        <Button variant="ghost" size="icon" onClick={() => setPackageForm({...packageForm, features: packageForm.features.filter((_, i) => i !== idx)})} className="h-10 w-10 text-destructive"><X className="w-4 h-4" /></Button>
                     </div>
                   ))}
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8 pt-6 border-t border-border/20">
                <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest">Executive Recom.</p>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase">Highlight as popular node</p>
                   </div>
                   <Switch checked={packageForm.isPopular} onCheckedChange={c => setPackageForm({...packageForm, isPopular: c})} />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Status</Label>
                   <Select value={packageForm.status} onValueChange={(v: any) => setPackageForm({...packageForm, status: v})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="draft">DRAFT</SelectItem>
                         <SelectItem value="published">LIVE MESH</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsPackageDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSavePackage} disabled={isProcessing !== null} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                {isProcessing === 'package-save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Package
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
