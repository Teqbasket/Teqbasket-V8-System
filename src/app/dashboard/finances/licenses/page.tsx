'use client';

import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  Search, 
  Loader2, 
  CheckCircle2, 
  Layers, 
  Database,
  Edit3,
  Trash2,
  Save,
  X,
  Zap,
  Info,
  Package as PackageIcon,
  ChevronRight,
  MoreVertical,
  Banknote,
  RotateCcw,
  Monitor,
  RefreshCcw,
  Terminal,
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectLabel, SelectSeparator, SelectGroup } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeLicenseMapping, purgeLicenseMapping } from '@/app/actions/license-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';
import type { ProductLicenseMapping, LicenseType } from '@/types/domain';

const LICENSE_TYPES: { id: LicenseType; label: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
  { id: 'one_time', label: 'One Time' },
  { id: 'lifetime', label: 'Lifetime' }
];

export default function LicenseRegistry() {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMapping, setSelectedMapping] = useState<any>(null);

  const canManage = hasPermission(APN_PERMISSIONS.LICENSES_MANAGE);
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  // Synchronize with the Product Mappings registry using index-aligned query
  const { data: mappings, loading: loadingMappings, error: errorMappings } = useQueryMesh<ProductLicenseMapping>('product_mappings');
  
  // Resolving existing packages and services for linking with index alignment
  const { data: packages } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'PACKAGES'),
    where('isDeleted', '==', false),
    where('status', '==', 'published')
  ]);
  
  const { data: services } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('isDeleted', '==', false),
    where('status', '==', 'published')
  ]);

  const [form, setForm] = useState({
    id: '',
    businessOsProductId: '',
    licensePlatformProductId: '',
    productName: '',
    licenseRequired: true,
    defaultLicenseType: 'monthly' as LicenseType,
    defaultPlan: 'PRO',
    allowedLicenseTypes: ['monthly', 'yearly'] as LicenseType[],
    active: true,
    supportDurationMonths: 12,
    updatesDurationMonths: 12
  });

  const handleOpenDialog = (mapping: any = null) => {
    if (!canManage) return;
    if (mapping) {
      setSelectedMapping(mapping);
      setForm({
        id: mapping.id,
        businessOsProductId: mapping.businessOsProductId || '',
        licensePlatformProductId: mapping.licensePlatformProductId || '',
        productName: mapping.productName || '',
        licenseRequired: mapping.licenseRequired ?? true,
        defaultLicenseType: mapping.defaultLicenseType || 'monthly',
        defaultPlan: mapping.defaultPlan || 'PRO',
        allowedLicenseTypes: mapping.allowedLicenseTypes || ['monthly', 'yearly'],
        active: mapping.active ?? true,
        supportDurationMonths: mapping.supportDurationMonths || 12,
        updatesDurationMonths: mapping.updatesDurationMonths || 12
      });
    } else {
      setSelectedMapping(null);
      setForm({
        id: '', businessOsProductId: '', licensePlatformProductId: '', productName: '',
        licenseRequired: true, defaultLicenseType: 'monthly', defaultPlan: 'PRO',
        allowedLicenseTypes: ['monthly', 'yearly'], active: true,
        supportDurationMonths: 12, updatesDurationMonths: 12
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user || !canManage) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeLicenseMapping(user.uid, form);
      if (result.success) {
        toast({ title: "Registry Node Stabilized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!canManage) return;
    if (!confirm('Executive purge request. Permanent asset removal?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeLicenseMapping(user!.uid, id);
      if (result.success) toast({ title: "Node Purged" });
    } finally {
      setIsProcessing(null);
    }
  };

  const toggleLicenseType = (type: LicenseType) => {
    const current = form.allowedLicenseTypes || [];
    const updated = current.includes(type) ? current.filter(t => t !== type) : [...current, type];
    setForm({ ...form, allowedLicenseTypes: updated });
  };

  const filteredMappings = useMemo(() => {
    return mappings.filter(m => 
      m.productName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      m.businessOsProductId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [mappings, searchQuery]);

  // --- DIAGNOSTIC HELPERS ---
  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
  };

  const copyErrorToClipboard = (error: any) => {
    if (!error) return;
    const payload = JSON.stringify({
      code: error.code || 'FIRESTORE_EXCEPTION',
      message: error.message,
      timestamp: new Date().toISOString()
    }, null, 2);
    navigator.clipboard.writeText(payload);
    toast({ title: "Diagnostics Copied" });
  };

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const indexUrl = extractIndexUrl(error);
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => copyErrorToClipboard(error)}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            License Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate mappings between local products and the APN License Platform.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => handleOpenDialog()} className="gap-2 h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
            <Plus className="w-5 h-5" /> Initialize Mapping
          </Button>
        )}
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Product Registry..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {loadingMappings ? (
          <div className="col-span-full py-24 flex justify-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
        ) : errorMappings ? (
          <div className="col-span-full py-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
            <div className="space-y-2">
              <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
              <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing mapping discovery.</p>
            </div>
            {renderDiagnosticPanel(errorMappings)}
            <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
              <RotateCcw className="w-4 h-4" /> Retry Handshake
            </Button>
          </div>
        ) : filteredMappings.length === 0 ? (
          <div className="col-span-full">
            <EmptyState icon={ShieldCheck} title="Registry Quiescent" description="No license mappings have been clinically stabilized yet." />
          </div>
        ) : (
          filteredMappings.map((mapping) => (
            <Card key={mapping.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative border-l-4 border-primary">
               <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                  <div className="space-y-1">
                     <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px]">PLATFORM NODE</Badge>
                        <StatusIndicator status={mapping.active ? 'success' : 'pending'} label={mapping.active ? 'ACTIVE' : 'IDLE'} showDot={true} />
                     </div>
                     <CardTitle className="text-3xl font-black tracking-tight mt-2">{mapping.productName}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                     <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(mapping)} className="h-10 w-10 rounded-xl border border-border/50"><Edit3 className="w-4 h-4" /></Button>
                  </div>
               </CardHeader>
               <CardContent className="p-10 pt-0 space-y-8">
                  <div className="grid grid-cols-2 gap-8">
                     <div className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Local Ecosystem ID</p>
                        <div className="flex items-center gap-2 font-bold text-xs truncate">
                           <Database className="w-3.5 h-3.5 text-primary opacity-40" /> {mapping.businessOsProductId}
                        </div>
                     </div>
                     <div className="space-y-1.5 text-right">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Platform Product ID</p>
                        <div className="flex items-center justify-end gap-2 font-bold text-xs truncate">
                           <Zap className="w-3.5 h-3.5 text-accent" /> {mapping.licensePlatformProductId}
                        </div>
                     </div>
                  </div>

                  <div className="pt-8 border-t border-border/10 flex flex-wrap gap-2">
                     {mapping.allowedLicenseTypes?.map(type => (
                       <Badge key={type} variant="secondary" className="text-[7px] font-black uppercase px-2.5 h-5">{type.replace('_', ' ')}</Badge>
                     ))}
                     <Badge variant="outline" className="ml-auto text-[7px] font-black border-primary/20 text-primary uppercase">{mapping.defaultPlan} PLAN</Badge>
                  </div>
               </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Mapping Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <ShieldCheck className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Mapping Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define technical linkages between the Business OS and License Platform.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Display Name</Label>
                   <Input placeholder="e.g. Professional V8 Mesh" value={form.productName} onChange={e => setForm({...form, productName: e.target.value})} className="h-12 rounded-xl font-bold" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Local Product Node</Label>
                      <Select value={form.businessOsProductId} onValueChange={v => setForm({...form, businessOsProductId: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Local Item" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectGroup>
                               <SelectLabel>Packages</SelectLabel>
                               {packages.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                            </SelectGroup>
                            <SelectSeparator />
                            <SelectGroup>
                               <SelectLabel>Services</SelectLabel>
                               {services.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
                            </SelectGroup>
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Platform Product ID</Label>
                      <Input placeholder="e.g. lp-pro-mesh" value={form.licensePlatformProductId} onChange={e => setForm({...form, licensePlatformProductId: e.target.value})} className="h-12 rounded-xl font-mono text-xs" />
                   </div>
                </div>
             </div>

             <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Zap className="w-4 h-4" /> License Model Mesh</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Default Model</Label>
                      <Select value={form.defaultLicenseType} onValueChange={(v: any) => setForm({...form, defaultLicenseType: v})}>
                         <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {LICENSE_TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Default Plan Rank</Label>
                      <Input placeholder="e.g. PRO" value={form.defaultPlan} onChange={e => setForm({...form, defaultPlan: e.target.value})} className="h-11 rounded-xl bg-background" />
                   </div>
                </div>

                <div className="space-y-3">
                   <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Permitted Models</Label>
                   <div className="flex flex-wrap gap-2">
                      {LICENSE_TYPES.map(type => (
                        <Badge 
                          key={type.id} 
                          onClick={() => toggleLicenseType(type.id)}
                          variant={form.allowedLicenseTypes.includes(type.id) ? 'default' : 'outline'}
                          className="cursor-pointer px-4 py-2 rounded-xl font-black text-[8px] border-primary/20"
                        >
                           {type.label.toUpperCase()}
                        </Badge>
                      ))}
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Support Terminus (Months)</Label>
                   <Input type="number" value={form.supportDurationMonths} onChange={e => setForm({...form, supportDurationMonths: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Update Eligibility (Months)</Label>
                   <Input type="number" value={form.updatesDurationMonths} onChange={e => setForm({...form, updatesDurationMonths: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
                </div>
             </div>

             <div className="flex items-center justify-between p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                <div className="space-y-0.5">
                   <Label className="text-[10px] font-black uppercase tracking-widest">Active Enforcement</Label>
                   <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable this mapping in the live financial mesh.</p>
                </div>
                <Switch checked={form.active} onCheckedChange={c => setForm({...form, active: c})} />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12">Abort</Button>
             {selectedMapping && (
                <Button variant="destructive" onClick={() => handlePurge(selectedMapping.id)} disabled={isProcessing !== null} className="rounded-xl h-12 gap-2 font-black uppercase text-[10px] tracking-widest">
                   <Trash2 className="w-4 h-4" /> Purge Mapping
                </Button>
             )}
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.productName || !form.businessOsProductId} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Registry
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
