'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Save, 
  Loader2, 
  Target, 
  ShieldCheck, 
  Zap, 
  Type, 
  Palette, 
  ImageIcon, 
  Upload, 
  Globe, 
  Plus, 
  History, 
  Users, 
  ChevronRight,
  Eye,
  RefreshCcw,
  Monitor,
  Layout,
  Briefcase,
  ExternalLink,
  ArrowLeft,
  Settings2,
  MonitorCheck,
  CheckCircle2,
  X,
  FileText,
  Layers,
  Code,
  Heart,
  TrendingUp,
  Trophy,
  Scale,
  Linkedin,
  Github,
  Facebook,
  Instagram,
  Phone,
  Twitter,
  Edit3
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode } from '@/app/actions/cms-management';
import { updateHRParameters } from '@/app/actions/hr-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { where, limit, orderBy } from 'firebase/firestore';
import { PortfolioClient } from '@/app/portfolio/portfolio-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { optimizeImageToWebP } from '@/lib/image-optimization';

const ICON_OPTIONS = [
  { id: 'Users', icon: Users },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Heart', icon: Heart },
  { id: 'TrendingUp', icon: TrendingUp },
  { id: 'Trophy', icon: Trophy },
  { id: 'Target', icon: Target },
  { id: 'Zap', icon: Zap },
  { id: 'Scale', icon: Scale },
  { id: 'Briefcase', icon: Briefcase }
];

const ICON_MAP: Record<string, any> = Object.fromEntries(ICON_OPTIONS.map(i => [i.id, i.icon]));

const SOCIAL_ICONS: Record<string, any> = {
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: Phone,
  twitter: Twitter
};

/**
 * APN Portfolio Architect - STABILIZED v1.7
 * 
 * High-fidelity command node for the corporate team discovery mesh.
 * Orchestrates page narrative, culture atmosphere, and personnel profiles.
 * FIXED: Background image field path calibration.
 */
