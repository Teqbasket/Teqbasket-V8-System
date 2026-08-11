
'use client';

import React, { useState } from 'react';
import { 
  Globe, 
  Plus, 
  Search, 
  Filter, 
  ShieldCheck, 
  Clock, 
  Loader2, 
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Server,
  CreditCard,
  Target,
  MoreVertical,
  Activity,
  Briefcase,
  Users,
  Layers,
  Lock,
  Zap,
  Layout,
  RefreshCcw,
  Wifi,
  ShieldAlert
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
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeDomainNode, purgeDomainNode } from '@/app/actions/domain-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

export default function WebsiteMonitorHub() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<any>(null);

  const { user } = useUser();
  const { toast } = useToast();

  const { data: domains, loading: loadingDomains } = useQueryMesh<any>('domains');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: clients } = useQueryMesh<any>('clients');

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

  const handleOpenDialog = (domain: any = null) => {
    if (domain) {
      setSelectedDomain(domain);
      setForm({
        domain: domain.domain || '',
        registrar: domain.registrar || '',
        purchaseDate: domain.purchaseDate ? format(domain.purchaseDate.toDate(), 'yyyy-MM-dd') : '',
        expiryDate: domain.expiryDate ? format(domain.expiryDate.toDate(), 'yyyy-MM-dd') : '',
        renewalPrice: domain.renewalPrice?.toString() || '',
        autoRenew: domain.autoRenew ?? true,
        hostingProvider: domain.hostingProvider || '',
        hostingExpiry: domain.hostingExpiry ? format(domain.hostingExpiry.toDate(), 'yyyy-MM-dd') : '',
        projectId: domain.projectId || '',
        clientId: domain.clientId || '',
        productionUrl: domain.productionUrl || '',
        monitoringStatus: domain.monitoringStatus || 'ACTIVE',
        sslMetadata: {
          provider: domain.sslMetadata?.provider || '',
          expiry: domain.sslMetadata?.expiry ? format(domain.sslMetadata.expiry.toDate(), 'yyyy-MM-dd') : '',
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

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeDomainNode(user.uid, {
        ...form,
        id: selectedDomain?.id
      });
      if (result.success) {
        toast({ title: "Registry Stabilized", description: `Domain node ${form.domain} synchronized.` });
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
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
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!user) return;
    setIsProcessing(id);
    try {
      const result = await purgeDomainNode(user.uid, id);
      if (result.success) {
        toast({ title: "Asset Purged", description: "The domain node has been removed from the registry." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const filteredDomains = domains.filter((d: any) => 
    d.domain.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Infrastructure Monitor
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Central command node for corporate domains, production endpoints, and asset lifecycles.
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2 h-14 rounded-2xl shadow-2xl">
          <Plus className="w-5 h-5" /> Initialize Domain Node
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card className="border-none glass-card p-8 bg-primary text-primary-foreground">
            <Globe className="w-8 h-8 mb-6 opacity-60" />
            <p className="text-4xl font-black tracking-tighter">{domains.length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Managed Domain Assets</p>
         </Card>
         <Card className="border-none glass-card p-8">
            <ShieldCheck className="w-8 h-8 mb-6 text-green-500" />
            <p className="text-4xl font-black tracking-tighter">100%</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">SSL Coverage Mesh</p>
         </Card>
         <Card className="border-none glass-card p-8">
            <Activity className="w-8 h-8 mb-6 text-accent" />
            <p className="text-4xl font-black tracking-tighter">99.98%</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Aggregated Uptime</p>
         </Card>
         <Card className="border-none glass-card p-8">
            <Clock className="w-8 h-8 mb-6 text-orange-500" />
            <p className="text-4xl font-black tracking-tighter">
               {domains.filter((d: any) => d.expiryDate && differenceInDays(d.expiryDate.toDate(), new Date()) < 30).length}
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Critical Expiry Nodes</p>
         </Card>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Asset Mesh..." 
            className="pl-12 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
           <Button variant="outline" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
              <Filter className="w-4 h-4" /> Filter Infrastructure
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loadingDomains ? (
          <div className="flex justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : filteredDomains.length === 0 ? (
          <EmptyState icon={Globe} title="Infrastructure Empty" description="No digital domain assets have been stabilized in the registry." />
        ) : (
          filteredDomains.map((item: any) => {
            const daysLeft = item.expiryDate ? differenceInDays(item.expiryDate.toDate(), new Date()) : 365;
            const isCritical = daysLeft < 30;
            const clientNode = clients.find((c: any) => c.id === item.clientId);
            
            const telemetry = item.monitoringTelemetry;
            const isUp = telemetry?.status === 'UP';
            const isDown = telemetry?.status === 'DOWN';

            return (
              <Card key={item.id} className={cn(
                "border-none glass-card group hover:bg-secondary/5 transition-all overflow-hidden",
                isCritical && "border-l-4 border-orange-500",
                isDown && "border-l-4 border-destructive"
              )}>
                <CardContent className="p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-8 flex-1 min-w-0">
                    <div className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center border transition-all duration-500",
                      isDown ? "bg-destructive/10 border-destructive/20 text-destructive" :
                      isCritical ? "bg-orange-500/10 border-orange-500/20 text-orange-500" : 
                      "bg-primary/5 border-primary/10 text-primary group-hover:scale-110"
                    )}>
                      {isDown ? <ShieldAlert className="w-8 h-8" /> : <Globe className="w-8 h-8" />}
                    </div>
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors truncate">{item.domain}</h3>
                        <Badge variant="outline" className="font-mono text-[8px] opacity-60">{item.displayId}</Badge>
                        <StatusIndicator 
                          status={isUp ? 'success' : isDown ? 'error' : 'pending'} 
                          label={telemetry?.status || 'INITIALIZING'} 
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        <span className="flex items-center gap-2"><Server className="w-3.5 h-3.5" /> {item.hostingProvider}</span>
                        <span className="flex items-center gap-2 text-primary/80"><Briefcase className="w-3.5 h-3.5" /> {clientNode?.company || 'Internal Asset'}</span>
                        {telemetry?.lastLatency && (
                          <span className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-accent" /> {telemetry.lastLatency}ms</span>
                        )}
                        {telemetry?.sslValid !== undefined && (
                          <span className={cn("flex items-center gap-2", telemetry.sslValid ? "text-green-500" : "text-destructive")}>
                            <Lock className="w-3.5 h-3.5" /> SSL {telemetry.sslValid ? 'Verified' : 'Invalid'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-12 shrink-0">
                    <div className="text-center space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">HTTP Status</p>
                      <p className={cn("text-sm font-bold", isUp ? "text-green-500" : isDown ? "text-destructive" : "")}>
                        {telemetry?.lastResponseCode || '---'}
                      </p>
                    </div>
                    <div className="text-center space-y-1">
                      <p className={cn("text-[9px] font-black uppercase tracking-[0.2em]", isCritical ? "text-orange-500" : "text-muted-foreground")}>Domain Terminus</p>
                      <p className={cn("text-sm font-black", isCritical ? "text-orange-600" : "")}>{item.expiryDate ? format(item.expiryDate.toDate(), 'MMM dd, yyyy') : 'N/A'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleScan(item.id)} 
                        disabled={isProcessing === item.id}
                        className="rounded-xl h-11 w-11 hover:bg-primary/10"
                        title="Forensic Scan"
                       >
                          {isProcessing === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5 text-primary" />}
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => window.open(item.productionUrl, '_blank')} className="rounded-xl h-11 w-11"><ExternalLink className="w-5 h-5" /></Button>
                       <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(item)} className="rounded-xl h-11 w-11"><Edit3 className="w-5 h-5" /></Button>
                       <Button variant="ghost" size="icon" onClick={() => handlePurge(item.id)} disabled={isProcessing === item.id} className="rounded-xl h-11 w-11 hover:text-destructive">
                          {isProcessing === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                       </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Domain Stabilization Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
               <Globe className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedDomain ? 'Synchronize Asset' : 'Initialize Domain Asset'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate digital infrastructure and ownership parameters within the DevOps mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Asset Domain</Label>
                      <Input placeholder="example.com" value={form.domain} onChange={e => setForm({...form, domain: e.target.value})} className="h-12 text-lg font-bold" />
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
                         <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Client" /></SelectTrigger>
                         <SelectContent>
                            {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Link</Label>
                      <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                         <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Project" /></SelectTrigger>
                         <SelectContent>
                            {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Hosting & SSL Intelligence</h4>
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
                   <p className="text-[10px] font-black uppercase tracking-widest">Security Protocol Notice</p>
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                  Registrar passwords and executive secrets are clinically prohibited from this registry. Please utilize the designated corporate vault for credential management.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.domain} className="px-12 shadow-2xl">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                {selectedDomain ? 'Synchronize Asset' : 'Stabilize Node'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
