'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  History, 
  ArrowLeft, 
  Search, 
  Filter, 
  Clock, 
  Zap, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2,
  ChevronRight,
  MoreVertical,
  Activity,
  Code,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQueryMesh } from '@/hooks/use-db-client';
import { format, differenceInMilliseconds } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Automation Execution Ledger
 * Professional forensic tracking for event-driven logic nodes.
 */
export default function AutomationExecutionLedger() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: logs, loading } = useQueryMesh<any>('automationLogs', [], 100);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => 
      log.ruleName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.trigger?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [logs, searchQuery]);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Lab
          </button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Execution Ledger
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Forensic execution history for every ecosystem automation cycle.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Rule Name, Trigger, or ID..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Forensic Registry...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <EmptyState 
            icon={History} 
            title="Ledger Quiescent" 
            description="No automation cycles have been forensicially recorded in the current registry."
          />
        ) : (
          <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-secondary/5 border-b border-border/30">
                  <tr>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Execution Node / ID</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Trigger Path</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Temporal Bound</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Intensity (ms)</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {filteredLogs.map((log) => {
                    const start = log.startTime?.toDate();
                    const end = log.endTime?.toDate();
                    const duration = start && end ? differenceInMilliseconds(end, start) : 0;
                    
                    return (
                      <tr key={log.id} className="group hover:bg-secondary/10 transition-all">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center border transition-transform",
                              log.status === 'FAILURE' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary group-hover:scale-110"
                            )}>
                              <Zap className="w-5 h-5 fill-current" />
                            </div>
                            <div>
                              <p className="font-bold text-sm group-hover:text-primary transition-colors">{log.ruleName}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{log.displayId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <Badge variant="outline" className="text-[8px] border-primary/20 text-primary/80 px-2 py-0.5">
                            {log.trigger}
                          </Badge>
                        </td>
                        <td className="p-6">
                          <div className="space-y-1">
                             <p className="text-[10px] font-bold text-muted-foreground">
                               {start ? format(start, 'MMM dd, HH:mm:ss') : 'N/A'}
                             </p>
                             <p className="text-[8px] font-black uppercase opacity-40">UTC Handshake</p>
                          </div>
                        </td>
                        <td className="p-6 text-center">
                           <span className="text-xs font-black text-primary/70">{duration}</span>
                        </td>
                        <td className="p-6">
                           <StatusIndicator 
                            status={log.status === 'SUCCESS' ? 'success' : log.status === 'PARTIAL' ? 'warning' : 'error'} 
                            label={log.status} 
                           />
                        </td>
                        <td className="p-6 text-right">
                           {log.errorSummary ? (
                             <div className="group/error relative">
                                <AlertTriangle className="w-4 h-4 text-destructive ml-auto cursor-help" />
                                <div className="absolute right-0 bottom-full mb-2 w-64 p-4 glass-card rounded-2xl hidden group-hover/error:block z-50 animate-fade-in-up border-destructive/20">
                                   <p className="text-[9px] font-black uppercase text-destructive mb-2 tracking-widest">Error Log Payload</p>
                                   <p className="text-[10px] font-medium text-foreground leading-relaxed text-left">
                                      {log.errorSummary}
                                   </p>
                                </div>
                             </div>
                           ) : (
                             <Badge variant="outline" className="text-[7px] border-border/50 text-muted-foreground">Nominal</Badge>
                           )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Security Metadata Footer */}
      <div className="pt-20 text-center space-y-4 opacity-30">
        <p className="text-[8px] font-black uppercase tracking-[0.6em]">
          APN-AUTO-LEDGER-V1 • ZERO-TRUST EXECUTION SYNC • PROTECTED IDENTITY NODE
        </p>
        <div className="flex items-center justify-center gap-6">
          <div className="h-[1px] w-24 bg-border" />
          <ShieldCheck className="w-4 h-4" />
          <div className="h-[1px] w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
