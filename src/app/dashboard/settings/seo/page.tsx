'use client';

import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Loader2, 
  Globe, 
  ShieldCheck, 
  Info,
  CheckCircle2, 
  Lock, 
  SearchCode, 
  Share2, 
  Eye, 
  Settings2 
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getSEOConfiguration, updateSEOConfiguration } from '@/app/actions/seo-management';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Search & Social Settings Hub
 * Manage how the business appears in search results and social media.
 */
export default function SEOSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [form, setForm] = useState({
    titleTemplate: '',
    defaultTitle: '',
    defaultDescription: '',
    canonicalBaseUrl: '',
    ogImage: '',
    twitterHandle: '',
    robotsIndex: true,
    googleVerification: '',
    structuredData: {
      organizationName: '',
      logo: '',
      contactEmail: ''
    }
  });

  const canManage = hasPermission(APN_PERMISSIONS.SEO_MANAGE);

  useEffect(() => {
    async function load() {
      const res = await getSEOConfiguration();
      if (res.success && res.data) {
        setForm({
          titleTemplate: res.data.titleTemplate || '',
          defaultTitle: res.data.defaultTitle || '',
          defaultDescription: res.data.defaultDescription || '',
          canonicalBaseUrl: res.data.canonicalBaseUrl || '',
          ogImage: res.data.ogImage || '',
          twitterHandle: res.data.twitterHandle || '',
          robotsIndex: res.data.robotsIndex ?? true,
          googleVerification: res.data.googleVerification || '',
          structuredData: {
            organizationName: res.data.structuredData?.organizationName || '',
            logo: res.data.structuredData?.logo || '',
            contactEmail: res.data.structuredData?.contactEmail || ''
          }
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      const result = await updateSEOConfiguration(form);
      if (result.success) {
        toast({ title: "Settings Saved", description: "Your search and social media settings have been updated." });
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
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Loading Search Data...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="You don't have permission to change search settings."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Search & Social
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Control how your business appears on Google and when sharing links.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card p-10 space-y-10">
            <div className="space-y-8">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <SearchCode className="w-5 h-5" /> Google Listing
              </h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Page Title Format</Label>
                  <Input 
                    placeholder="%s | APN WebWorks" 
                    value={form.titleTemplate} 
                    onChange={e => setForm({...form, titleTemplate: e.target.value})}
                    className="h-12 rounded-xl font-mono text-xs"
                  />
                  <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60">Use %s where the specific page name should go.</p>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Website Name</Label>
                  <Input 
                    placeholder="APN WebWorks | Business Systems" 
                    value={form.defaultTitle} 
                    onChange={e => setForm({...form, defaultTitle: e.target.value})}
                    className="h-12 rounded-xl font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Website Description</Label>
                  <Textarea 
                    placeholder="Describe your business for search results..." 
                    value={form.defaultDescription} 
                    onChange={e => setForm({...form, defaultDescription: e.target.value})}
                    className="min-h-[100px] rounded-2xl"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Globe className="w-5 h-5" /> Site Discovery
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Web Address (URL)</Label>
                  <Input 
                    placeholder="https://apnwebworks.ca" 
                    value={form.canonicalBaseUrl} 
                    onChange={e => setForm({...form, canonicalBaseUrl: e.target.value})}
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Google Search Console ID</Label>
                  <Input 
                    placeholder="Verification code" 
                    value={form.googleVerification} 
                    onChange={e => setForm({...form, googleVerification: e.target.value})}
                    className="h-12 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                 <div className="space-y-1">
                    <p className="text-sm font-black uppercase tracking-widest">Public Search Discovery</p>
                    <p className="text-[9px] font-medium text-muted-foreground uppercase">Allow Google to find and list your site pages.</p>
                 </div>
                 <Switch checked={form.robotsIndex} onCheckedChange={c => setForm({...form, robotsIndex: c})} />
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Share2 className="w-5 h-5" /> Social Media
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">X (Twitter) Handle</Label>
                  <Input 
                    placeholder="@apnwebworks" 
                    value={form.twitterHandle} 
                    onChange={e => setForm({...form, twitterHandle: e.target.value})}
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Social Preview Image (URL)</Label>
                  <Input 
                    placeholder="https://.../preview.jpg" 
                    value={form.ogImage} 
                    onChange={e => setForm({...form, ogImage: e.target.value})}
                    className="h-12 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Save Settings
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none glass-card bg-primary text-primary-foreground p-8 shadow-2xl">
             <div className="flex justify-between items-start mb-6">
                <Eye className="w-8 h-8 opacity-80" />
                <Badge variant="outline" className="text-white border-white/30 font-black text-[9px]">PREVIEW</Badge>
             </div>
             <div className="space-y-4">
                <div className="bg-white p-6 rounded-[1.5rem] space-y-1.5 shadow-xl">
                   <p className="text-[10px] text-gray-500 truncate">{form.canonicalBaseUrl || 'apnwebworks.ca'}</p>
                   <p className="text-blue-600 font-bold text-lg leading-tight hover:underline cursor-pointer">
                      {form.titleTemplate.replace('%s', 'Example Page') || form.defaultTitle || 'Title Preview'}
                   </p>
                   <p className="text-gray-700 text-xs line-clamp-2 leading-relaxed">
                      {form.defaultDescription || 'Site description will appear here on Google...'}
                   </p>
                </div>
                <p className="text-[10px] font-black uppercase text-primary-foreground/60 tracking-widest text-center mt-4">Google Search Sample</p>
             </div>
          </Card>

          <div className="p-8 bg-secondary/10 rounded-[3rem] border border-border/50 space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                   <Info className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-lg font-black tracking-tight uppercase">Search Rules</h4>
             </div>
             <div className="space-y-4">
                {[
                  "Public pages are visible to search engines.",
                  "Dashboard and admin pages are always private.",
                  "Social images help with shared link appearance.",
                  "Changes can take time to update on Google."
                ].map((rule, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase leading-tight">{rule}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </form>
    </div>
  );
}
