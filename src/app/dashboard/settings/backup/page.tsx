'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Database, 
  History, 
  RefreshCcw, 
  Download, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Archive,
  ArrowRight,
  ShieldAlert,
  Server,
  Layers,
  FileSearch,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useQueryMesh } from '@/hooks/use-db-client';
import { triggerRegistrySnapshot, getBackupMeshStatus } from '@/app/actions/backup-ops';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';

export default function BackupManagementHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [meshStatus, setMeshStatus] = useState<any>({ status: 'LOADING', lastSync: null });

  const { data: logs, loading: logsLoading } = useQueryMesh<any>('backupLogs', [], 10);

  const loadStatus = async () => {
    const status = await getBackupMeshStatus();
    setMeshStatus(status);
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleManualBackup = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await triggerRegistrySnapshot(user.uid);
      if (result.success) {
        toast({ title: "Backup Started", description: `Database backup ${result.displayId} is being created.` });
        await loadStatus();
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Backups
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Manage your database backups and system recovery points.
          </p>
        </div>
        <div className="flex gap-4">
           <Button variant="outline" onClick={loadStatus} className="rounded-2xl gap-2 h-12">
             <RefreshCcw className="w-4 h-4" /> Check Status
           </Button>
           <Button onClick={handleManualBackup} disabled={isProcessing} className="rounded-2xl gap-2 h-12 shadow-2xl bg-primary text-primary-foreground">
             {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
             Create New Backup
           </Button>
        </div>
      </div>

      {/* Backup Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-primary">
            <div className="flex justify-between items-start mb-6">
               <ShieldCheck className="w-8 h-8 text-primary" />
               <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest uppercase">7-Day Window</Badge>
            </div>
            <p className="text-4xl font-black tracking-tighter">7 Days</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Recovery Storage Time</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-green-500">
            <div className="flex justify-between items-start mb-6">
               <CheckCircle2 className="w-8 h-8 text-green-500" />
               <StatusIndicator status="success" label="SYNCED" />
            </div>
            <p className="text-4xl font-black tracking-tighter">
               {meshStatus.lastSync ? format(meshStatus.lastSync, 'HH:mm') : '---'}
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Last Database Export</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-accent">
            <div className="flex justify-between items-start mb-6">
               <Archive className="w-8 h-8 text-accent" />
            </div>
            <p className="text-4xl font-black tracking-tighter">Verified</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Secure File Protection</p>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* History Ledger */}
         <div className="lg:col-span-2">
            <Card className="border-none glass-card h-full">
               <CardHeader className="p-8 pb-4">
                  <CardTitle className="text-2xl font-black flex items-center gap-3">
                     <History className="w-6 h-6 text-primary" />
                     Backup History
                  </CardTitle>
               </CardHeader>
               <CardContent className="p-8 pt-0">
                  {logsLoading ? (
                    <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                  ) : logs.length === 0 ? (
                    <p className="p-12 text-center text-xs font-black uppercase text-muted-foreground border-2 border-dashed border-border/30 rounded-3xl">No backups found.</p>
                  ) : (
                    <div className="space-y-3">
                       {logs.map((log: any) => (
                         <div key={log.id} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-border/50 transition-all group">
                            <div className="flex items-center gap-6">
                               <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                                  <Database className="w-5 h-5 text-primary" />
                               </div>
                               <div>
                                  <div className="flex items-center gap-3">
                                     <p className="font-bold text-sm">{log.type?.replace('_', ' ')}</p>
                                     <Badge variant="outline" className="text-[7px] font-mono opacity-60 uppercase">{log.displayId}</Badge>
                                  </div>
                                  <p className="text-[9px] font-black uppercase text-muted-foreground mt-1">{log.createdAt ? format(log.createdAt.toDate(), 'MMM dd, yyyy HH:mm:ss') : 'LIVE'}</p>
                               </div>
                            </div>
                            <StatusIndicator status={log.status === 'SUCCESS' ? 'success' : log.status === 'FAILED' ? 'error' : 'pending'} label={log.status} />
                         </div>
                       ))}
                    </div>
                  )}
               </CardContent>
            </Card>
         </div>

         {/* Info Summary */}
         <div className="space-y-8">
            <Card className="border-none glass-card bg-primary text-primary-foreground">
               <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black flex items-center gap-3">
                     <ShieldAlert className="w-6 h-6" />
                     Recovery Rules
                  </CardTitle>
               </CardHeader>
               <CardContent className="p-8 pt-0 space-y-6">
                  <p className="text-xs font-bold text-primary-foreground/70 leading-relaxed uppercase tracking-widest">
                     Restoring the system to a previous state requires special admin permission.
                  </p>
                  <Button variant="glass" onClick={() => window.open('/docs/disaster-recovery-protocol.md', '_blank')} className="w-full h-12 gap-2 text-[10px] font-black uppercase tracking-widest shadow-2xl">
                     <FileSearch className="w-4 h-4" /> Read Recovery Guide
                  </Button>
               </CardContent>
            </Card>

            <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50 space-y-6">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                     <Lock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                     <p className="text-xs font-black uppercase tracking-widest">Secure Storage</p>
                     <p className="text-[10px] font-medium text-muted-foreground">All data is encrypted.</p>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                     <Server className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                     <p className="text-xs font-black uppercase tracking-widest">Safe Archives</p>
                     <p className="text-[10px] font-medium text-muted-foreground">Stored in multiple regions.</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}