'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Save, 
  Loader2, 
  Target, 
  Trophy, 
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
  Heart,
  BarChart3,
  MapPin,
  Briefcase,
  X,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { stabilizeManagedNode } from '@/app/actions/cms-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import AboutPage from '@/app/about/page';

const ICON_OPTIONS = [
  { id: 'Briefcase', icon: Briefcase },
  { id: 'Users', icon: Users },
  { id: 'Trophy', icon: Trophy },
  { id: 'ShieldCheck', icon: ShieldCheck },
  { id: 'Target', icon: Target },
  { id: 'Eye', icon: Eye },
  { id: 'Heart', icon: Heart },
  { id: 'Zap', icon: Zap },
  { id: 'Globe', icon: Globe },
  { id: 'BarChart3', icon: BarChart3 },
  { id: 'Info', icon: Info },
  { id: 'MapPin', icon: MapPin }
];

const ICON_MAP: Record<string, any> = Object.fromEntries(ICON_OPTIONS.map(i => [i.id, i.icon]));

/**
 * APN About Architect - STABILIZED v5.0
 * 
 * High-fidelity command node for the About page discovery mesh.
 * Hardened with real-time registry synchronization and persistent visual node resolution.
 */
export default function AboutArchitect() {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [activeTab, setActiveTab] = useState('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const loadedRef = useRef(false);

  // --- REGISTRY REFS ---
  const bgInputRef = useRef<HTMLInputElement>(null);
  const whoMainInputRef = useRef<HTMLInputElement>(null);
  const whoSecInputRef = useRef<HTMLInputElement>(null);
  const globalBgInputRef = useRef<HTMLInputElement>(null);
  
  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // Synchronize with the single ABOUT node
  const { data: nodes, loading: loadingRegistry } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'ABOUT'), 
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc'),
      limit(1)
    ]
  );

  const aboutNode = nodes[0];

  const [form, setForm] = useState<any>({
    id: '',
    aboutHero: { badge: 'ABOUT US', title: '', subtitle: '' },
    aboutStats: [],
    whoWeAre: {
      badge: '+ WHO WE ARE',
      title: '',
      description: '',
      imageMain: '',
      imageSecondary: '',
      pillars: []
    },
    journey: [],
    globalPresence: {
      title: '',
      description: '',
      bgImage: '',
      locations: []
    },
    backgroundConfig: {
      type: 'gradient',
      imageUrl: '',
      backgroundColor: '#051426',
      showDots: true,
      overlayOpacity: 0.4
    }
  });

  // CLINICAL INITIALIZATION: Synchronize with the latest registry node
  useEffect(() => {
    if (aboutNode && !loadedRef.current) {
      setForm((prev: any) => ({
        ...prev,
        ...aboutNode.metadata,
        id: aboutNode.id,
        aboutHero: { ...prev.aboutHero, ...(aboutNode.metadata?.aboutHero || {}) },
        whoWeAre: { ...prev.whoWeAre, ...(aboutNode.metadata?.whoWeAre || {}) },
        backgroundConfig: { ...prev.backgroundConfig, ...(aboutNode.metadata?.backgroundConfig || {}) },
        globalPresence: { ...prev.globalPresence, ...(aboutNode.metadata?.globalPresence || {}) }
      }));
      loadedRef.current = true;
    }
  }, [aboutNode]);

  const handleSave = async () => {
    if (!user || !canManage) return;
    
    const isUploading = Object.values(uploadProgress).some(p => p > 0);
    if (isUploading) {
      toast({ variant: "warning", title: "Wait for Uploads", description: "Binary assets are still being synchronized." });
      return;
    }

    setIsSaving(true);
    try {
      const { id: currentId, ...metadata } = form;
      if (metadata.id) delete metadata.id;

      const result = await stabilizeManagedNode({
        id: currentId,
        title: 'About Page Configuration',
        category: 'ABOUT',
        status: 'published',
        metadata
      });
      
      if (result.success) {
        toast({ title: "Registry Stabilized", description: "About page configuration updated." });
        if (!form.id) {
           setForm((prev: any) => ({ ...prev, id: result.id }));
        }
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Save Failed", description: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldPath: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Reset input for repeat selections
    e.target.value = '';
    setUploadProgress(prev => ({ ...prev, [fieldPath]: 1 }));
    const formData = new FormData();
    formData.append('file', file);

    try {
      // 1. Technical Propagation Mesh
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      
      if (result.success && result.url) {
        const keys = fieldPath.split('.');
        
        // 2. Update local state (Optimistic Projection)
        setForm((prev: any) => {
          const next = { ...prev };
          let current = next;
          for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            current[key] = { ...(current[key] || {}) };
            current = current[key];
          }
          current[keys[keys.length - 1]] = result.url;
          return next;
        });

        // 3. REAL-TIME REGISTRY SYNC: Authoritative atomic update
        // We prioritize the ID from the query result to ensure synchronization with the live database node.
        const targetId = form.id || aboutNode?.id;
        if (targetId && db) {
          const docRef = doc(db, 'managed_content', targetId);
          const updatePayload: any = {};
          updatePayload[`metadata.${fieldPath}`] = result.url;
          updatePayload.updatedAt = serverTimestamp();
          await updateDoc(docRef, updatePayload);
        }

        toast({ title: "Binary Node Stabilized", description: "Identity visual node synced successfully." });
      } else {
        toast({ variant: "destructive", title: "Upload Refused", description: result.error || "Handshake rejected." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Technical Anomaly", description: err.message });
    } finally {
      setUploadProgress(prev => ({ ...prev, [fieldPath]: 0 }));
    }
  };

  const addStat = () => {
    setForm((prev: any) => ({
      ...prev,
      aboutStats: [...(prev.aboutStats || []), { label: 'New Stat', value: '0', icon: 'Zap' }]
    }));
  };

  const addJourneyNode = () => {
    setForm((prev: any) => ({
      ...prev,
      journey: [...(prev.journey || []), { year: new Date().getFullYear().toString(), title: 'New Milestone' }]
    }));
  };

  const isUploading = Object.values(uploadProgress).some(p => p > 0);

  if (loadingRegistry && !loadedRef.current) {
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
            About Architect
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Calibrate the corporate narrative and organizational telemetry.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving || isUploading} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Stabilize Registry
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="hero" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Monitor className="w-4 h-4" /> Hero</TabsTrigger>
                 <TabsTrigger value="stats" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><BarChart3 className="w-4 h-4" /> Stats</TabsTrigger>
                 <TabsTrigger value="identity" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Users className="w-4 h-4" /> Who We Are</TabsTrigger>
                 <TabsTrigger value="journey" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><History className="w-4 h-4" /> Journey</TabsTrigger>
                 <TabsTrigger value="global" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Globe className="w-4 h-4" /> Global</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="hero" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Type className="w-5 h-5" /> Hero Node</h3>
                       <div className="space-y-6">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Eyebrow Badge</Label>
                             <Input value={form.aboutHero?.badge || ''} onChange={e => setForm({...form, aboutHero: {...form.aboutHero, badge: e.target.value}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main Heading</Label>
                             <Textarea value={form.aboutHero?.title || ''} onChange={e => setForm({...form, aboutHero: {...form.aboutHero, title: e.target.value}})} className="text-xl font-black" />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Hero Subtitle</Label>
                             <Textarea value={form.aboutHero?.subtitle || ''} onChange={e => setForm({...form, aboutHero: {...form.aboutHero, subtitle: e.target.value}})} />
                          </div>
                       </div>

                       <div className="pt-8 border-t border-border/20 space-y-8">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Palette className="w-5 h-5" /> Atmosphere</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase opacity-60">Background Type</Label>
                                <Select value={form.backgroundConfig?.type || 'gradient'} onValueChange={v => setForm({...form, backgroundConfig: {...form.backgroundConfig, type: v}})}>
                                   <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                                   <SelectContent className="rounded-xl">
                                      <SelectItem value="gradient">Neural Gradient</SelectItem>
                                      <SelectItem value="image">Registry Image</SelectItem>
                                   </SelectContent>
                                </Select>
                             </div>
                             
                             <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Custom Background Color</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.backgroundConfig?.backgroundColor || '#051426'} onChange={e => setForm({...form, backgroundConfig: {...form.backgroundConfig, backgroundColor: e.target.value}})} className="w-12 p-1 h-12 rounded-xl" />
                                   <Input value={form.backgroundConfig?.backgroundColor || ''} onChange={e => setForm({...form, backgroundConfig: {...form.backgroundConfig, backgroundColor: e.target.value}})} className="font-mono text-xs" placeholder="e.g. #051426" />
                                </div>
                             </div>

                             {form.backgroundConfig?.type === 'image' && (
                               <div className="space-y-4 animate-fade-in-up col-span-full">
                                  <Label className="text-[10px] font-black uppercase opacity-60">Background Image Node</Label>
                                  <div className="flex items-center gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/50">
                                     <div className="w-16 h-16 rounded-lg bg-background border border-border/50 overflow-hidden shrink-0 flex items-center justify-center">
                                        {form.backgroundConfig.imageUrl ? (
                                           <img src={normalizeStorageUrl(form.backgroundConfig.imageUrl)} className="w-full h-full object-cover" />
                                        ) : (
                                           <ImageIcon className="w-6 h-6 text-muted-foreground/20" />
                                        )}
                                     </div>
                                     <Button variant="outline" size="sm" onClick={() => bgInputRef.current?.click()} className="h-10 rounded-xl gap-2 text-[9px] font-black uppercase">
                                        {uploadProgress['backgroundConfig.imageUrl'] > 0 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                                        Select Background
                                     </Button>
                                     <input ref={bgInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'backgroundConfig.imageUrl')} />
                                  </div>
                               </div>
                             )}
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="stats" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><BarChart3 className="w-5 h-5" /> Telemetry Bar</h3>
                          <Button variant="ghost" onClick={addStat} className="text-[10px] font-black uppercase gap-2">
                             <Plus className="w-4 h-4" /> Add Node
                          </Button>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {(form.aboutStats || []).map((stat: any, idx: number) => (
                            <div key={idx} className="p-6 bg-secondary/5 rounded-3xl border border-border/50 space-y-4 relative group">
                               <div className="grid grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                     <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                     <Select value={stat.icon} onValueChange={v => {
                                       const s = [...form.aboutStats]; s[idx].icon = v; setForm({...form, aboutStats: s});
                                     }}>
                                        <SelectTrigger className="h-10 p-2"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                           {Object.keys(ICON_MAP).map(icon => <SelectItem key={icon} value={icon}><div className="flex items-center gap-2">{React.createElement(ICON_MAP[icon], { className: "w-3 h-3" })} <span className="text-[9px] font-bold">{icon}</span></div></SelectItem>)}
                                        </SelectContent>
                                     </Select>
                                  </div>
                                  <div className="col-span-2 space-y-2">
                                     <Label className="text-[8px] font-black uppercase opacity-40">Value</Label>
                                     <Input value={stat.value} onChange={e => { const s = [...form.aboutStats]; s[idx].value = e.target.value; setForm({...form, aboutStats: s}); }} className="h-10" />
                                  </div>
                               </div>
                               <div className="space-y-2">
                                  <Label className="text-[8px] font-black uppercase opacity-40">Label</Label>
                                  <Input value={stat.label} onChange={e => { const s = [...form.aboutStats]; s[idx].label = e.target.value; setForm({...form, aboutStats: s}); }} className="h-10" />
                               </div>
                               <button onClick={() => setForm({...form, aboutStats: form.aboutStats.filter((_: any, i: number) => i !== idx)})} className="absolute top-2 right-2 p-1 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3.5 h-3.5" /></button>
                            </div>
                          ))}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="identity" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-12">
                       <div className="space-y-8">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Users className="w-5 h-5" /> Who We Are</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Identity Badge</Label>
                                <Input value={form.whoWeAre?.badge || ''} onChange={e => setForm({...form, whoWeAre: {...form.whoWeAre, badge: e.target.value}})} />
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60">Section Title</Label>
                                <Input value={form.whoWeAre?.title || ''} onChange={e => setForm({...form, whoWeAre: {...form.whoWeAre, title: e.target.value}})} />
                             </div>
                             <div className="space-y-2 col-span-full">
                                <Label className="text-[10px] font-black uppercase opacity-60">Identity Narrative</Label>
                                <Textarea value={form.whoWeAre?.description || ''} onChange={e => setForm({...form, whoWeAre: {...form.whoWeAre, description: e.target.value}})} className="min-h-[120px]" />
                             </div>
                          </div>
                       </div>

                       <div className="pt-10 border-t border-border/20 space-y-10">
                          <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary">Identity Visual Mesh</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Primary Image (Main)</Label>
                                <div className="flex flex-col items-center gap-6 p-8 bg-secondary/5 rounded-[3rem] border border-border/50 group hover:border-primary/20 transition-all">
                                   <div className="relative group/img shrink-0">
                                      <div className="w-48 h-32 rounded-[2rem] bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
                                         {form.whoWeAre?.imageMain ? (
                                            <img src={normalizeStorageUrl(form.whoWeAre.imageMain)} className="w-full h-full object-cover" />
                                         ) : (
                                            <ImageIcon className="w-10 h-10 text-muted-foreground/20" />
                                         )}
                                         {uploadProgress['whoWeAre.imageMain'] > 0 && (
                                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                               <Loader2 className="w-5 h-5 animate-spin text-primary" />
                                            </div>
                                         )}
                                      </div>
                                      <button 
                                        type="button"
                                        onClick={() => whoMainInputRef.current?.click()} 
                                        className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                                      >
                                         <Upload className="w-4 h-4" />
                                      </button>
                                      <input ref={whoMainInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'whoWeAre.imageMain')} />
                                   </div>
                                   <p className="text-[9px] font-medium text-muted-foreground uppercase text-center leading-relaxed tracking-wider">Primary narrative visual node. Max 20MB.</p>
                                </div>
                             </div>

                             <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Contextual Image (Small)</Label>
                                <div className="flex flex-col items-center gap-6 p-8 bg-secondary/5 rounded-[3rem] border border-border/50 group hover:border-primary/20 transition-all">
                                   <div className="relative group/img shrink-0">
                                      <div className="w-32 h-32 rounded-full bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
                                         {form.whoWeAre?.imageSecondary ? (
                                            <img src={normalizeStorageUrl(form.whoWeAre.imageSecondary)} className="w-full h-full object-cover" />
                                         ) : (
                                            <ImageIcon className="w-10 h-10 text-muted-foreground/20" />
                                         )}
                                         {uploadProgress['whoWeAre.imageSecondary'] > 0 && (
                                            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                                               <Loader2 className="w-5 h-5 animate-spin text-primary" />
                                            </div>
                                         )}
                                      </div>
                                      <button 
                                        type="button"
                                        onClick={() => whoSecInputRef.current?.click()} 
                                        className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                                      >
                                         <Upload className="w-4 h-4" />
                                      </button>
                                      <input ref={whoSecInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'whoWeAre.imageSecondary')} />
                                   </div>
                                   <p className="text-[9px] font-medium text-muted-foreground uppercase text-center leading-relaxed tracking-wider">Overlapping identity node. Max 20MB.</p>
                                </div>
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="journey" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="flex justify-between items-center">
                          <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><History className="w-5 h-5" /> Mission Timeline</h3>
                          <Button variant="ghost" onClick={addJourneyNode} className="text-[10px] font-black uppercase gap-2">
                             <Plus className="w-4 h-4" /> Add Event
                          </Button>
                       </div>
                       <div className="space-y-4">
                          {(form.journey || []).map((node: any, idx: number) => (
                            <div key={idx} className="flex gap-6 p-6 bg-secondary/5 rounded-3xl border border-border/50 group relative">
                               <div className="w-24 shrink-0 space-y-2">
                                  <Label className="text-[8px] font-black uppercase opacity-40">Temporal Node</Label>
                                  <Input value={node.year} onChange={e => { const j = [...form.journey]; j[idx].year = e.target.value; setForm({...form, journey: j}); }} className="font-black text-lg h-12" />
                               </div>
                               <div className="flex-1 space-y-2">
                                  <Label className="text-[8px] font-black uppercase opacity-40">Event Narrative</Label>
                                  <Input value={node.title} onChange={e => { const j = [...form.journey]; j[idx].title = e.target.value; setForm({...form, journey: j}); }} className="h-12 font-bold" />
                               </div>
                               <button onClick={() => setForm({...form, journey: form.journey.filter((_: any, i: number) => i !== idx)})} className="absolute top-4 right-4 p-1 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3.5 h-3.5" /></button>
                            </div>
                          ))}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="global" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-3"><Globe className="w-5 h-5" /> Presence Mesh</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Title</Label>
                             <Input value={form.globalPresence?.title || ''} onChange={e => setForm({...form, globalPresence: {...form.globalPresence, title: e.target.value}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Narrative</Label>
                             <Textarea value={form.globalPresence?.description || ''} onChange={e => setForm({...form, globalPresence: {...form.globalPresence, description: e.target.value}})} />
                          </div>
                       </div>
                       
                       <div className="pt-8 border-t border-border/20 space-y-6">
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-primary">Regional Atmosphere</h4>
                          <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                             <div className="relative shrink-0">
                                <div className="w-20 h-20 rounded-2xl bg-background border border-border/50 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                                   {form.globalPresence?.bgImage ? (
                                      <img src={normalizeStorageUrl(form.globalPresence.bgImage)} className="w-full h-full object-cover" />
                                   ) : (
                                      <ImageIcon className="w-6 h-6 text-muted-foreground/20" />
                                   )}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => globalBgInputRef.current?.click()} className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30">
                                   <Upload className="w-3.5 h-3.5" />
                                </Button>
                                <input ref={globalBgInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'globalPresence.bgImage')} />
                             </div>
                             <div className="flex-1 space-y-1 text-left">
                                <p className="text-sm font-black uppercase">Presence Background</p>
                                <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider opacity-60">High-fidelity binary node for the global presence section.</p>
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
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.45] origin-top h-[1100px] -mb-[600px] pointer-events-none select-none">
                    <AboutPage dataOverride={form} />
                 </div>
              </div>

              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">Calibration Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider opacity-80">
                   The preview projections mirror the final stabilized output as seen in the public registry. Edits are staged until synchronization.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
