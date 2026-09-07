'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Save, 
  Loader2, 
  Globe, 
  Languages, 
  Calendar, 
  Lock,
  Zap,
  Target,
  Banknote
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getSystemSettings, updateSystemSettings } from '@/app/actions/system-settings';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Business Info Settings
 * Manage the core business profile and system defaults.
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
    timeFormat: '',
    defaultCurrency: 'USD',
    defaultCountry: 'CA',
    defaultTaxRate: 13,
    defaultPaymentTerms: 'Net 30',
    defaultPaginationLimit: 50,
    defaultProjectStatus: 'PLANNING',
    defaultTaskPriority: 'NORMAL'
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
          timeFormat: res.data.timeFormat || 'HH:mm',
          defaultCurrency: res.data.defaultCurrency || 'USD',
          defaultCountry: res.data.defaultCountry || 'CA',
          defaultTaxRate: res.data.defaultTaxRate ?? 13,
          defaultPaymentTerms: res.data.defaultPaymentTerms || 'Net 30',
          defaultPaginationLimit: res.data.defaultPaginationLimit || 50,
          defaultProjectStatus: res.data.defaultProjectStatus || 'PLANNING',
          defaultTaskPriority: res.data.defaultTaskPriority || 'NORMAL'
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
        toast({ title: "Settings Saved", description: "Business profile updated successfully." });
      } else {
        toast({ variant: "destructive", title: "Save Failed", description: result.error });
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Updating Settings...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="You do not have permission to manage business settings."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Company Info
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Manage your business profile and set standard rules for projects and billing.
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
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Company Name</Label>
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
                <Banknote className="w-5 h-5" /> Standard Billing
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Standard Currency</Label>
                  <Select value={form.defaultCurrency} onValueChange={v => setForm({...form, defaultCurrency: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">US Dollar ($)</SelectItem>
                      <SelectItem value="CAD">CA Dollar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                      <SelectItem value="GBP">Pound Sterling (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Standard Tax Rate (%)</Label>
                  <Input 
                    type="number"
                    value={form.defaultTaxRate} 
                    onChange={e => setForm({...form, defaultTaxRate: parseFloat(e.target.value) || 0})}
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Target className="w-5 h-5" /> Project Rules
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Starting Status</Label>
                  <Select value={form.defaultProjectStatus} onValueChange={v => setForm({...form, defaultProjectStatus: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLANNING">Planning</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Starting Priority</Label>
                  <Select value={form.defaultTaskPriority} onValueChange={v => setForm({...form, defaultTaskPriority: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Languages className="w-5 h-5" /> Region & Language
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Time Zone</Label>
                  <Select value={form.timezone} onValueChange={v => setForm({...form, timezone: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">Universal Time (UTC)</SelectItem>
                      <SelectItem value="America/Toronto">Eastern Time (Toronto)</SelectItem>
                      <SelectItem value="America/Vancouver">Pacific Time (Vancouver)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Date Format</Label>
                  <Select value={form.dateFormat} onValueChange={v => setForm({...form, dateFormat: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MMM dd, yyyy">Jan 24, 2025</SelectItem>
                      <SelectItem value="yyyy-MM-dd">2025-01-24</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Save Changes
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
              <h4 className="text-lg font-black tracking-tight uppercase leading-tight">Configuration Status</h4>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Tax Setup</span>
                  <span className="font-black text-primary">{form.defaultTaxRate}%</span>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Base Currency</span>
                  <span className="font-black">{form.defaultCurrency}</span>
               </div>
            </div>
            <div className="h-[1px] w-full bg-border/40" />
            <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
               These settings serve as the foundation for all new project and financial records created in the database.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
