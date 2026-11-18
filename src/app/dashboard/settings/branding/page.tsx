'use client';

import React, { useState, useEffect } from 'react';
import { 
  Palette, 
  Save, 
  Loader2, 
  ImageIcon, 
  Upload, 
  ShieldCheck, 
  RotateCcw, 
  Globe, 
  Monitor, 
  Smartphone,
  LayoutDashboard,
  LayoutTemplate,
  Rocket,
  Lock,
  Info
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getBrandingConfiguration, updateBrandingConfiguration } from '@/app/actions/branding-management';
import { propagateMediaToRemote } from '@/app/actions/media-ops';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Branding Hub - LANDSCAPE OPTIMIZED v2.6
 * 
 * Manage visual assets and business identity. Updated for wide landscape logos.
 * Uses native <img> for settings previews to bypass hostname strictness for user URLs.
 * Hardened with robust URL.createObjectURL revocation mesh and synchronized imports.
 */

const MAX_PHOTO_SIZE = 20 * 1024 * 1024;

export default function BrandingSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadState, setUploadState] = useState<{ id: string; progress: number; error: string | null } | null>(null);
  
  const [form, setForm] = useState({
    brandName: '',
    shortName: '',
    logoPrimary: '',
    logoDark: '',
    compactIcon: '',
    socialImage: '',
    tagline: ''
  });

  const [previews, setPreviews] = useState<Record<string, string>>({});

  const canManage = hasPermission(APN_PERMISSIONS.BRANDING_MANAGE);

  useEffect(() => {
    async function load() {
      const res = await getBrandingConfiguration();
      if (res.success && res.data) {
        setForm({
          brandName: res.data.brandName || '',
          shortName: res.data.shortName || '',
          logoPrimary: res.data.logoPrimary || '',
          logoDark: res.data.logoDark || '',
          compactIcon: res.data.compactIcon || '',
          socialImage: res.data.socialImage || '',
          tagline: res.data.tagline || ''
        });
      }
      setLoading(false);
    }
    if (permissionsLoaded && canManage) {
      load();
    } else if (permissionsLoaded && !canManage) {
      setLoading(false);
    }
  }, [permissionsLoaded, canManage]);

  // CLINICAL CLEANUP: Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(previews).forEach(url => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [previews]);

  const handleUpload = async (file: File, field: keyof typeof form) => {
    if (!user) return;
    
    if (file.size > MAX_PHOTO_SIZE) {
       toast({ variant: "destructive", title: "File too large", description: "Identity assets must be under 20MB." });
       return;
    }

    setUploadState({ id: field, progress: 1, error: null });
    
    // Revoke existing local preview if present
    if (previews[field]?.startsWith('blob:')) {
      URL.revokeObjectURL(previews[field]);
    }

    const localUrl = URL.createObjectURL(file);
    setPreviews(prev => ({ ...prev, [field]: localUrl }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const formData = new FormData();
      formData.append('file', new File([optimizedBlob], file.name, { type: 'image/webp' }));
      
      setUploadState({ id: field, progress: 50, error: null });
      const result = await propagateMediaToRemote(formData);
      
      if (result.success && result.url) {
        setUploadState(null);
        setForm(prev => ({ ...prev, [field]: result.url }));
        toast({ title: 'Logo Stabilized', description: 'Visual node propagated to remote storage.' });
      } else {
        throw new Error(result.error || 'Handshake failed.');
      }
    } catch (err: any) {
      setUploadState({ id: field, progress: 0, error: err.message });
      toast({ variant: 'destructive', title: 'Propagation Failed', description: err.message });
      setPreviews(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
      URL.revokeObjectURL(localUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      const result = await updateBrandingConfiguration(form);
      if (result.success) {
        toast({ title: "Settings Saved", description: "Your global brand has been updated." });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Loading Brand...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Palette}
        title="Access Denied"
        description="You don't have permission to change the branding settings."
      />
    );
  }

  const AssetBox = ({ label, field, desc, icon: Icon, isWide = false }: { label: string; field: keyof typeof form; desc: string; icon: any, isWide?: boolean }) => {
    const displayUrl = previews[field] || form[field];
    
    return (
      <div className={cn("space-y-4", isWide ? "col-span-full" : "")}>
        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">{label}</Label>
        <div className="flex flex-col md:flex-row items-center gap-8 p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 group hover:border-primary/20 transition-all">
          <div className="relative group/img shrink-0">
            <div className={cn(
              "bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative transition-all duration-500",
              isWide ? "w-full md:w-64 h-24" : "w-24 h-24"
            )}>
              {displayUrl ? (
                /* Native <img> used to bypass next/image hostname validation for user-controlled nodes */
                <img 
                  src={displayUrl as string} 
                  alt="" 
                  className="w-full h-full object-contain p-4" 
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== '') {
                      target.style.display = 'none';
                    }
                  }}
                />
              ) : (
                <Icon className="w-8 h-8 text-muted-foreground/20" />
              )}
              {uploadState?.id === field && (
                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-2 z-20">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-[8px] font-black">{Math.round(uploadState.progress)}%</span>
                </div>
              )}
            </div>
            <button 
              type="button"
              onClick={() => document.getElementById(`upload-${field}`)?.click()}
              className="absolute -bottom-2 -right-2 p-2.5 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
            >
              <Upload className="w-4.5 h-4.5" />
            </button>
            <input 
              id={`upload-${field}`}
              type="file" 
              className="hidden" 
              accept="image/*" 
              onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], field)} 
            />
          </div>
          <div className="flex-1 space-y-2 text-center md:text-left">
            <p className="text-sm font-black uppercase tracking-tight">{label}</p>
            <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">{desc}</p>
            {uploadState?.id === field && uploadState.error && (
              <p className="text-[10px] font-bold text-destructive uppercase mt-1">{uploadState.error}</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Global Identity
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-xl">
          Upload your technical landscape logos (Max 20MB) and synchronize the business OS.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card p-10 space-y-10">
            <div className="space-y-8">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5" /> Brand Info
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Business Name</Label>
                  <Input 
                    placeholder="e.g. APN WebWorks" 
                    value={form.brandName} 
                    onChange={e => setForm({...form, brandName: e.target.value})}
                    className="h-12 rounded-xl font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Name</Label>
                  <Input 
                    placeholder="e.g. APN" 
                    value={form.shortName} 
                    onChange={e => setForm({...form, shortName: e.target.value})}
                    className="h-12 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tagline</Label>
                <Input 
                  placeholder="e.g. Better Websites for Your Business" 
                  value={form.tagline} 
                  onChange={e => setForm({...form, tagline: e.target.value})}
                  className="h-12 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-10 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <ImageIcon className="w-5 h-5" /> Mastery Logos
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <AssetBox 
                  label="Master Logo (Light)" 
                  field="logoPrimary" 
                  desc="High-fidelity landscape logo for primary propagation." 
                  icon={Rocket} 
                  isWide
                />
                <AssetBox 
                  label="Master Logo (Dark)" 
                  field="logoDark" 
                  desc="Recalibrated visual node for dark background meshes." 
                  icon={RotateCcw} 
                  isWide
                />
                <AssetBox 
                  label="Sidebar Artifact" 
                  field="compactIcon" 
                  desc="Compact identity node for restricted sidebar real-estate." 
                  icon={LayoutTemplate} 
                />
                <AssetBox 
                  label="Social Handshake" 
                  field="socialImage" 
                  desc="Authoritative preview asset for global social sharing." 
                  icon={Globe} 
                />
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving || !!uploadState} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Synchronize Branding
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-8">
            <h4 className="text-lg font-black tracking-tight uppercase flex items-center gap-3">
              <Monitor className="w-6 h-6 text-primary" /> Live Sync Preview
            </h4>
            
            <div className="space-y-10">
               <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-[0.2em] opacity-60">Sidebar Projection</p>
                  <div className="p-5 bg-background border border-border/50 rounded-[2rem] flex items-center gap-4 shadow-xl">
                     <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center overflow-hidden shrink-0">
                        {(previews.compactIcon || form.compactIcon) ? (
                          <img src={(previews.compactIcon || form.compactIcon) as string} alt="" className="w-full h-full object-contain" />
                        ) : <Rocket className="text-white w-5 h-5" />}
                     </div>
                     <div className="flex flex-col">
                        <span className="font-black text-sm leading-none uppercase tracking-tighter">{form.shortName || 'APN'}</span>
                        <span className="text-[8px] font-black text-primary uppercase mt-1 tracking-widest">MESH V8</span>
                     </div>
                  </div>
               </div>

               <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-[0.2em] opacity-60">Global Header (Landscape)</p>
                  <div className="p-8 bg-slate-950 rounded-[2.5rem] border border-white/10 flex items-center justify-center shadow-2xl">
                     {(previews.logoDark || previews.logoPrimary || form.logoDark || form.logoPrimary) ? (
                       <div className="relative h-10 w-full max-w-[200px]">
                          <img src={(previews.logoDark || previews.logoPrimary || form.logoDark || form.logoPrimary) as string} alt="" className="w-full h-full object-contain" />
                       </div>
                     ) : (
                       <div className="flex items-center gap-3 opacity-20">
                         <Rocket className="text-white w-6 h-6" />
                         <span className="text-white font-black text-xl tracking-tighter uppercase font-headline">LOGO PENDING</span>
                       </div>
                     )}
                  </div>
               </div>
            </div>
            
            <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/30 flex gap-4">
               <Info className="w-5 h-5 text-primary shrink-0" />
               <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                 Landscape logos ensure optimal visibility on both desktop and mobile viewports. Registry updates are instantaneous.
               </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}