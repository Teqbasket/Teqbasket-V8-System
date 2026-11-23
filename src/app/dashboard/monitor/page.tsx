'use client';

import React, { useState, useMemo } from 'react';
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
  RotateCcw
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
 * APN Website Monitor Hub - STABILIZED v1.8
 * Orchestrates clinical monitoring and asset stabilization.
 * Hardened with diagnostic reporting and index alignment.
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

  const domainConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)];
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (isClient) base.unshift(where('clientId', '==', user.uid));
    return base;
  }, [user?.uid, isClient, permissionsLoaded]);

  const { data: domains, loading: loadingDomains, error: queryError } = useQueryMesh<any>('domains', domainConstraints, 50, permissionsLoaded);
  const { data: projects } = useFetchMesh<any>('projects', domainConstraints, 50, permissionsLoaded);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && !isClient);

  const [form, setForm] = useState({
    domain: '', registrar: '', purchaseDate: '', expiryDate: '', renewalPrice: '', autoRenew: true, hostingProvider: '', hostingExpiry: '', projectId: '', clientId: '', productionUrl: '', monitoringStatus: 'ACTIVE' as any, sslMetadata: { provider: '', expiry: '', type: 'DV' }
  });

  const [renewalForm, setRenewalForm] = useState({ type: 'DOMAIN' as 'DOMAIN' | 'HOSTING' | 'MAINTENANCE', amount: '', description: '' });

  const telemetry = useMemo(() => {
    const total = domains.length;
    const down = domains.filter(d => d.monitoringTelemetry?.status === 'DOWN').length;
    const critical = domains.filter(d => (d.monitoringTelemetry?.status === 'DEGRADED') || (d.monitoringTelemetry?.sslValid === false)).length;
    const warning = domains.filter(d => {
      const expTarget = d.expiryDate?.toDate ? d.expiryDate.toDate() : (d.expiryDate ? new Date(d.expiryDate) : null);
      const days = expTarget ? differenceInDays(expTarget, new Date()) : 100;
      return (days > 0 && days < 30);
    }).length;
    return { healthy: Math.max(0, total - down - critical - warning), warning, critical, down, total };
  }, [domains]);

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
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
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

  const handleOpenDialog = (domain: any = null) => {
    if (domain) {
      setSelectedDomain(domain);
      setForm({
        domain: domain.domain || '', registrar: domain.registrar || '',
        purchaseDate: domain.purchaseDate ? format(domain.purchaseDate.toDate ? domain.purchaseDate.toDate() : new Date(domain.purchaseDate), 'yyyy-MM-dd') : '',
        expiryDate: domain.expiryDate ? format(domain.expiryDate.toDate ? domain.expiryDate.toDate() : new Date(domain.expiryDate), 'yyyy-MM-dd') : '',
        renewalPrice: domain.renewalPrice?.toString() || '', autoRenew: domain.autoRenew ?? true, hostingProvider: domain.hostingProvider || '',
        hostingExpiry: domain.hostingExpiry ? format(domain.hostingExpiry.toDate ? domain.hostingExpiry.toDate() : new Date(domain.hostingExpiry), 'yyyy-MM-dd') : '',
        projectId: domain.projectId || '', clientId: domain.clientId || '', productionUrl: domain.productionUrl || '', monitoringStatus: domain.monitoringStatus || 'ACTIVE',
        sslMetadata: { provider: domain.sslMetadata?.provider || '', expiry: domain.sslMetadata?.expiry ? format(domain.sslMetadata.expiry.toDate ? domain.sslMetadata.expiry.toDate() : new Date(domain.sslMetadata.expiry), 'yyyy-MM-dd') : '', type: domain.sslMetadata?.type || 'DV' }
      });
    } else {
      setSelectedDomain(null);
      setForm({ domain: '', registrar: '', purchaseDate: '', expiryDate: '', renewalPrice: '', autoRenew: true, hostingProvider: '', hostingExpiry: '', projectId: '', clientId: '', productionUrl: '', monitoringStatus: 'ACTIVE', sslMetadata: { provider: '', expiry: '', type: 'DV' } });
    }
    setIsDialogOpen(true);
  };

  const handleScan = async (id: string) => {
    setIsProcessing(id);
    try {
      const res = await fetch('/api/monitoring/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ domainId: id }) });
      const data = await res.json();
      if (data.success) toast({ title: "Forensic Scan Stabilized" });
      else toast({ variant: "destructive", title: "Scan Failed", description: data.error });
    } finally { setIsProcessing(false); }
  };

  const filteredDomains = domains.filter((d: any) => d.domain?.toLowerCase().includes(searchQuery.toLowerCase()) || d.displayId?.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground group"><ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back</button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">DevOps Command</h1>
        </div>
        {!isClient && <Button onClick={() => handleOpenDialog()} className="gap-2 h-14 rounded-2xl shadow-2xl"><Plus className="w-5 h-5" /> Initialize Domain Node</Button>}
      </div>

      {loadingDomains ? (
        <div className="flex justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : queryError ? (
         <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] space-y-4 shadow-2xl">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <div className="space-y-2">
              <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
              <p className="text-xs font-medium text-muted-foreground mt-2">A technical anomaly is preventing infrastructure resolution.</p>
            </div>
            {renderDiagnosticPanel(queryError)}
            <Button variant="outline" className="mt-10 rounded-xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}><RotateCcw className="w-4 h-4" /> Retry Handshake</Button>
         </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredDomains.length === 0 ? (
            <EmptyState icon={Globe} title="Registry Quiescent" description="No domain nodes resolved." />
          ) : (
            filteredDomains.map((item: any) => (
              <Card key={item.id} className="border-none glass-card group hover:bg-secondary/5 transition-all overflow-hidden border-l-4 border-primary">
                <CardContent className="p-8 flex flex-col xl:flex-row items-center justify-between gap-12">
                  <div className="flex items-center gap-8 flex-1 min-w-0">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-primary/5 flex items-center justify-center border shrink-0"><Globe className="w-8 h-8 text-primary" /></div>
                    <div className="min-w-0"><h3 className="text-2xl font-black truncate uppercase leading-none">{item.domain}</h3><div className="flex items-center gap-4 mt-2 text-[10px] font-black uppercase text-muted-foreground/60"><span>ID: {item.displayId}</span><span>Status: <StatusIndicator status={item.monitoringTelemetry?.status} label={item.monitoringTelemetry?.status || 'OFFLINE'} showDot={false} /></span></div></div>
                  </div>
                  <div className="flex gap-4"><Button variant="ghost" size="icon" onClick={() => handleScan(item.id)} disabled={isProcessing === item.id} className="rounded-xl h-12 w-12">{isProcessing === item.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5 text-primary" />}</Button><Button variant="ghost" size="icon" onClick={() => handleOpenDialog(item)} className="rounded-xl h-12 w-12 border border-border/50"><Edit3 className="w-5 h-5" /></Button></div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