export default function PortfolioArchitect() {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isProcessingProject, setIsProcessingProject] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  const bgInputRef = useRef<HTMLInputElement>(null);
  const projectImgInputRef = useRef<HTMLInputElement>(null);
  
  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // Registry Sync: Page Configuration
  const { data: configNodes, loading: loadingConfig } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'PORTFOLIO_PAGE'), where('status', '==', 'published'), limit(1)]
  );

  // Registry Sync: Portfolio Items
  const { data: portfolioItems, loading: loadingItems } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'PORTFOLIO'), where('isDeleted', '==', false), orderBy('displayOrder', 'asc')]
  );

  const { data: dbProjects } = useQueryMesh<any>(
    'projects',
    [where('isDeleted', '==', false)]
  );

  const { data: techStack } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'TECHNOLOGY'), where('status', '==', 'published'), orderBy('displayOrder', 'asc')]
  );

  const pageNode = configNodes[0];

  const [form, setForm] = useState<any>({
    id: '',
    portfolioHero: { 
      badge: 'OUR PORTFOLIO', 
      title: 'Finished Projects.<br/><span class="text-apn-cyan">Real Impact.</span>', 
      subtitle: 'A gallery of successful projects and digital solutions built for our partners.' 
    },
    backgroundConfig: {
      type: 'gradient',
      imageUrl: '',
      showDots: true,
      overlayOpacity: 0.4
    },
    colorConfig: {
      accentColor: '',
      headingColor: '',
      cardBackground: ''
    }
  });

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    image: '',
    status: 'published' as any,
    displayOrder: 0,
    metadata: {
      projectType: '',
      projectFocus: '',
      portfolioCategory: 'WEBSITE',
      visitUrl: '',
      shortIntro: '',
      overview: '',
      challenge: '',
      solution: '',
      tools: [] as string[]
    }
  });

  useEffect(() => {
    if (pageNode) {
      setForm((prev: any) => ({
        ...prev,
        id: pageNode.id,
        ...pageNode.metadata
      }));
    }
  }, [pageNode]);

  const handleSavePageConfig = async () => {
    if (!user || !canManage) return;
    setIsSaving(true);
    try {
      const metadata = {
        portfolioHero: form.portfolioHero,
        backgroundConfig: form.backgroundConfig,
        colorConfig: form.colorConfig
      };

      const result = await stabilizeManagedNode({
        id: form.id || pageNode?.id,
        title: 'Portfolio Page Configuration',
        category: 'PORTFOLIO_PAGE',
        status: 'published',
        metadata
      });
      if (result.success) {
        toast({ title: "Registry Stabilized", description: "Portfolio architecture updated." });
        if (!form.id) setForm((prev: any) => ({ ...prev, id: result.id }));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldPath: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadProgress(prev => ({ ...prev, [fieldPath]: 1 }));
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        if (fieldPath === 'backgroundConfig.imageUrl') {
          setForm((prev: any) => ({ ...prev, backgroundConfig: { ...prev.backgroundConfig, imageUrl: result.url, type: 'image' } }));
        } else if (fieldPath === 'project.image') {
          setProjectForm(prev => ({ ...prev, image: result.url }));
        }
        toast({ title: "Binary Node Synchronized" });
      }
    } finally {
      setUploadProgress(prev => ({ ...prev, [fieldPath]: 0 }));
      if (e.target) e.target.value = '';
    }
  };

  const handleOpenProjectDialog = (item: any = null) => {
    if (item) {
      setSelectedProject(item);
      setProjectForm({
        title: item.title || '',
        description: item.description || '',
        image: item.image || '',
        status: item.status || 'published',
        displayOrder: item.displayOrder || 0,
        metadata: {
          projectType: item.metadata?.projectType || '',
          projectFocus: item.metadata?.projectFocus || '',
          portfolioCategory: item.metadata?.portfolioCategory || 'WEBSITE',
          visitUrl: item.metadata?.visitUrl || '',
          shortIntro: item.metadata?.shortIntro || '',
          overview: item.metadata?.overview || '',
          challenge: item.metadata?.challenge || '',
          solution: item.metadata?.solution || '',
          tools: item.metadata?.tools || []
        }
      });
    } else {
      setSelectedProject(null);
      setProjectForm({
        title: '', description: '', image: '', status: 'published', displayOrder: 0,
        metadata: {
          projectType: '', projectFocus: '', portfolioCategory: 'WEBSITE', visitUrl: '',
          shortIntro: '', overview: '', challenge: '', solution: '', tools: []
        }
      });
    }
    setIsProjectDialogOpen(true);
  };

  const handleSaveProjectNode = async () => {
    if (!user || !projectForm.title) return;
    setIsProcessingProject(true);
    try {
      const slug = projectForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const result = await stabilizeManagedNode({
        id: selectedProject?.id,
        title: projectForm.title,
        slug: selectedProject?.slug || slug,
        category: 'PORTFOLIO',
        status: projectForm.status,
        displayOrder: projectForm.displayOrder,
        image: projectForm.image,
        description: projectForm.description,
        metadata: { ...projectForm.metadata }
      });
      
      if (result.success) {
        toast({ title: "Node Synchronized", description: "Portfolio item updated in the registry." });
        setIsProjectDialogOpen(false);
      }
    } finally {
      setIsProcessingProject(false);
    }
  };

  const toggleTool = (techId: string) => {
    const current = projectForm.metadata.tools || [];
    const updated = current.includes(techId) ? current.filter(id => id !== techId) : [...current, techId];
    setProjectForm({ ...projectForm, metadata: { ...projectForm.metadata, tools: updated } });
  };

  const AssetBox = ({ label, field, desc, icon: Icon, inputRef }: { label: string; field: string; desc: string; icon: any; inputRef: React.RefObject<HTMLInputElement | null> }) => {
    const keys = field.split('.');
    let val = form;
    for (const key of keys) {
      val = val?.[key];
    }
    const displayUrl = normalizeStorageUrl(val);
    const progress = uploadProgress[field] || 0;

    return (
      <div className="flex flex-col items-center gap-6 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 group hover:border-primary/20 transition-all">
        <div className="relative group/photo shrink-0">
          <div className="w-48 h-32 rounded-[2rem] bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
            {displayUrl ? (
              <img src={displayUrl} alt={label} className="w-full h-full object-cover" />
            ) : (
              <Icon className="w-10 h-10 text-muted-foreground/20" />
            )}
            {progress > 0 && (
              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20 rounded-[2rem]">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-[8px] font-black">{Math.round(progress)}%</span>
              </div>
            )}
          </div>
          <button 
            type="button"
            onClick={() => inputRef.current?.click()} 
            className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input ref={inputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, field)} />
        </div>
        <div className="flex-1 space-y-1 text-center">
          <p className="text-sm font-black uppercase tracking-tight">{label}</p>
          <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">{desc}</p>
        </div>
      </div>
    );
  };

  if (loadingConfig && !pageNode) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Syncing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Portfolio Architect
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate the corporate showcase mesh and technical reputation nodes.
          </p>
        </div>
        <Button onClick={handleSavePageConfig} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Stabilize Hub
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="hero" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Monitor className="w-4 h-4" /> Hero</TabsTrigger>
                 <TabsTrigger value="registry" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Layers className="w-4 h-4" /> Registry</TabsTrigger>
                 <TabsTrigger value="atmosphere" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Palette className="w-4 h-4" /> Atmosphere</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="hero" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Type className="w-5 h-5" /> Narrative Node</h3>
                       <div className="space-y-6">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Eyebrow Badge</Label>
                             <Input value={form.portfolioHero.badge} onChange={e => setForm({...form, portfolioHero: {...form.portfolioHero, badge: e.target.value}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Main Heading (HTML Supported)</Label>
                             <Textarea value={form.portfolioHero.title} onChange={e => setForm({...form, portfolioHero: {...form.portfolioHero, title: e.target.value}})} className="text-xl font-black" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Subtitle</Label>
                             <Textarea value={form.portfolioHero.subtitle} onChange={e => setForm({...form, portfolioHero: {...form.portfolioHero, subtitle: e.target.value}})} />
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="registry" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Briefcase className="w-5 h-5" /> Showcase Registry</h3>
                          <Button onClick={() => handleOpenProjectDialog()} className="h-10 px-6 rounded-xl font-black uppercase text-[10px] gap-2">
                             <Plus className="w-4 h-4" /> Initialize Project
                          </Button>
                       </div>
                       
                       <div className="space-y-3">
                          {loadingItems ? (
                             <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                          ) : portfolioItems.length === 0 ? (
                             <div className="p-12 text-center opacity-40 uppercase font-black text-xs">Registry Empty</div>
                          ) : (
                             portfolioItems.map((item: any) => (
                               <div key={item.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                                  <div className="flex items-center gap-4">
                                     <div className="w-12 h-12 rounded-xl bg-background border border-border/50 overflow-hidden shrink-0">
                                        {item.image && <img src={normalizeStorageUrl(item.image)} className="w-full h-full object-cover" alt={item.title} />}
                                     </div>
                                     <div>
                                        <p className="font-bold text-sm leading-tight">{item.title}</p>
                                        <div className="flex items-center gap-3 mt-1">
                                           <Badge variant="outline" className="text-[7px] font-black uppercase">{item.metadata?.portfolioCategory}</Badge>
                                           <StatusIndicator status={item.status} label={item.status} className="h-3.5" />
                                        </div>
                                     </div>
                                  </div>
                                  <Button variant="ghost" size="icon" onClick={() => handleOpenProjectDialog(item)} className="rounded-xl h-10 w-10 hover:bg-primary/10 hover:text-primary">
                                     <Edit3 className="w-4 h-4" />
                                  </Button>
                               </div>
                             ))
                          )}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="atmosphere" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-12">
                       <div className="space-y-8">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Palette className="w-5 h-5" /> Visual Mesh</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase opacity-60">Background Type</Label>
                                <Select value={form.backgroundConfig.type} onValueChange={v => setForm({...form, backgroundConfig: {...form.backgroundConfig, type: v}})}>
                                   <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                   <SelectContent className="rounded-xl">
                                      <SelectItem value="gradient">Neural Gradient</SelectItem>
                                      <SelectItem value="image">Registry Image</SelectItem>
                                   </SelectContent>
                                </Select>
                             </div>
                             
                             <div className="space-y-4 col-span-full">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Background Visual Node</Label>
                                <AssetBox 
                                  label="Background Image Node" 
                                  field="backgroundConfig.imageUrl" 
                                  desc="High-fidelity visual for the portfolio background mesh. Max 20MB." 
                                  icon={ImageIcon} 
                                  inputRef={bgInputRef} 
                                />
                             </div>
                          </div>
                       </div>

                       <div className="pt-10 border-t border-border/20 space-y-8">
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Regional Section Overrides</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase opacity-40 ml-1">Accent Mesh</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.colorConfig?.accentColor || '#0dafbe'} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, accentColor: e.target.value}})} className="w-10 p-1 h-10 rounded-lg" />
                                   <Input value={form.colorConfig?.accentColor || ''} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, accentColor: e.target.value}})} className="font-mono text-[10px] h-10" placeholder="Default" />
                                </div>
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase opacity-40 ml-1">Heading Mesh</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.colorConfig?.headingColor || '#ffffff'} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, headingColor: e.target.value}})} className="w-10 p-1 h-10 rounded-lg" />
                                   <Input value={form.colorConfig?.headingColor || ''} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, headingColor: e.target.value}})} className="font-mono text-[10px] h-10" placeholder="Default" />
                                </div>
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[9px] font-black uppercase opacity-40 ml-1">Card Mesh Base</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.colorConfig?.cardBackground || '#082A52'} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, cardBackground: e.target.value}})} className="w-10 p-1 h-10 rounded-lg" />
                                   <Input value={form.colorConfig?.cardBackground || ''} onChange={e => setForm({...form, colorConfig: {...form.colorConfig, cardBackground: e.target.value}})} className="font-mono text-[10px] h-10" placeholder="Default" />
                                </div>
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>
              </div>
           </Tabs>
        </div>

        {/* Live Preview Mesh */}
        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Eye className="w-4 h-4" /> Live Projection
                 </h3>
                 <StatusIndicator status="success" label="Active Sync" showDot />
              </div>

              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-3xl">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.45] origin-top h-[1200px] -mb-[650px] pointer-events-none select-none">
                    <PortfolioClient 
                      initialConfig={form}
                      initialNodes={portfolioItems}
                      initialProjects={dbProjects}
                    />
                 </div>
              </div>

              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Calibration Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">
                   The preview projections mirror the final stabilized output as seen in the public registry. All edits are temporarily staged until finalization.
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Project Item Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Briefcase className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">{selectedProject ? 'Edit Project Node' : 'Initialize Mission'}</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define parameters for the technical showcase node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Identifier (Title)</Label>
                      <Input value={projectForm.title} onChange={e => setProjectForm({...projectForm, title: e.target.value})} className="h-12 rounded-xl font-bold" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Narrative (Summary)</Label>
                      <Textarea value={projectForm.description} onChange={e => setProjectForm({...projectForm, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Category</Label>
                         <Select value={projectForm.metadata.portfolioCategory} onValueChange={v => setProjectForm({...projectForm, metadata: {...projectForm.metadata, portfolioCategory: v}})}>
                            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-xl">
                               {['WEBSITE', 'ECOMMERCE', 'ERP', 'CRM', 'MOBILE', 'AI', 'CUSTOM'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                         </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Order</Label>
                         <Input type="number" value={projectForm.displayOrder} onChange={e => setProjectForm({...projectForm, displayOrder: parseInt(e.target.value) || 0})} />
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Primary Discovery Visual</Label>
                      <div className="flex flex-col items-center gap-6 p-8 bg-secondary/5 rounded-[3rem] border border-border/50 group hover:border-primary/20 transition-all">
                         <div className="relative group/photo shrink-0">
                            <div className="w-48 h-32 rounded-[1.5rem] border-4 border-background shadow-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                               {projectForm.image ? <img src={normalizeStorageUrl(projectForm.image)} className="w-full h-full object-cover" alt={projectForm.title} /> : <ImageIcon className="w-10 h-10 text-white/10" />}
                               {uploadProgress['project.image'] > 0 && (
                                 <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                   <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                   <span className="text-[8px] font-black">{Math.round(uploadProgress['project.image'])}%</span>
                                 </div>
                               )}
                            </div>
                            <button onClick={() => projectImgInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"><Upload className="w-4 h-4" /></button>
                            <input ref={projectImgInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'project.image')} />
                         </div>
                         <p className="text-[9px] font-medium text-muted-foreground uppercase text-center leading-relaxed tracking-wider">Landscape node visual. Optimized to WebP. Max 20MB.</p>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Parameters</Label>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase opacity-60 ml-1">Type</Label>
                            <Input placeholder="e.g. Web Application" value={projectForm.metadata.projectType} onChange={e => setProjectForm({...projectForm, metadata: {...projectForm.metadata, projectType: e.target.value}})} className="h-10 text-xs" />
                         </div>
                         <div className="space-y-2">
                            <Label className="text-[8px] font-black uppercase opacity-60 ml-1">Focus</Label>
                            <Input placeholder="e.g. UX/UI & Integration" value={projectForm.metadata.projectFocus} onChange={e => setProjectForm({...projectForm, metadata: {...projectForm.metadata, projectFocus: e.target.value}})} className="h-10 text-xs" />
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-6 pt-10 border-t border-border/10">
                <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2"><Code className="w-4 h-4" /> Applied Technology Registry</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                  {techStack.map(tech => {
                    const isSelected = projectForm.metadata.tools?.includes(tech.id);
                    return (
                      <div 
                        key={tech.id} 
                        onClick={() => toggleTool(tech.id)}
                        className={cn(
                          "p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3",
                          isSelected ? "bg-primary/5 border-primary" : "bg-background/50 border-transparent hover:border-border/30"
                        )}
                      >
                        <Checkbox checked={isSelected || false} />
                        <span className="text-[9px] font-black uppercase tracking-widest truncate">{tech.title}</span>
                      </div>
                    );
                  })}
                </div>
             </div>

             <div className="space-y-2 pt-6 border-t border-border/10">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Handshake URL</Label>
                <Input placeholder="https://www.example.com" value={projectForm.metadata.visitUrl} onChange={e => setProjectForm({...projectForm, metadata: {...projectForm.metadata, visitUrl: e.target.value}})} className="h-12 rounded-xl font-mono text-xs" />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsProjectDialogOpen(false)} disabled={isProcessingProject} className="rounded-xl h-12">Abort</Button>
             <Button onClick={handleSaveProjectNode} disabled={isProcessingProject || !projectForm.title} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessingProject ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Profile
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
