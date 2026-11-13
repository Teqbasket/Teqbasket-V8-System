'use client';

import React, { useState, useMemo, useRef } from 'react';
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
  Copy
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
import { format, differenceInDays } from 'date-fns';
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

/**
 * APN Website Monitor Hub - STABILIZED v1.7
 * Orchestrates clinical monitoring and asset stabilization.
 * Hardened with role-aware discovery to satisfy database security mesh.
 */
export default function WebsiteMonitorHub() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRenewalDialogOpen, setIsRenewalDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<any>(null);

  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isClient = profile?.roles?.includes('CLIENT');
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  // Ensure the query matches the database security mesh requirements.
  const domainConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    ];
    if (isClient) {
      base.unshift(where('clientId', '==', user.uid));
    }
    return base;
  }, [user?.uid, isClient, permissionsLoaded]);

  const { data: domains, loading: loadingDomains, error: queryError } = useQueryMesh<any>('domains', domainConstraints, 50, permissionsLoaded);
  const { data: projects } = useFetchMesh<any>('projects', domainConstraints, 50, permissionsLoaded);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && !isClient);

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
    sslMetadata: {
      provider: '',
      expiry: '',
      type: 'DV'
    }
  });

  const [renewalForm, setRenewalForm] = useState({
    type: 'DOMAIN' as 'DOMAIN' | 'HOSTING' | 'MAINTENANCE',
    amount: '',
    description: ''
  });

  const telemetry = useMemo(() => {
    const total = domains.length;
    const down = domains.filter(d => d.monitoringTelemetry?.status === 'DOWN').length;
    const critical = domains.filter(d => 
      (d.monitoringTelemetry?.status === 'DEGRADED') || 
      (d.monitoringTelemetry?.sslValid === false)
    ).length;
    const warning = domains.filter(d => {
      const expTarget = d.expiryDate?.toDate ? d.expiryDate.toDate() : (d.expiryDate ? new Date(d.expiryDate) : null);
      const days = expTarget ? differenceInDays(expTarget, new Date()) : 100;
      
      const sslTarget = d.sslMetadata?.expiry?.toDate ? d.sslMetadata.expiry.toDate() : (d.sslMetadata?.expiry ? new Date(d.sslMetadata.expiry) : null);
      const sslDays = sslTarget ? differenceInDays(sslTarget, new Date()) : 100;
      
      return (days > 0 && days < 30) || (sslDays > 0 && sslDays < 15);
    }).length;
    const healthy = Math.max(0, total - down - critical - warning);

    return { healthy, warning, critical, down, total };
  }, [domains]);

  const extractIndexUrl = (error: any): string | null => {
    if (!error?.message) return null;
    const match = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/);
    return match ? match[0] : null;
  };

  const copyErrorToClipboard = (error: any) => {
    if (!error) return;
    const payload = JSON.stringify({
      code: error.code || 'UNKNOWN',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    }, null, 2);
    
    navigator.clipboard.writeText(payload);
    toast({ title: "Diagnostics Copied", description: "Error node saved to clipboard." });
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
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{error.message}</p>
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

  const handleOpenDialog = (domain: any = null) => {
    if (domain) {
      setSelectedDomain(domain);
      setForm({
        domain: domain.domain || '',
        registrar: domain.registrar || '',
        purchaseDate: domain.purchaseDate ? (domain.purchaseDate.toDate ? format(domain.purchaseDate.toDate(), 'yyyy-MM-dd') : format(new Date(domain.purchaseDate), 'yyyy-MM-dd')) : '',
        expiryDate: domain.expiryDate ? (domain.expiryDate.toDate ? format(domain.expiryDate.toDate(), 'yyyy-MM-dd') : format(new Date(domain.expiryDate), 'yyyy-MM-dd')) : '',
        renewalPrice: domain.renewalPrice?.toString() || '',
        autoRenew: domain.autoRenew ?? true,
        hostingProvider: domain.hostingProvider || '',
        hostingExpiry: domain.hostingExpiry ? (domain.hostingExpiry.toDate ? format(domain.hostingExpiry.toDate(), 'yyyy-MM-dd') : format(new Date(domain.hostingExpiry), 'yyyy-MM-dd')) : '',
        projectId: domain.projectId || '',
        clientId: domain.clientId || '',
        productionUrl: domain.productionUrl || '',
        monitoringStatus: domain.monitoringStatus || 'ACTIVE',
        sslMetadata: {
          provider: domain.sslMetadata?.provider || '',
          expiry: domain.sslMetadata?.expiry ? (domain.sslMetadata.expiry.toDate ? format(domain.sslMetadata.expiry.toDate(), 'yyyy-MM-dd') : format(new Date(domain.sslMetadata.expiry), 'yyyy-MM-dd')) : '',
          type: domain.sslMetadata?.type || 'DV'
        }
      });
    } else {
      setSelectedDomain(null);
      setForm({
        domain: '', registrar: '', purchaseDate: '', expiryDate: '',
        renewalPrice: '', autoRenew: true, hostingProvider: '', hostingExpiry: '',
        projectId: '', clientId: '', productionUrl: '', monitoringStatus: 'ACTIVE',
        sslMetadata: { provider: '', expiry: '', type: 'DV' }
      });
    }
    setIsDialogOpen(true);
  };

  const handleOpenRenewal = (domain: any) => {
    setSelectedDomain(domain);
    setRenewalForm({
      type: 'DOMAIN',
      amount: domain.renewalPrice?.toString() || '25.00',
      description: `Domain Renewal: ${domain.domain}`
    });
    setIsRenewalDialogOpen(true);
  };

  const handleCreateRenewalInvoice = async () => {
    if (!user || !selectedDomain) return;
    setIsProcessing('renewal');
    try {
      const result = await initializeRenewalInvoice({
        domainId: selectedDomain.id,
        clientId: selectedDomain.clientId,
        type: renewalForm.type,
        amount: parseFloat(renewalForm.amount),
        description: renewalForm.description
      });

      if (result.success) {
        toast({ title: "Renewal Initialized", description: "Payment request node propagated to client portal." });
        setIsRenewalDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Propagation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    setIsProcessing('save');
    try {
      const result = await stabilizeDomainNode({
        ...form,
        id: selectedDomain?.id
      });
      if (result.success) {
        toast({ title: "Registry Stabilized", description: `Domain node ${form.domain} synchronized.` });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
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
        toast({ title: "Forensic Scan Stabilized", description: "Node telemetry updated in registry." });
      } else {
        toast({ variant: "destructive", title: "Scan Failed", description: data.error });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Engine Timeout" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Executive purge request. Permanent asset removal?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeDomainNode(id);
      if (result.success) {
        toast({ title: "Asset Purged", description: "The domain node has been removed from the registry." });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredDomains = domains.filter((d: any) => 
    d.domain?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            DevOps Command
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Real-time infrastructure pulse and digital asset lifecycle management.
          </p>
        </div>
        {!isClient && (
          <Button onClick={() => handleOpenDialog()} className="gap-2 h-14 rounded-2xl shadow-2xl">
            <Plus className="w-5 h-5" /> Initialize Domain Node
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-green-500 bg-green-500/5">
            <div className="flex justify-between items-start mb-6">
               <CheckCircle2 className="w-8 h-8 text-green-500" />
               <Badge variant="success" className="font-black">Optimal</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter text-green-600">{telemetry.healthy}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Healthy Nodes</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-orange-500 bg-orange-500/5">
            <div className="flex justify-between items-start mb-6">
               <AlertTriangle className="w-8 h-8 text-orange-500" />
               <Badge variant="warning" className="font-black">Action Required</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter text-orange-600">{telemetry.warning}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Warning Status</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-destructive bg-destructive/5">
            <div className="flex justify-between items-start mb-6">
               <ShieldAlert className="w-8 h-8 text-destructive" />
               <Badge variant="destructive" className="font-black">Critical Anomaly</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter text-destructive">{telemetry.critical}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Critical Failures</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-slate-900 dark:border-white bg-secondary/10">
            <div className="flex justify-between items-start mb-6">
               <ShieldAlert className="w-8 h-8 text-foreground" />
               <Badge variant="secondary" className="font-black">Offline</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter text-foreground">{telemetry.down}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Down Handshakes</p>
         </Card>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search infrastructure mesh..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loadingDomains ? (
          <div className="flex justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : queryError ? (
           <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] space-y-4 shadow-2xl">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <div>
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground mt-2">Database communication interrupted. Verifying registry boundaries...</p>
              </div>

              {renderDiagnosticPanel(queryError)}

              <Button variant="outline" className="mt-10 rounded-xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                <RefreshCcw className="w-4 h-4" /> Refresh Hub
              </Button>
           </div>
        ) : filteredDomains.length === 0 ? (
          <EmptyState icon={Globe} title="Registry Quiescent" description="No domain nodes have been clinically stabilized in the registry yet." />
        ) : (
          filteredDomains.map((item: any) => {
            const m = item.monitoringTelemetry || {};
            const clientNode = clients.find((c: any) => c.id === item.clientId);
            const projectNode = projects.find((p: any) => p.id === item.projectId);
            
            const expTarget = item.expiryDate?.toDate ? item.expiryDate.toDate() : (item.expiryDate ? new Date(item.expiryDate) : null);
            const daysLeft = expTarget ? differenceInDays(expTarget, new Date()) : 100;
            
            const sslTarget = item.sslMetadata?.expiry?.toDate ? item.sslMetadata.expiry.toDate() : (item.sslMetadata?.expiry ? new Date(item.sslMetadata.expiry) : null);
            const sslDays = sslTarget ? differenceInDays(sslTarget, new Date()) : 100;
            
            const isDown = m.status === 'DOWN';
            const isCritical = m.status === 'DEGRADED' || m.sslValid === false;
            const isWarning = (daysLeft > 0 && daysLeft < 30) || (sslDays > 0 && sslDays < 15);

            return (
              <Card key={item.id} className={cn(
                "border-none glass-card group hover:bg-secondary/5 transition-all overflow-hidden",
                isDown && "border-l-4 border-destructive",
                isCritical && "border-l-4 border-red-500",
                isWarning && "border-l-4 border-orange-500",
                !isDown && !isCritical && !isWarning && "border-l-4 border-green-500"
              )}>
                <CardContent className="p-8">
                  <div className="flex flex-col xl:flex-row gap-12">
                    <div className="flex items-center gap-8 flex-1 min-w-0">
                      <div className={cn(
                        "w-16 h-16 rounded-[1.5rem] flex items-center justify-center border shrink-0 transition-all duration-500",
                        isDown ? "bg-destructive/10 border-destructive/20 text-destructive" :
                        isCritical ? "bg-red-500/10 border-red-500/20 text-red-500" :
                        isWarning ? "bg-orange-500/10 border-orange-500/20 text-orange-500" :
                        "bg-green-500/5 border-green-500/20 text-green-500 group-hover:scale-110"
                      )}>
                        <Globe className="w-8 h-8" />
                      </div>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate uppercase leading-none">{item.domain}</h3>
                          <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{item.displayId}</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                           <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary" /> {clientNode?.company || 'Internal'}</span>
                           <span className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5 text-accent" /> {projectNode?.title || 'Standalone'}</span>
                           <span className="flex items-center gap-2"><Server className="w-3.5 h-3.5" /> {item.hostingProvider || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-12 shrink-0 border-l border-border/30 pl-12">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Uptime Pulse</p>
                          <div className="flex items-end gap-2">
                             <p className="text-xl font-black">{m.uptimeScore || 0}%</p>
                             <div className="h-1 w-12 bg-secondary/20 rounded-full overflow-hidden mb-1.5">
                                <div className="h-full bg-green-500" style={{ width: `${m.uptimeScore || 0}%` }} />
                             </div>
                          </div>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Lat. Telemetry</p>
                          <p className={cn("text-xl font-black", (m.lastLatency || 0) > 800 ? "text-orange-500" : "text-foreground")}>
                             {m.lastLatency ? `${m.lastLatency}ms` : '---'}
                          </p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">SSL Expiry</p>
                          <p className={cn("text-xs font-bold", sslDays < 15 ? "text-destructive" : "")}>
                             {item.sslMetadata?.expiry ? format(item.sslMetadata.expiry?.toDate ? item.sslMetadata.expiry.toDate() : new Date(item.sslMetadata.expiry), 'MMM dd, yyyy') : 'UNSET'}
                          </p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Domain Terminus</p>
                          <p className={cn("text-xs font-bold", daysLeft < 30 ? "text-orange-500" : "")}>
                             {item.expiryDate ? format(item.expiryDate?.toDate ? item.expiryDate.toDate() : new Date(item.expiryDate), 'MMM dd, yyyy') : 'UNSET'}
                          </p>
                       </div>
                    </div>

                    <div className="flex items-center gap-8 shrink-0 border-l border-border/30 pl-12">
                       <div className="space-y-1 text-right">
                          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Last Forensic Check</p>
                          <p className="text-[10px] font-bold">
                             {m.lastChecked?.toDate ? format(m.lastChecked.toDate(), 'HH:mm:ss O') : 'NEVER'}
                          </p>
                          <div className="flex justify-end mt-1">
                             <StatusIndicator status={isDown ? 'error' : isCritical ? 'error' : isWarning ? 'warning' : 'success'} label={m.status || 'OFFLINE'} />
                          </div>
                       </div>
                       <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleScan(item.id)} 
                            disabled={isProcessing === item.id}
                            className="rounded-xl h-12 w-12 hover:bg-primary/10 transition-all"
                            title="Trigger Forensic Scan"
                          >
                             {isProcessing === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5 text-primary" />}
                          </Button>
                          {!isClient && (
                            <DropdownMenu>
                               <DropdownMenuTrigger asChild>
                                 <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50"><MoreVertical className="w-5 h-5" /></Button>
                               </DropdownMenuTrigger>
                               <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                                  <DropdownMenuLabel className="text-xs font-black uppercase tracking-widest px-4 py-3">Node Ops</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => window.open(item.productionUrl, '_blank')} className="rounded-xl gap-3 font-bold px-4 py-2">
                                     <ExternalLink className="w-4 h-4" /> Open Endpoint
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleOpenRenewal(item)} className="rounded-xl gap-3 font-bold px-4 py-2 text-primary">
                                     <FilePlus2 className="w-4 h-4" /> Initialize Renewal
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleOpenDialog(item)} className="rounded-xl gap-3 font-bold px-4 py-2">
                                     <Edit3 className="w-4 h-4" /> Modify Registry
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className="bg-border/50" />
                                  <DropdownMenuItem onClick={() => handlePurge(item.id)} className="rounded-xl gap-3 font-bold px-4 py-2 text-destructive focus:text-destructive">
                                     <Trash2 className="w-4 h-4" /> Purge Asset
                                  </DropdownMenuItem>
                               </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                       </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Dialog open={isRenewalDialogOpen} onOpenChange={setIsRenewalDialogOpen}>
        <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <CreditCard className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Renewal Handshake</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Generate a secure payment request for infrastructure maintenance.</DialogDescription>
          </DialogHeader>

          <div className="py-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Renewal Category</Label>
                <Select value={renewalForm.type} onValueChange={(v: any) => setRenewalForm({...renewalForm, type: v, description: `${v === 'DOMAIN' ? 'Domain' : v === 'HOSTING' ? 'Hosting' : 'Service'} Renewal: ${selectedDomain?.domain}`})}>
                   <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      <SelectItem value="DOMAIN">Domain Registry Extension</SelectItem>
                      <SelectItem value="HOSTING">Hosting Terminus Renewal</SelectItem>
                      <SelectItem value="MAINTENANCE">Maintenance Cycle Stabilization</SelectItem>
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Stabilization Capital (Amount)</Label>
                <Input type="number" value={renewalForm.amount} onChange={e => setRenewalForm({...renewalForm, amount: e.target.value})} className="h-14 text-2xl font-black rounded-2xl" />
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Registry Line Item Narrative</Label>
                <Input value={renewalForm.description} onChange={e => setRenewalForm({...renewalForm, description: e.target.value})} />
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  Upon verified payment, the system will automatically advance the {renewalForm.type.toLowerCase()} expiry node by 1 year.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsRenewalDialogOpen(false)} disabled={isProcessing === 'renewal'}>Abort</Button>
             <Button onClick={handleCreateRenewalInvoice} disabled={isProcessing === 'renewal' || !renewalForm.amount} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary">
                {isProcessing === 'renewal' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <SendHorizontal className="w-4 h-4 mr-2" />}
                Dispatch Payment Request
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
               <Globe className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">{selectedDomain ? 'Synchronize Asset' : 'Initialize Domain Asset'}</DialogTitle>
            <DialogDescription className="text-lg font-medium text-muted-foreground">Orchestrate infrastructure and ownership parameters for the DevOps mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Asset Domain</Label>
                      <Input placeholder="example.com" value={form.domain} onChange={e => setForm({...form, domain: e.target.value})} className="h-12 text-lg font-bold rounded-xl" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Registrar</Label>
                      <Input placeholder="GoDaddy, Namecheap, etc." value={form.registrar} onChange={e => setForm({...form, registrar: e.target.value})} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Renewal Price</Label>
                         <Input type="number" placeholder="0.00" value={form.renewalPrice} onChange={e => setForm({...form, renewalPrice: e.target.value})} />
                      </div>
                      <div className="flex flex-col justify-center space-y-3 pt-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Auto-Renew Status</Label>
                         <Switch checked={form.autoRenew} onCheckedChange={c => setForm({...form, autoRenew: c})} />
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Purchase Date</Label>
                         <Input type="date" value={form.purchaseDate} onChange={e => setForm({...form, purchaseDate: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Expiry Date</Label>
                         <Input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Entity (Client)</Label>
                      <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Client" /></SelectTrigger>
                         <SelectContent>
                            {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link</Label>
                      <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Project" /></SelectTrigger>
                         <SelectContent>
                            {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">Hosting & SSL Intelligence</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Hosting Provider</Label>
                         <Input placeholder="AWS, Vercel, DigitalOcean" value={form.hostingProvider} onChange={e => setForm({...form, hostingProvider: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Hosting Expiry</Label>
                         <Input type="date" value={form.hostingExpiry} onChange={e => setForm({...form, hostingExpiry: e.target.value})} />
                      </div>
                   </div>
                   <div className="space-y-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">SSL Provider</Label>
                         <Input placeholder="Let's Encrypt, DigiCert" value={form.sslMetadata.provider} onChange={e => setForm({...form, sslMetadata: {...form.sslMetadata, provider: e.target.value}})} />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">SSL Expiry</Label>
                         <Input type="date" value={form.sslMetadata.expiry} onChange={e => setForm({...form, sslMetadata: {...form.sslMetadata, expiry: e.target.value}})} />
                      </div>
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production URL (Final Handshake)</Label>
                <Input placeholder="https://www.example.com" value={form.productionUrl} onChange={e => setForm({...form, productionUrl: e.target.value})} />
             </div>

             <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/50 space-y-4">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-5 h-5 text-primary" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary uppercase">Security Protocol Notice</p>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                  Sensitive registrar credentials and private keys are clinically prohibited from this registry. Please utilize the designated corporate vault for secret management.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.domain} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                {selectedDomain ? 'Synchronize Asset' : 'Stabilize Node'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
