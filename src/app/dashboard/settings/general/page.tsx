'use client';

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Save, 
  Loader2, 
  Building2, 
  Globe, 
  Clock, 
  Languages, 
  Calendar, 
  ShieldCheck,
  Zap,
  Info,
  BadgeCheck,
  Lock,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getSystemSettings, updateSystemSettings } from '@/app/actions/system-settings';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN General System Settings
 * Super Admin only command node for global defaults.
 */
export default function GeneralSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [form, setForm] = useState({
    companyName: '',
    shortName: '',
    timezone: '',
    language: '',
    dateFormat: '',
    timeFormat: ''
  });

  const canManage = hasPermission(APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);

  useEffect(() => {
    async function load() {
      const res = await getSystemSettings();
      if (res.success && res.data) {
        setForm({
          companyName: res.data.companyName || '',
          shortName: res.data.shortName || '',
          timezone: res.data.timezone || 'UTC',
          language: res.data.language || 'en-US',
          dateFormat: res.data.dateFormat || 'MMM dd, yyyy',
          timeFormat: res.data.timeFormat || 'HH:mm'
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
      const result = await updateSystemSettings(form);
      if (result.success) {
        toast({ title: "Settings Saved", description: "Global system parameters have been updated." });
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
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Global Mesh...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Restricted"
        description="Your identity node does not have the required clearance to modify global system settings."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Global Settings
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Manage the core identity and regional defaults for the entire platform.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card p-10 space-y-10">
            <div className="space-y-8">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Building2 className="w-5 h-5" /> Business Profile
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Business Name</Label>
                  <Input 
                    placeholder="e.g. APN WebWorks" 
                    value={form.companyName} 
                    onChange={e => setForm({...form, companyName: e.target.value})}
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
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Languages className="w-5 h-5" /> Language and Region
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Time Zone</Label>
                  <Select value={form.timezone} onValueChange={v => setForm({...form, timezone: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC (Universal)</SelectItem>
                      <SelectItem value="America/Toronto">Eastern Time (Toronto)</SelectItem>
                      <SelectItem value="America/Vancouver">Pacific Time (Vancouver)</SelectItem>
                      <SelectItem value="Europe/London">London (GMT)</SelectItem>
                      <SelectItem value="Asia/Colombo">Sri Lanka (IST)</SelectItem>
                      <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Language Node</Label>
                  <Select value={form.language} onValueChange={v => setForm({...form, language: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-CA">English (Canada)</SelectItem>
                      <SelectItem value="en-GB">English (UK)</SelectItem>
                      <SelectItem value="fr-CA">French (Canada)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Calendar className="w-5 h-5" /> Date and Time Style
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Date Format</Label>
                  <Select value={form.dateFormat} onValueChange={v => setForm({...form, dateFormat: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MMM dd, yyyy">MMM dd, yyyy (Jan 24, 2025)</SelectItem>
                      <SelectItem value="yyyy-MM-dd">yyyy-MM-dd (2025-01-24)</SelectItem>
                      <SelectItem value="dd/MM/yyyy">dd/MM/yyyy (24/01/2025)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Time Format</Label>
                  <Select value={form.timeFormat} onValueChange={v => setForm({...form, timeFormat: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HH:mm">24-hour (14:30)</SelectItem>
                      <SelectItem value="hh:mm a">12-hour (02:30 PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                Save All Settings
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                 <Zap className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-black tracking-tight uppercase">System Status</h4>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Last Sync</span>
                  <span className="font-black">Just now</span>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Registry Node</span>
                  <span className="font-black text-primary uppercase">v8.5 Production</span>
               </div>
            </div>
            <div className="h-[1px] w-full bg-border/40" />
            <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
               Modifications made here affect global defaults for dispatches, reports, and portal displays.
            </p>
          </div>

          <Card className="border-none glass-card bg-secondary/10 border-border/40">
             <CardHeader className="p-8 pb-4">
                <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <Info className="w-4 h-4 text-primary" /> Configuration Guide
                </CardTitle>
             </CardHeader>
             <CardContent className="p-8 pt-0">
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                   These settings initialize the corporate baseline. For technical infrastructure or database backups, please visit the specific command hubs in the sidebar.
                </p>
             </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
