'use client';

import React, { useState } from 'react';
import { 
  RefreshCcw, 
  RotateCcw, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight,
  Database,
  Search,
  MoreVertical,
  Banknote,
  SendHorizontal,
  Cloud,
  Layers
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { retryEntitlementSyncAction } from '@/app/actions/license-ops';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { where } from 'firebase/firestore';

/**
 * APN License Synchronization Monitor
 * 
 * Clinical viewport for monitoring and retrying purchase entitlement dispatches.
 * Surfaces technical failure narratives from the License Platform.
 */
export default function LicenseSyncMonitor() {
  const { user } = useUser();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Synchronize with the Entitlements Ledger
  // We filter for nodes that are 'ready' for sync but not yet 'synced'
  const { data: entitlements, loading, error } = useQueryMesh<any>('purchase_entitlements', [
    where('status', '==', 'ready')
  ]);

  const handleRetry = async (id: string) => {
    setIsProcessing(id);
    try {
      const result = await retryEntitlementSyncAction(id);
      if (result.success) {
        toast({ title: "Sync Stabilized", description: "Node propagated to License Platform." });
      } else {
        toast({ variant: "destructive", title: "Handshake Refused", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const filtered = entitlements.filter((e: any) => 
    e.customerEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.displayId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.productName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Sync Monitor
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate License Platform synchronization and retry failed missions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-primary">
            <Cloud className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{entitlements.filter(e => e.syncStatus === 'synced').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Synchronized Nodes</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-destructive bg-destructive/5">
            <AlertCircle className="w-8 h-8 text-destructive mb-6" />
            <p className="text-4xl font-black tracking-tighter text-destructive">{entitlements.filter(e => e.syncStatus === 'failed').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Failed Dispatches</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-accent">
            <RotateCcw className="w-8 h-8 text-accent mb-6" />
            <p className="text-4xl font-black tracking-tighter">{entitlements.filter(e => e.syncStatus === 'not_sent').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Propagation</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-green-500">
            <ShieldCheck className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">Healthy</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Mesh Status</p>
         </Card>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by email or ID..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <Card className="border-none glass-card overflow-hidden shadow-2xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Entitlement / ID</TableHead>
              <TableHead>Identity Node</TableHead>
              <TableHead>Product Mesh</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></TableCell></TableRow>
            ) : filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="p-12 text-center text-xs font-black uppercase text-muted-foreground opacity-40">Registry Synchronized: No pending items.</TableCell></TableRow>
            ) : (
              filtered.map((item: any) => (
                <TableRow key={item.id} className="group hover:bg-primary/[0.02] transition-all">
                  <TableCell>
                    <div className="flex items-center gap-4">
                       <div className={cn(
                         "w-10 h-10 rounded-xl flex items-center justify-center border transition-transform",
                         item.syncStatus === 'failed' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/20 text-primary"
                       )}>
                          <Layers className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="font-bold text-sm">{item.displayId}</p>
                          <p className="text-[9px] font-black uppercase text-muted-foreground mt-0.5">{format(item.createdAt.toDate(), 'MMM dd, HH:mm')}</p>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell>
                     <div className="space-y-1">
                        <p className="text-xs font-bold">{item.customerEmail}</p>
                        <p className="text-[9px] font-mono opacity-40 uppercase">{item.customerId.slice(0, 12)}...</p>
                     </div>
                  </TableCell>
                  <TableCell>
                     <div className="space-y-1">
                        <p className="text-xs font-bold">{item.productName}</p>
                        <div className="flex gap-2">
                           <Badge variant="outline" className="text-[7px]">{item.plan}</Badge>
                           <Badge variant="outline" className="text-[7px] uppercase">{item.licenseType}</Badge>
                        </div>
                     </div>
                  </TableCell>
                  <TableCell className="font-black text-sm text-primary">
                     ${item.amountPaid?.toLocaleString()}
                  </TableCell>
                  <TableCell>
                     <div className="flex flex-col gap-1.5">
                        <StatusIndicator status={item.syncStatus === 'synced' ? 'success' : item.syncStatus === 'failed' ? 'error' : 'pending'} label={item.syncStatus} />
                        {item.lastSyncError && (
                          <div className="flex items-center gap-1.5 text-destructive animate-fade-in-up">
                             <AlertCircle className="w-3 h-3" />
                             <span className="text-[8px] font-bold uppercase truncate max-w-[140px]">{item.lastSyncError}</span>
                          </div>
                        )}
                     </div>
                  </TableCell>
                  <TableCell className="text-right">
                     {item.syncStatus !== 'synced' && (
                       <Button 
                        size="sm" 
                        onClick={() => handleRetry(item.id)} 
                        disabled={isProcessing === item.id}
                        className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest shadow-xl bg-primary text-white"
                       >
                          {isProcessing === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCcw className="w-3 h-3" />}
                          Retry Propagation
                       </Button>
                     )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
      
      <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50 flex gap-6 items-center">
         <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center border border-border/50 shrink-0 shadow-inner">
            <Database className="w-6 h-6 text-primary" />
         </div>
         <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest">Technical Handshake Registry</p>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
               This monitor tracks the clinical exchange of internal purchase tokens with the APN License Platform. All dispatches are idempotent and feature automatic collision prevention.
            </p>
         </div>
      </div>
    </div>
  );
}
