'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, 
  Save, 
  Loader2, 
  ImageIcon, 
  Upload, 
  X, 
  ShieldCheck, 
  RotateCcw, 
  ShieldAlert, 
  Globe, 
  Layout, 
  CheckCircle2, 
  Info,
  Monitor,
  Smartphone,
  LayoutDashboard,
  LayoutTemplate,
  Rocket
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getBrandingConfiguration, updateBrandingConfiguration } from '@/app/actions/branding-management';
import { storage } from '@/core/firebase/client';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Branding Hub
 * Manage primary visual assets and identity strings.
 */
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

  const handleUpload = async (file: File, field: keyof typeof form) => {
    if (!user) return;
    
    setUploadState({ id: field, progress: 1, error: null });
    const localUrl = URL.createObjectURL(file);
    setForm(prev => ({ ...prev, [field]: localUrl }));

    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const storagePath = `branding/${field}_${timestamp}.webp`;
      const storageRef = ref(storage, storagePath);
      
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadState({ id: field, progress: Math.max(progress, 1), error: null });
        },
        (error) => {
          setUploadState({ id: field, progress: 0, error: error.message });
          toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setForm(prev => ({ ...prev, [field]: url }));
          setUploadState(null);
          toast({ title: 'Asset Saved' });
          URL.revokeObjectURL(localUrl);
        }
      );
    } catch (err: any) {
      setUploadState({ id: field, progress: 0, error: err.message });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      const result = await updateBrandingConfiguration(form);
      if (result.success) {
        toast({ title: "Branding Updated", description: "Your global identity has been synchronized." });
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
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Identity Mesh...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Palette}
        title="Access Restricted"
        description="Your identity node does not have the required clearance to manage corporate branding."
      />
    );
  }

  const AssetBox = ({ label, field, desc, icon: Icon }: { label: string; field: keyof typeof form; desc: string; icon: any }) => (
    <div className="space-y-4">
      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">{label}</Label>
      <div className="flex items-center gap-6 p-6 bg-secondary/5 rounded-[2rem] border border-border/50 group hover:border-primary/20 transition-all">
        <div className="relative group/img shrink-0">
          <div className="w-20 h-20 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
            {form[field] ? (
              <Image src={form[field] as string} alt="" width={64} height={64} className="object-contain" unoptimized />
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
            className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl hover:scale-110 active:scale-95 transition-all z-30"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input 
            id={`upload-${field}`}
            type="file" 
            className="hidden" 
            accept="image/*" 
            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], field)} 
          />
        </div>
        <div className="flex-1 space-y-1">
          <p className="text-xs font-bold uppercase tracking-tight">{label}</p>
          <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">{desc}</p>
          {uploadState?.id === field && uploadState.error && (
            <p className="text-[9px] font-bold text-destructive uppercase mt-1">{uploadState.error}</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Branding
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Control your primary brand assets and how your identity appears across the platform.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card p-10 space-y-10">
            <div className="space-y-8">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5" /> Brand Strings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Company Name</Label>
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
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Corporate Tagline</Label>
                <Input 
                  placeholder="e.g. High-Fidelity Integrated Ecosystem" 
                  value={form.tagline} 
                  onChange={e => setForm({...form, tagline: e.target.value})}
                  className="h-12 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <ImageIcon className="w-5 h-5" /> Visual Assets
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <AssetBox 
                  label="Primary Logo" 
                  field="logoPrimary" 
                  desc="Main logo for light surfaces. 400x400px recommended." 
                  icon={Rocket} 
                />
                <AssetBox 
                  label="Dark Mode Logo" 
                  field="logoDark" 
                  desc="Alternative logo for dark surfaces. SVG or PNG with transparency." 
                  icon={RotateCcw} 
                />
                <AssetBox 
                  label="Compact Icon" 
                  field="compactIcon" 
                  desc="Small square icon for sidebars and small contexts." 
                  icon={LayoutTemplate} 
                />
                <AssetBox 
                  label="Social Share Image" 
                  field="socialImage" 
                  desc="OG Image for link previews. 1200x630px recommended." 
                  icon={Globe} 
                />
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving || !!uploadState} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                Save Branding Node
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-6">
            <h4 className="text-lg font-black tracking-tight uppercase flex items-center gap-3">
              <Monitor className="w-6 h-6 text-primary" /> Live Preview
            </h4>
            
            <div className="space-y-8">
               <div className="space-y-2">
                  <p className="text-[9px] font-black uppercase text-muted-foreground ml-1">Dashboard Branding</p>
                  <div className="p-4 bg-background border border-border/50 rounded-2xl flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center overflow-hidden">
                        {form.compactIcon ? (
                          <Image src={form.compactIcon} alt="" width={32} height={32} unoptimized />
                        ) : <Rocket className="text-white w-4 h-4" />}
                     </div>
                     <div className="flex flex-col">
                        <span className="font-black text-sm leading-none">{form.shortName || 'APN'}</span>
                        <span className="text-[8px] font-black text-primary uppercase mt-0.5">{form.brandName.split(' ')[1] || 'WebWorks'}</span>
                     </div>
                  </div>
               </div>

               <div className="space-y-2">
                  <p className="text-[9px] font-black uppercase text-muted-foreground ml-1">Public Navigation</p>
                  <div className="p-6 bg-slate-900 rounded-[2rem] border border-white/10 flex items-center justify-center">
                     {form.logoDark || form.logoPrimary ? (
                       <Image src={form.logoDark || form.logoPrimary} alt="" width={150} height={40} className="object-contain max-h-8" unoptimized />
                     ) : (
                       <div className="flex items-center gap-2">
                         <Rocket className="text-white w-5 h-5" />
                         <span className="text-white font-black text-lg tracking-tighter">{form.brandName || 'APN OS'}</span>
                       </div>
                     )}
                  </div>
               </div>
            </div>
            
            <div className="p-6 bg-secondary/10 rounded-2xl flex gap-4">
               <Info className="w-5 h-5 text-primary shrink-0" />
               <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                 Updating these assets will instantly propagate to all brand surfaces across the ecosystem.
               </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
