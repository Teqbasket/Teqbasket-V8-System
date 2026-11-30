'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Globe, 
  Plus, 
  Search, 
  ShieldCheck, 
  Clock, 
  Loader2, 
  ExternalLink,
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertTriangle,
  Server, 
  Activity, 
  Briefcase, 
  Zap, 
  RefreshCcw, 
  ShieldAlert, 
  AlertCircle, 
  TrendingUp, 
  X, 
  ChevronRight, 
  CreditCard, 
  FilePlus2, 
  MoreVertical, 
  Users, 
  SendHorizontal, 
  ArrowLeft, 
  Terminal, 
  Copy, 
  RotateCcw, 
  Monitor, 
  Smartphone, 
  Gauge, 
  Database, 
  SearchCode, 
  Save, 
  Filter, 
  ArrowUpRight,
  DollarSign,
  Code
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { stabilizeDomainNode, purgeDomainNode } from '@/app/actions/domain-management';
import { initializeRenewalInvoice } from '@/app/actions/finance';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, differenceInDays, addMonths, isBefore } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { where, orderBy } from 'firebase/firestore';

export default function WebsiteMonitorHub() {
  const [mounted, setMounted] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRenewalDialogOpen, setIsRenewalDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<any>(null);

  const router = useRouter();
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const domainConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (isClient) base.unshift(where('clientId', '==', user.uid));
    return base;
  }, [user?.uid, isClient, permissionsLoaded]);

  const { data: domains, loading: loadingDomains, error: queryError } = useQueryMesh<any>('domains', domainConstraints, 50, permissionsLoaded && mounted);
  const { data: projects } = useFetchMesh<any>('projects', [], 100, permissionsLoaded && mounted);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember && mounted);

  const [form, setForm] = useState({
    domain: '', 
    registrar: '', 
    purchaseDate: '', 
    expiryDate: '', 
    renewalPrice: '', 
    autoRenew: true, 
    hostingProvider: '', 
    hostingExpiry: '', 
    projectId: '', 
    clientId: '', 
    productionUrl: '', 
    monitoringStatus: 'ACTIVE' as any, 
    sslMetadata: { provider: '', expiry: '', type: 'DV' }
  });

  const [renewalForm, setRenewalForm] = useState({ 
    type: 'DOMAIN' as 'DOMAIN' | 'HOSTING' | 'MAINTENANCE', 
    amount: '', 
    description: '' 
  });

  const telemetry = useMemo(() => {
    if (!mounted) return { healthy: 0, warning: 0, critical: 0, down: 0, total: 0 };
    const total = domains.length;
    const down = domains.filter(d => d.monitoringTelemetry?.status === 'DOWN').length;
    const critical = domains.filter(d => (d.monitoringTelemetry?.status === 'DEGRADED') || (d.monitoringTelemetry?.sslValid === false)).length;
    const warning = domains.filter(d => {
      const expTarget = d.expiryDate?.toDate ? d.expiryDate.toDate() : (d.expiryDate ? new Date(d.expiryDate) : null);
      const days = expTarget ? differenceInDays(expTarget, new Date()) : 100;
      return (days > 0 && days < 30);
    }).length;
    
    return { 
      healthy: Math.max(0, total - down - critical - warning), 
      warning, 
      critical, 
      down, 
      total 
    };
  }, [domains, mounted]);

  const handleOpenDialog = (domain: any = null) => {
    if (domain) {
      setSelectedDomain(domain);
      setForm({
        domain: domain.domain || '', 
        registrar: domain.registrar || '',
        purchaseDate: domain.purchaseDate ? format(domain.purchaseDate.toDate ? domain.purchaseDate.toDate() : new Date(domain.purchaseDate), 'yyyy-MM-dd') : '',
        expiryDate: domain.expiryDate ? format(domain.expiryDate.toDate ? domain.expiryDate.toDate() : new Date(domain.expiryDate), 'yyyy-MM-dd') : '',
        renewalPrice: domain.renewalPrice?.toString() || '', 
        autoRenew: domain.autoRenew ?? true, 
        hostingProvider: domain.hostingProvider || '',
        hostingExpiry: domain.hostingExpiry ? format(domain.hostingExpiry.toDate ? domain.hostingExpiry.toDate() : new Date(domain.hostingExpiry), 'yyyy-MM-dd') : '',
        projectId: domain.projectId || '', 
        clientId: domain.clientId || '', 
        productionUrl: domain.productionUrl || '', 
        monitoringStatus: domain.monitoringStatus || 'ACTIVE',
        sslMetadata: { 
          provider: domain.sslMetadata?.provider || '', 
          expiry: domain.sslMetadata?.expiry ? format(domain.sslMetadata.expiry.toDate ? domain.sslMetadata.expiry.toDate() : new Date(domain.sslMetadata.expiry), 'yyyy-MM-dd') : '', 
          type: domain.sslMetadata?.type || 'DV' 
        }
      });
    } else {
      setSelectedDomain(null);
      setForm({ 
        domain: '', registrar: '', purchaseDate: '', expiryDate: '', renewalPrice: '', autoRenew: true, hostingProvider: '', hostingExpiry: '', 
        projectId: '', clientId: '', productionUrl: '', monitoringStatus: 'ACTIVE', 
        sslMetadata: { provider: '', expiry: '', type: 'DV' } 
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const res = await stabilizeDomainNode(form);
      if (res.success) {
        toast({ title: "Registry Stabilized", description: "Infrastructure node updated." });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Refused", description: res.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScan = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await fetch('/api/monitoring/scan', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ domainId: id }) 
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "Forensic Scan Stabilized" });
      } else {
        toast({ variant: "destructive", title: "Scan Failed", description: data.error });
      }
    } finally { 
      setIsProcessing(false); 
    }
  };

  const handleInitializeRenewal = async () => {
    if (!selectedDomain || !user) return;
    setIsProcessing('renewal');
    try {
      const res = await initializeRenewalInvoice({
        domainId: selectedDomain.id,
        clientId: selectedDomain.clientId,
        amount: parseFloat(renewalForm.amount),
        description: renewalForm.description,
        type: renewalForm.type
      });
      if (res.success) {
        toast({ title: "Renewal Initialized", description: `Invoice ${res.displayId} propagated.` });
        setIsRenewalDialogOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Permanent registry removal?')) return;
    setIsProcessing(id);
    try {
      const res = await purgeDomainNode(id);
      if (res.success) toast({ title: "Node Purged" });
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredDomains = domains.filter((d: any) => 
    d.domain?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto animate-fade-in-up">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] rounded-xl h-11 px-6">Create Required Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase"><Copy className="w-4 h-4" /> Copy Error Details</Button>
        </div>
      </div>
    );
  };

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4 opacity-40">
         <Loader2 className="w-12 h-12 animate-spin text-primary" />
         <p className="text-[10px] font-black uppercase tracking-widest">Initializing...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back</button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">DevOps Command</h1>
          <p className="text-muted-foreground text-lg font-medium">Orchestrate infrastructure health and asset lifecycles.</p>
        </div>
        {!isClient && (
          <Button onClick={() => handleOpenDialog()} className="gap-3 h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
            <Plus className="w-5 h-5" /> Initialize Domain Node
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-primary">
            <Globe className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{telemetry.total}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Managed Nodes</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-green-500 bg-green-500/5">
            <CheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter text-green-600">{telemetry.healthy}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Verified Up</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-orange-500 bg-orange-500/5">
            <AlertTriangle className="w-8 h-8 text-orange-500 mb-6 animate-pulse" />
            <p className="text-4xl font-black tracking-tighter text-orange-600">{telemetry.warning}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Attention Required</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-destructive bg-destructive/5">
            <ShieldAlert className="w-8 h-8 text-destructive mb-6 animate-pulse" />
            <p className="text-4xl font-black tracking-tighter text-destructive">{telemetry.down}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Connection Failures</p>
         </Card>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Query domain or registry ID..." 
              className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
             <Badge variant="outline" className="px-4 py-1.5 font-black uppercase text-[10px] tracking-widest bg-secondary/20">Registry: Production Mesh</Badge>
          </div>
        </div>
      </Card>

      {loadingDomains ? (
        <div className="flex flex-col items-center justify-center p-24 gap-4 opacity-40">
           <Loader2 className="w-12 h-12 animate-spin text-primary" />
           <p className="text-[10px] font-black uppercase tracking-widest">Syncing Nodes...</p>
        </div>
      ) : queryError ? (
        <div className="py-24 text-center">
           <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
           <h3 className="text-xl font-black uppercase tracking-tight text-destructive">Registry Sync Interrupted</h3>
           {renderDiagnosticPanel(queryError)}
        </div>
      ) : filteredDomains.length === 0 ? (
        <EmptyState icon={Globe} title="Registry Quiescent" description="No domain nodes resolved." />
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredDomains.map((item: any, idx: number) => {
             const lastChecked = item.monitoringTelemetry?.lastChecked;
             const expiry = item.expiryDate?.toDate ? item.expiryDate.toDate() : (item.expiryDate ? new Date(item.expiryDate) : null);
             const isOverdue = expiry && isBefore(expiry, addMonths(new Date(), 1));

             return (
               <Card key={item.id} className="border-none glass-card group hover:bg-primary/[0.02] transition-all overflow-hidden border-l-4 border-primary shadow-xl">
                 <CardContent className="p-8 flex flex-col xl:flex-row items-center justify-between gap-10">
                   <div className="flex items-center gap-8 flex-1 min-w-0">
                     <div className="relative">
                       <div className="w-16 h-16 rounded-[1.5rem] bg-primary/5 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                         <Globe className="w-8 h-8 text-primary" />
                       </div>
                       <div className="absolute -top-2 -right-2 bg-primary text-white text-[8px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-background">
                          {(idx + 1).toString().padStart(2, '0')}
                       </div>
                     </div>
                     <div className="min-w-0 space-y-1">
                       <h3 className="text-2xl font-black truncate uppercase leading-none">{item.domain}</h3>
                       <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase text-muted-foreground/60 tracking-widest">
                         <span>ID: {item.displayId}</span>
                         <span className="flex items-center gap-1.5"><StatusIndicator status={item.monitoringTelemetry?.status} label={item.monitoringTelemetry?.status || 'OFFLINE'} showDot={true} /></span>
                         {item.monitoringTelemetry?.lastResponseCode > 0 && (
                            <span className="flex items-center gap-1.5"><Code className="w-3 h-3" /> HTTP {item.monitoringTelemetry.lastResponseCode}</span>
                         )}
                         <span className="flex items-center gap-1.5"><Activity className="w-3 h-3" /> Latency: {item.monitoringTelemetry?.lastLatency || '--'}ms</span>
                         <span className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3" /> {lastChecked ? format(lastChecked.toDate ? lastChecked.toDate() : new Date(lastChecked), 'HH:mm:ss') : 'N/A'}
                         </span>
                       </div>
                       {item.monitoringTelemetry?.lastError && (
                         <p className="text-[9px] font-bold text-destructive/60 uppercase mt-2 animate-fade-in-up">
                            Anomaly: {item.monitoringTelemetry.lastError}
                         </p>
                       )}
                     </div>
                   </div>

                   <div className="flex flex-wrap items-center gap-8 shrink-0">
                      <div className="text-center w-24">
                         <p className="text-[8px] font-black uppercase opacity-40 mb-1">Registry End</p>
                         <p className={cn(
                           "text-xs font-bold",
                           isOverdue ? "text-destructive" : ""
                         )}>
                           {item.expiryDate ? format(item.expiryDate.toDate ? item.expiryDate.toDate() : new Date(item.expiryDate), 'MMM dd, yyyy') : '---'}
                         </p>
                      </div>
                      <div className="text-center w-24">
                         <p className="text-[8px] font-black uppercase opacity-40 mb-1">Hosting End</p>
                         <p className="text-xs font-bold">
                           {item.hostingExpiry ? format(item.hostingExpiry.toDate ? item.hostingExpiry.toDate() : new Date(item.hostingExpiry), 'MMM dd, yyyy') : '---'}
                         </p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                         variant="ghost" 
                         size="icon" 
                         onClick={() => handleScan(item.id)} 
                         disabled={isProcessing === item.id} 
                         className="rounded-xl h-12 w-12 border border-border/50 hover:bg-primary/5 hover:text-primary transition-all"
                         title="Run Manual Scan"
                        >
                          {isProcessing === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5" />}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                             <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50"><MoreVertical className="w-5 h-5" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                             <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2 opacity-60">Technical Ops</DropdownMenuLabel>
                             <DropdownMenuItem onClick={() => handleOpenDialog(item)} className="rounded-xl gap-3 font-bold text-xs"><Edit3 className="w-4 h-4" /> Edit Registry</DropdownMenuItem>
                             <DropdownMenuItem onClick={() => { setSelectedDomain(item); setIsRenewalDialogOpen(true); }} className="rounded-xl gap-3 font-bold text-xs text-primary"><FilePlus2 className="w-4 h-4" /> Trigger Renewal</DropdownMenuItem>
                             <DropdownMenuItem onClick={() => window.open(item.productionUrl || `https://${item.domain}`, '_blank')} className="rounded-xl gap-3 font-bold text-xs"><ExternalLink className="w-4 h-4" /> Visit Node</DropdownMenuItem>
                             <DropdownMenuSeparator className="bg-border/30" />
                             <DropdownMenuItem onClick={() => handlePurge(item.id)} className="rounded-xl gap-3 font-bold text-xs text-destructive"><Trash2 className="w-4 h-4" /> Purge from Mesh</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                   </div>
                 </CardContent>
               </Card>
             );
          })}
        </div>
      )}

      {/* --- DOMAIN ARCHITECT DIALOG --- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
           <DialogHeader className="space-y-4">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                    <Globe className="w-7 h-7 text-primary" />
                 </div>
                 <div>
                    <DialogTitle className="text-3xl font-black uppercase tracking-tight">Domain Architect</DialogTitle>
                    <DialogDescription className="text-sm font-medium">Orchestrate infrastructure metadata for clinical monitoring.</DialogDescription>
                 </div>
              </div>
           </DialogHeader>

           <div className="py-6 space-y-10 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Domain (FQDN)</Label>
                    <Input placeholder="e.g. apnwebworks.ca" value={form.domain} onChange={e => setForm({...form, domain: e.target.value})} className="h-12 rounded-xl font-bold" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Live Endpoint URL</Label>
                    <Input placeholder="https://..." value={form.productionUrl} onChange={e => setForm({...form, productionUrl: e.target.value})} className="h-12 rounded-xl font-mono text-xs" />
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/10 pb-2">Registry Mesh (Domain)</h4>
                    <div className="space-y-4">
                       <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Registrar</Label><Input value={form.registrar} onChange={e => setForm({...form, registrar: e.target.value})} className="h-10 bg-background" /></div>
                       <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Expiry Terminus</Label><Input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} className="h-10 bg-background" /></div>
                    </div>
                 </div>
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-accent border-b border-accent/10 pb-2">Hosting Mesh</h4>
                    <div className="space-y-4">
                       <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Provider</Label><Input value={form.hostingProvider} onChange={e => setForm({...form, hostingProvider: e.target.value})} className="h-10 bg-background" /></div>
                       <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">Hosting Terminus</Label><Input type="date" value={form.hostingExpiry} onChange={e => setForm({...form, hostingExpiry: e.target.value})} className="h-10 bg-background" /></div>
                    </div>
                 </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-border/10">
                 <h4 className="text-11px font-black uppercase tracking-[0.25em] text-primary flex items-center gap-2"><Zap className="w-4 h-4" /> Attribution Mesh</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60">Engagement Entity (Client)</Label>
                       <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select Client" /></SelectTrigger>
                          <SelectContent className="rounded-xl">{clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}</SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60">Mission Node (Project)</Label>
                       <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                          <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select Project" /></SelectTrigger>
                          <SelectContent className="rounded-xl">{projects.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
                       </Select>
                    </div>
                 </div>
              </div>

              <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-6">
                 <div className="flex items-center gap-3">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                    <p className="text-lg font-black uppercase tracking-tight">Security Handshake</p>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">SSL Provider</Label><Input value={form.sslMetadata.provider} onChange={e => setForm({...form, sslMetadata: {...form.sslMetadata, provider: e.target.value}})} className="h-11 bg-background" /></div>
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase opacity-60">SSL Terminus</Label><Input type="date" value={form.sslMetadata.expiry} onChange={e => setForm({...form, sslMetadata: {...form.sslMetadata, expiry: e.target.value}})} className="h-11 bg-background" /></div>
                 </div>
                 <div className="flex items-center justify-between pt-4 border-t border-primary/10">
                    <div className="space-y-0.5"><p className="text-[10px] font-black uppercase">Automated Monitoring</p><p className="text-[8px] font-medium text-muted-foreground uppercase">Enable clinical forensic heartbeat scanning.</p></div>
                    <Switch checked={form.monitoringStatus === 'ACTIVE'} onCheckedChange={c => setForm({...form, monitoringStatus: c ? 'ACTIVE' : 'INACTIVE'})} />
                 </div>
              </div>
           </div>

           <DialogFooter className="pt-8 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== false}>Abort</Button>
              <Button onClick={handleSave} disabled={isProcessing === 'save' || !form.domain} className="px-12 shadow-3xl h-12 rounded-xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />} Stabilize Node
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- RENEWAL PROTOCOL DIALOG --- */}
      <Dialog open={isRenewalDialogOpen} onOpenChange={setIsRenewalDialogOpen}>
        <DialogContent className="glass-card border-none max-lg rounded-[2.5rem] p-12 text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
           <DialogHeader className="space-y-6">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <RefreshCcw className="w-10 h-10 text-primary animate-spin-slow" />
              </div>
              <div className="space-y-2">
                 <DialogTitle className="text-3xl font-black uppercase tracking-tighter">Renewal Protocol</DialogTitle>
                 <DialogDescription className="text-lg font-medium">Initialize a capital stabilization node for {selectedDomain?.domain}.</DialogDescription>
              </div>
           </DialogHeader>

           <div className="py-8 space-y-6 text-left">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Renewal Type</Label>
                 <Select value={renewalForm.type} onValueChange={(v: any) => setRenewalForm({...renewalForm, type: v})}>
                    <SelectTrigger className="h-12 rounded-xl bg-secondary/10"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                       <SelectItem value="DOMAIN">DOMAIN REGISTRY</SelectItem>
                       <SelectItem value="HOSTING">HOSTING INFRASTRUCTURE</SelectItem>
                       <SelectItem value="MAINTENANCE">SYSTEM MAINTENANCE</SelectItem>
                    </SelectContent>
                 </Select>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Capital Value (Amount)</Label>
                 <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                    <Input type="number" value={renewalForm.amount} onChange={e => setRenewalForm({...renewalForm, amount: e.target.value})} className="h-12 pl-12 rounded-xl font-bold" />
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Invoice Narrative</Label>
                 <Textarea 
                    placeholder="e.g. Annual domain renewal for 2025 cycle..." 
                    value={renewalForm.description}
                    onChange={e => setRenewalForm({...renewalForm, description: e.target.value})}
                    className="min-h-[120px] rounded-3xl bg-secondary/5"
                 />
              </div>
           </div>

           <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setIsRenewalDialogOpen(false)} className="flex-1">Abort</Button>
              <Button onClick={handleInitializeRenewal} disabled={isProcessing === 'renewal' || !renewalForm.amount} className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 font-black uppercase text-xs tracking-widest">
                 {isProcessing === 'renewal' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FilePlus2 className="w-4 h-4 mr-2" />}
                 Dispatch Invoice
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.6em] px-4 leading-loose">
            APN BUSINESS OS • DEVOPS COMMAND CENTER • INFRASTRUCTURE MONITORING REGISTRY
         </p>
      </div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}