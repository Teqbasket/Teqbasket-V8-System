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
  ArrowUpRight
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
import { doc, setDoc, serverTimestamp, updateDoc, where } from 'firebase/firestore';

const CMS_CATEGORIES: { id: ManagedCategory | 'TEAM' | 'PARTNERS'; label: string; icon: any; desc: string }[] = [
  { id: 'SYSTEM', label: 'Systems', icon: Cpu, desc: 'ERP, CRM, POS, LMS nodes.' },
  { id: 'TECHNOLOGY', label: 'Tech Stack', icon: Binary, desc: 'Technical tools, languages, and frameworks.' },
  { id: 'SERVICE', label: 'Services', icon: Zap, desc: 'Technical modules.' },
  { id: 'SOLUTION', label: 'Solutions', icon: Lightbulb, desc: 'Enterprise strategies.' },
  { id: 'INDUSTRY', label: 'Industries', icon: Briefcase, desc: 'Market sector architectures.' },
  { id: 'PARTNERS', label: 'Partner Mesh', icon: BadgeCheck, desc: 'Client logos and reputation nodes.' },
  { id: 'REQUIREMENT', label: 'Onboarding', icon: ClipboardList, desc: 'What we need to get started nodes.' },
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
  const [activeTab, setActiveTab] = useState<ManagedCategory | 'HERO' | 'TEAM' | 'PARTNERS'>('SYSTEM');
  const { toast } = useToast();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  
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

  // Hero Configuration State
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

  const filteredNodes = useMemo(() => {
    return allNodes.filter(n => 
      n.category === activeTab && 
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.slug.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [allNodes, activeTab, searchQuery]);

  const partnerNodes = useMemo(() => {
    // Combine Manual Portfolio Nodes and Projects with Showcase Metadata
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
        category: (activeTab === 'HERO' || activeTab === 'TEAM' || activeTab === 'PARTNERS') ? 'SYSTEM' : activeTab as ManagedCategory, 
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

  const handleOpenTeamDialog = (staff: any) => {
    setSelectedStaff(staff);
    setTeamForm({
      name: staff.name || '',
      designation: staff.designation || '',
      bio: staff.bio || '',
      photoURL: staff.photoURL || '',
      category: staff.category || 'core-team',
      isPublic: staff.isPublic || false,
      displayOrder: staff.displayOrder || 0,
      socialLinks: {
        linkedin: staff.socialLinks?.linkedin || '',
        twitter: staff.socialLinks?.twitter || '',
        github: staff.socialLinks?.github || ''
      }
    });
    setIsTeamDialogOpen(true);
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

  const handleSaveTeam = async () => {
    if (!selectedStaff) return;
    setIsProcessing('team-save');
    try {
      await updateDoc(doc(db, 'staff_members', selectedStaff.id), {
        ...teamForm,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Identity Mesh Synchronized", description: `${teamForm.name}'s profile updated.` });
      setIsTeamDialogOpen(false);
    } finally { setIsProcessing(null); }
  };

  const handlePublish = async (id: string, isPublic: boolean) => {
    setIsProcessing(id);
    const result = await publishManagedNode(id, isPublic);
    if (result.success) toast({ title: isPublic ? "Live Propagation" : "Node Retracted" });
    setIsProcessing(null);
  };

  const handleSaveHero = async () => {
    setIsProcessing('hero');
    try {
      await setDoc(doc(db, 'managed_content', 'hero-configuration'), {
        ...heroForm,
        category: 'SYSTEM',
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Hero Mesh Stabilized", description: "Public origin updated successfully." });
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
        {activeTab !== 'HERO' && activeTab !== 'TEAM' && activeTab !== 'PARTNERS' && (
          <Button onClick={() => handleOpenDialog()} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Initialize Node</Button>
        )}
        {activeTab === 'PARTNERS' && (
          <Button onClick={() => handleOpenDialog({ category: 'PORTFOLIO' } as any)} className="h-14 px-8 rounded-2xl gap-3 shadow-2xl"><Plus className="w-5 h-5" /> Add Partner Logo</Button>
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

                 <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex gap-4">
                    <Info className="w-6 h-6 text-primary shrink-0" />
                    <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                       Preview utilizing container-bound scaling. Public origin will resolve with full-viewport responsive width. Animations are CSS/SVG optimized for zero-latency runtime.
                    </p>
                 </div>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="TEAM" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {staffLoading ? (
                <div className="col-span-full flex justify-center py-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
              ) : filteredStaff.map((staff) => (
                <Card key={staff.id} className="border-none glass-card group overflow-hidden hover:scale-[1.02] transition-all duration-500">
                   <div className="h-48 bg-secondary/10 relative">
                      <Image 
                        src={staff.photoURL || `https://picsum.photos/seed/${staff.id}/800/1000`} 
                        fill 
                        className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                        alt="" 
                      />
                      <div className="absolute top-4 right-4 z-10 flex gap-2">
                        {staff.isPublic ? <Badge variant="success" className="text-[7px]">PUBLIC</Badge> : <Badge variant="secondary" className="text-[7px]">INTERNAL</Badge>}
                      </div>
                   </div>
                   <CardContent className="p-8 space-y-4">
                      <div className="space-y-1">
                         <h3 className="text-2xl font-black tracking-tight">{staff.name}</h3>
                         <p className="text-[9px] font-black uppercase tracking-widest text-primary">{staff.designation}</p>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground line-clamp-2 leading-relaxed">{staff.bio}</p>
                      
                      <div className="flex items-center justify-between pt-6 border-t border-border/10">
                         <Badge variant="outline" className="text-[8px] uppercase tracking-widest">{staff.category}</Badge>
                         <Button variant="ghost" size="icon" onClick={() => handleOpenTeamDialog(staff)} className="rounded-xl h-10 w-10 text-primary">
                            <Edit3 className="w-4 h-4" />
                         </Button>
                      </div>
                   </CardContent>
                </Card>
              ))}
           </div>
        </TabsContent>

        <TabsContent value="PARTNERS" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Manual Portfolio Nodes */}
              {partnerNodes.manual.map((node) => (
                <Card key={node.id} className="border-none glass-card group overflow-hidden hover:scale-[1.02] transition-all duration-500">
                   <div className="h-32 bg-secondary/10 relative flex items-center justify-center p-8">
                      {node.image ? (
                        <Image src={node.image} width={120} height={60} className="object-contain grayscale group-hover:grayscale-0 transition-all" alt="" />
                      ) : <ImageIcon className="w-10 h-10 text-muted-foreground/20" />}
                      <div className="absolute top-4 right-4 z-10">
                        <StatusIndicator status={node.status === 'published' ? 'success' : 'pending'} label={node.status} />
                      </div>
                   </div>
                   <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                         <div>
                            <h3 className="text-lg font-black tracking-tight truncate">{node.title}</h3>
                            <p className="text-[8px] font-bold text-primary uppercase tracking-[0.2em]">Portfolio Node</p>
                         </div>
                         <Badge variant="outline" className="text-[8px]">{node.displayOrder}</Badge>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border/10">
                         <div className="flex gap-2">
                           <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(node)} className="rounded-xl text-primary h-8 w-8"><Edit3 className="w-4 h-4" /></Button>
                         </div>
                         <Button variant="ghost" size="icon" onClick={() => handlePublish(node.id, node.status !== 'published')} className="rounded-xl h-8 w-8">
                           {node.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                         </Button>
                      </div>
                   </CardContent>
                </Card>
              ))}

              {/* Project Showcase Nodes (Read-only reference here, managed in projects) */}
              {partnerNodes.projectShowcase.map((p) => (
                <Card key={p.id} className="border-none glass-card group overflow-hidden opacity-80 hover:opacity-100 transition-all">
                   <div className="h-32 bg-primary/5 relative flex items-center justify-center p-8 border-b border-primary/10">
                      <Image src={p.showcaseMetadata.clientLogo} width={120} height={60} className="object-contain" alt="" />
                      <div className="absolute top-4 right-4 z-10">
                         {p.showcaseMetadata.isEnabled ? <Badge variant="success" className="text-[7px]">LIVE</Badge> : <Badge variant="secondary" className="text-[7px]">HIDDEN</Badge>}
                      </div>
                   </div>
                   <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                         <div>
                            <h3 className="text-lg font-black tracking-tight truncate">{p.showcaseMetadata.publicDisplayName || p.clientName}</h3>
                            <p className="text-[8px] font-bold text-accent uppercase tracking-[0.2em]">Production Link</p>
                         </div>
                         <Badge variant="outline" className="text-[8px]">{p.showcaseMetadata.displayOrder}</Badge>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border/10">
                         <Link href={`/dashboard/projects/${p.id}`}>
                            <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest gap-2 hover:text-primary p-0 h-auto">
                               Configure Project <ArrowUpRight className="w-3 h-3" />
                            </Button>
                         </Link>
                      </div>
                   </CardContent>
                </Card>
              ))}
           </div>
        </TabsContent>

        {CMS_CATEGORIES.filter(c => !['TEAM', 'PARTNERS'].includes(c.id)).map(cat => (
          <TabsContent key={cat.id} value={cat.id as string} className="animate-fade-in-up space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredNodes.map((node) => (
                <Card key={node.id} className="border-none glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                  <div className="h-40 bg-secondary/20 relative">
                    {node.image ? (
                      <Image src={node.image} fill className="object-cover grayscale group-hover:grayscale-0 transition-all" alt="" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-10">
                         <Database className="w-20 h-20" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
                      {node.toolCategory && <Badge variant="secondary" className="text-[7px] font-black uppercase tracking-widest">{node.toolCategory}</Badge>}
                    </div>
                    <div className="absolute top-4 right-4 z-10 flex gap-2">
                      {!node.isPublic && <Badge variant="destructive" className="text-[7px]">PRIVATE</Badge>}
                      <StatusIndicator status={node.status === 'published' ? 'success' : 'pending'} label={node.status} />
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <h3 className="text-2xl font-black tracking-tight truncate group-hover:text-primary transition-colors">{node.title}</h3>
                        <p className="text-[10px] font-bold font-mono text-muted-foreground uppercase tracking-widest">Token: {node.displayId}</p>
                      </div>
                    </div>
                    
                    {node.websiteUrl && (
                      <a href={node.websiteUrl} target="_blank" className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary hover:underline mb-4">
                        Official URL <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    <div className="flex items-center justify-between pt-6 mt-6 border-t border-border/10">
                      <div className="flex gap-2">
                         <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(node)} className="rounded-xl text-primary"><Edit3 className="w-4 h-4" /></Button>
                         <Link href={`/dashboard/cms/editor/${node.id}`}>
                            <Button variant="ghost" size="icon" className="rounded-xl text-primary hover:bg-primary/10">
                               <Code className="w-4 h-4" />
                            </Button>
                         </Link>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handlePublish(node.id, node.status !== 'published')} disabled={isProcessing === node.id} className="rounded-xl">
                        {isProcessing === node.id ? <Loader2 className="w-4 h-4 animate-spin" /> : node.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredNodes.length === 0 && !loading && activeTab !== 'HERO' && activeTab !== 'TEAM' && activeTab !== 'PARTNERS' && (
                <div className="col-span-full">
                  <EmptyState icon={Database} title="Registry Quiescent" description={`No nodes initialized in the ${activeTab} category.`} actionLabel="Initialize First Node" onAction={() => handleOpenDialog()} />
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Node Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader><DialogTitle className="text-3xl font-black tracking-tight">Node Architect</DialogTitle></DialogHeader>
          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Entity Title</Label>
                   <Input value={form.title} onChange={e => setForm({...form, title: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-')})} />
                   
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Slug</Label>
                   <Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="font-mono text-xs" />
                </div>
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Category</Label>
                   <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent className="rounded-2xl">{CMS_CATEGORIES.filter(c => !['TEAM', 'PARTNERS'].includes(c.id)).map(c => <SelectItem key={c.id} value={c.id as string}>{c.label}</SelectItem>)}<SelectItem value="PORTFOLIO">Partner Logo (Portfolio)</SelectItem></SelectContent></Select>
                   
                   {form.category === 'TECHNOLOGY' && (
                     <div className="space-y-2 animate-fade-in-up">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1">Technical Domain</Label>
                        <Select value={form.toolCategory} onValueChange={(v: ToolCategory) => setForm({...form, toolCategory: v})}>
                           <SelectTrigger className="rounded-xl border-accent/20 h-11"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {TOOL_CATEGORIES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                   )}

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Status</Label>
                        <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent className="rounded-xl"><SelectItem value="draft">DRAFT</SelectItem><SelectItem value="published">LIVE</SelectItem></SelectContent></Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Order</Label>
                         <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} />
                      </div>
                   </div>
                </div>
             </div>

             {/* Specialized Metadata for specific categories */}
             {(form.category === 'INDUSTRY' || form.category === 'REQUIREMENT') && (
                <div className="space-y-4 p-6 bg-primary/5 rounded-[2rem] border border-primary/10 animate-fade-in-up">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     {form.category === 'INDUSTRY' ? <Briefcase className="w-4 h-4" /> : <ListTodo className="w-4 h-4" />} 
                     {form.category === 'INDUSTRY' ? 'Industry Vertical Intelligence' : 'Requirement Narrative'}
                   </h4>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                        {form.category === 'INDUSTRY' ? 'Popup Capabilities (Comma Separated)' : 'Explanation Popup Narrative'}
                      </Label>
                      {form.category === 'INDUSTRY' ? (
                        <Input 
                          placeholder="e.g. ERP Integration, AI Forecasting, Real-time Telemetry" 
                          value={form.metadata?.capabilities?.join(', ') || ''} 
                          onChange={e => setForm({
                            ...form, 
                            metadata: { ...form.metadata, capabilities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }
                          })} 
                        />
                      ) : (
                        <Textarea 
                          placeholder="Describe why this requirement is critical..." 
                          value={form.metadata?.explanation || ''} 
                          onChange={e => setForm({
                            ...form, 
                            metadata: { ...form.metadata, explanation: e.target.value }
                          })} 
                        />
                      )}
                      <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mt-1">These nodes will propagate to the interactive hover popups on the public origin.</p>
                   </div>
                </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Brand Node (Icon/Logo/Image URL)</Label>
                   <div className="relative">
                      <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                      <Input placeholder="https://..." value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="pl-12" />
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Website URL</Label>
                   <div className="relative">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                      <Input placeholder="https://..." value={form.websiteUrl} onChange={e => setForm({...form, websiteUrl: e.target.value})} className="pl-12" />
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Narrative (Summary)</Label>
                <Textarea placeholder="Define technical objectives..." className="min-h-[100px] rounded-2xl" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
             </div>

             <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest">Global Visibility</p>
                   <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable public propagation for this node</p>
                </div>
                <Switch checked={form.isPublic} onCheckedChange={c => setForm({...form, isPublic: c})} />
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><SearchCode className="w-4 h-4" /> SEO Intelligence</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <Input placeholder="SEO Title Override" value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} />
                   <Input placeholder="Keywords (comma separated)" value={form.seo.keywords} onChange={e => setForm({...form, seo: {...form.seo, keywords: e.target.value}})} />
                </div>
             </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.title} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase tracking-widest text-xs">{isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />} Stabilize Node</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Team Member Dialog */}
      <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">Identity Node Configuration</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate the public-facing attributes for this collective member.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Legal Name</Label>
                      <Input value={teamForm.name} onChange={e => setTeamForm({...teamForm, name: e.target.value})} className="h-12 font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Designation</Label>
                      <Input value={teamForm.designation} onChange={e => setTeamForm({...teamForm, designation: e.target.value})} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Collective Category</Label>
                         <Select value={teamForm.category} onValueChange={v => setTeamForm({...teamForm, category: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               <SelectItem value="leadership">Leadership (Founders)</SelectItem>
                               <SelectItem value="core-team">Core Engineering Team</SelectItem>
                               <SelectItem value="advisory">Strategic Advisory</SelectItem>
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Order</Label>
                         <Input type="number" value={teamForm.displayOrder} onChange={e => setTeamForm({...teamForm, displayOrder: parseInt(e.target.value) || 0})} />
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Photo Node (URL)</Label>
                      <Input placeholder="https://..." value={teamForm.photoURL} onChange={e => setTeamForm({...teamForm, photoURL: e.target.value})} />
                   </div>
                   <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                      <div className="space-y-1">
                         <p className="text-[10px] font-black uppercase tracking-widest">Public Visibility</p>
                         <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable profile in the public collective mesh</p>
                      </div>
                      <Switch checked={teamForm.isPublic} onCheckedChange={c => setTeamForm({...teamForm, isPublic: c})} />
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Professional Narrative (Bio)</Label>
                <Textarea placeholder="Short, high-impact mission bio..." className="min-h-[120px] rounded-3xl p-6" value={teamForm.bio} onChange={e => setTeamForm({...teamForm, bio: e.target.value})} />
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Globe className="w-4 h-4" /> Social Mesh Integration</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><Linkedin className="w-3 h-3" /> LinkedIn</Label>
                      <Input placeholder="https://linkedin.com/in/..." value={teamForm.socialLinks.linkedin} onChange={e => setTeamForm({...teamForm, socialLinks: {...teamForm.socialLinks, linkedin: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><Twitter className="w-3 h-3" /> Twitter/X</Label>
                      <Input placeholder="https://twitter.com/..." value={teamForm.socialLinks.twitter} onChange={e => setTeamForm({...teamForm, socialLinks: {...teamForm.socialLinks, twitter: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><Github className="w-3 h-3" /> GitHub</Label>
                      <Input placeholder="https://github.com/..." value={teamForm.socialLinks.github} onChange={e => setTeamForm({...teamForm, socialLinks: {...teamForm.socialLinks, github: e.target.value}})} />
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsTeamDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveTeam} disabled={isProcessing === 'team-save'} className="px-12 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest">
                {isProcessing === 'team-save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Synchronize Identity
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
