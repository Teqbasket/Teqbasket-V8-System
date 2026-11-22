'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Save, 
  Loader2, 
  Rocket, 
  Monitor, 
  Smartphone, 
  Zap, 
  Layout, 
  Palette, 
  Type, 
  Link as LinkIcon, 
  Code,
  ShieldCheck,
  ChevronRight,
  Eye,
  RefreshCcw,
  Plus,
  Trash2,
  Upload,
  ImageIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { updateHeroConfiguration } from '@/app/actions/hero-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { HeroSection } from '@/components/sections/hero';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { where } from 'firebase/firestore';

/**
 * APN Home Hero Architect - STABILIZED v1.2
 * 
 * Fixed: Server Action serialization error by stripping non-plain Firestore objects before save.
 */
export default function HomeHeroArchitect() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('narrative');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  
  // Data Mesh Synchronization
  const { data: heroData, loading: loadingHero } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: founders, loading: loadingFounders } = useQueryMesh<any>('staff_members', [where('category', '==', 'leadership')], 5);

  const [form, setForm] = useState<any>({
    badge: '',
    title: '',
    subtitle: '',
    primaryCtaText: '',
    primaryCtaLink: '',
    secondaryCtaText: '',
    secondaryCtaLink: '',
    animationPreset: 'BRAND_VISUAL',
    animationSpeed: 1.0,
    animationScale: 1.0,
    customCanvasCode: '',
    heroImage: '',
    mobileHeroImage: '',
    backgroundColor: '',
    textColor: '',
    primaryButtonColor: '',
    primaryButtonTextColor: '',
    secondaryButtonColor: '',
  });

  useEffect(() => {
    if (heroData) {
      setForm({
        ...form,
        ...heroData
      });
    }
  }, [heroData]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TECHNICAL RESOLUTION: Only plain objects can be passed to Server Functions.
      // We forensicially strip Firestore-specific nodes (Timestamps, IDs) before dispatch to prevent
      // "Objects with toJSON methods are not supported" anomalies.
      const { id, updatedAt, createdAt, ...cleanData } = form;
      
      const result = await updateHeroConfiguration(cleanData);
      if (result.success) {
        toast({ title: "Architecture Stabilized", description: "Home Hero registry updated." });
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: result.error });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(prev => ({ ...prev, [field]: 1 }));
    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await propagateMediaToRemote(formData, 'BRANDING');
      if (result.success && result.url) {
        setForm(prev => ({ ...prev, [field]: result.url }));
        setUploadProgress(prev => ({ ...prev, [field]: 0 }));
        toast({ title: "Binary Node Stabilized" });
      }
    } catch (err: any) {
      setUploadProgress(prev => ({ ...prev, [field]: 0 }));
      toast({ variant: 'destructive', title: 'Upload Failed', description: err.message });
    }
  };

  if (loadingHero) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Architect Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Hero Architect
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Calibrate the primary discovery node for the APN Business OS.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
          Save Architecture
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        
        {/* Editor Form Column */}
        <div className="xl:col-span-7 space-y-8">
           <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="bg-secondary/30 p-1.5 rounded-2xl h-auto flex flex-wrap border border-border/50">
                 <TabsTrigger value="narrative" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Type className="w-4 h-4" /> Narrative</TabsTrigger>
                 <TabsTrigger value="strategy" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Zap className="w-4 h-4" /> Strategy</TabsTrigger>
                 <TabsTrigger value="atmosphere" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Palette className="w-4 h-4" /> Atmosphere</TabsTrigger>
                 <TabsTrigger value="visuals" className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase gap-2"><Monitor className="w-4 h-4" /> Visual Portals</TabsTrigger>
              </TabsList>

              <div className="mt-8">
                 <TabsContent value="narrative" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Eyebrow Badge</Label>
                          <Input value={form.badge} onChange={e => setForm({...form, badge: e.target.value})} placeholder="e.g. TRUSTED WEB SOLUTIONS" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main Heading (Title)</Label>
                          <Textarea 
                            value={form.title} 
                            onChange={e => setForm({...form, title: e.target.value})} 
                            className="text-2xl font-black tracking-tight h-32" 
                            placeholder="Use line breaks for vertical spacing..."
                          />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subtitle Narrative</Label>
                          <Textarea value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} className="h-24 font-medium" />
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="strategy" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-6">
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2">Primary Node</h4>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black opacity-60">Label</Label>
                                <Input value={form.primaryCtaText} onChange={e => setForm({...form, primaryCtaText: e.target.value})} />
                          </div>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black opacity-60">Link (Protocol)</Label>
                                <Input value={form.primaryCtaLink} onChange={e => setForm({...form, primaryCtaLink: e.target.value})} className="font-mono text-xs" />
                             </div>
                          </div>
                          <div className="space-y-6">
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-accent border-b border-accent/10 pb-2">Secondary Node</h4>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black opacity-60">Label</Label>
                                <Input value={form.secondaryCtaText} onChange={e => setForm({...form, secondaryCtaText: e.target.value})} />
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black opacity-60">Link (Protocol)</Label>
                                <Input value={form.secondaryCtaLink} onChange={e => setForm({...form, secondaryCtaLink: e.target.value})} className="font-mono text-xs" />
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="atmosphere" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="space-y-8">
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-primary flex items-center gap-3">
                             <Palette className="w-4 h-4" /> Color Stabilization Mesh
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Section Background</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.backgroundColor || '#051426'} onChange={e => setForm({...form, backgroundColor: e.target.value})} className="w-12 p-1 h-12 rounded-xl" />
                                   <Input value={form.backgroundColor} onChange={e => setForm({...form, backgroundColor: e.target.value})} className="font-mono text-xs" placeholder="Default" />
                                </div>
                             </div>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Text Mesh</Label>
                                <div className="flex gap-2">
                                   <Input type="color" value={form.textColor || '#ffffff'} onChange={e => setForm({...form, textColor: e.target.value})} className="w-12 p-1 h-12 rounded-xl" />
                                   <Input value={form.textColor} onChange={e => setForm({...form, textColor: e.target.value})} className="font-mono text-xs" placeholder="Default" />
                                </div>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-8 pt-8 border-t border-border/20">
                          <h4 className="text-[11px] font-black uppercase tracking-widest text-primary flex items-center gap-3">
                             <Zap className="w-4 h-4" /> Intelligence Preset
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Animation Model</Label>
                                <Select value={form.animationPreset} onValueChange={v => setForm({...form, animationPreset: v})}>
                                   <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                   <SelectContent className="rounded-xl">
                                      {HERO_ANIMATIONS.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                                   </SelectContent>
                                </Select>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                   <Label className="text-[10px] font-black uppercase opacity-60">Cycle Speed</Label>
                                   <Input type="number" step="0.1" value={form.animationSpeed} onChange={e => setForm({...form, animationSpeed: parseFloat(e.target.value)})} />
                                </div>
                                <div className="space-y-2">
                                   <Label className="text-[10px] font-black uppercase opacity-60">Visual Scale</Label>
                                   <Input type="number" step="0.1" value={form.animationScale} onChange={e => setForm({...form, animationScale: parseFloat(e.target.value)})} />
                                </div>
                             </div>
                          </div>
                          {form.animationPreset === 'CUSTOM_CANVAS' && (
                             <div className="space-y-4 animate-fade-in-up">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-accent flex items-center gap-2"><Code className="w-4 h-4" /> Canvas Logic Node</Label>
                                <div className="h-64 rounded-2xl overflow-hidden border-2 bg-slate-950">
                                   <Textarea 
                                      value={form.customCanvasCode} 
                                      onChange={e => setForm({...form, customCanvasCode: e.target.value})} 
                                      className="h-full font-mono text-xs text-green-400 bg-transparent border-none focus-visible:ring-0"
                                      placeholder="// Enter raw drawing mesh here..."
                                   />
                                </div>
                             </div>
                          )}
                       </div>
                    </Card>
                 </TabsContent>

                 <TabsContent value="visuals" className="space-y-8 animate-fade-in-up">
                    <Card className="border-none glass-card p-10 space-y-10">
                       <div className="space-y-6">
                          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Monitor className="w-6 h-6 text-primary" /> Visual Priority Node</h3>
                          <p className="text-sm font-medium text-muted-foreground max-w-xl">If a static image is stabilized here, it will take priority over the neural animation mesh in the public viewport.</p>
                          
                          <div className="flex flex-col md:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[3rem] border border-border/50 group hover:border-primary/20 transition-all">
                             <div className="relative shrink-0">
                                <div className="w-32 h-32 rounded-[2rem] bg-background border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500 group-hover:scale-105">
                                   {form.heroImage ? (
                                      <img src={form.heroImage} alt="" className="w-full h-full object-cover" />
                                   ) : (
                                      <ImageIcon className="w-10 h-10 text-muted-foreground/20" />
                                   )}
                                   {uploadProgress['heroImage'] > 0 && (
                                      <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2">
                                         <Loader2 className="w-5 h-5 animate-spin text-primary" />
                                         <span className="text-[8px] font-black">{uploadProgress['heroImage']}%</span>
                                      </div>
                                   )}
                                </div>
                                <button 
                                   onClick={() => document.getElementById('hero-upload')?.click()}
                                   className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
                                >
                                   <Upload className="w-4 h-4" />
                                </button>
                                <input id="hero-upload" type="file" className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'heroImage')} />
                             </div>
                             <div className="flex-1 space-y-2 text-center md:text-left">
                                <p className="text-sm font-black uppercase tracking-tight">Main Discovery Visual</p>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">High-fidelity binary node for desktop and laptop viewports. Max 20MB.</p>
                                {form.heroImage && (
                                   <Button variant="ghost" size="sm" onClick={() => setForm({...form, heroImage: ''})} className="h-8 px-4 rounded-xl text-destructive text-[9px] font-black uppercase tracking-widest hover:bg-destructive/5 mt-2">Purge Visual</Button>
                                )}
                             </div>
                          </div>
                       </div>
                    </Card>
                 </TabsContent>
              </div>
           </Tabs>
        </div>

        {/* Live Preview Column */}
        <div className="xl:col-span-5 space-y-8">
           <div className="sticky top-24 space-y-8">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-3">
                    <Eye className="w-4 h-4" /> High-Fidelity Preview
                 </h3>
                 <StatusIndicator status="success" label="Real-time Sync Active" showDot />
              </div>

              <div className="p-1 rounded-[3.5rem] bg-secondary/10 border-2 border-border/30 overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)]">
                 <div className="bg-background rounded-[3.4rem] overflow-hidden scale-[0.6] origin-top h-[750px] -mb-[300px]">
                    <HeroSection data={form} />
                 </div>
              </div>

              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest opacity-60">Propagation Context</p>
                 </div>
                 <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                    The preview viewport projects the exact architectural output as initialized in the public mesh. 
                    Line breaks and colors are synchronized instantly for validation.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}