
'use client';

import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  Search, 
  Filter, 
  Briefcase, 
  Users, 
  FileText, 
  ShieldCheck, 
  AlertCircle, 
  Clock, 
  User, 
  CreditCard, 
  Zap, 
  Star, 
  Globe, 
  Loader2,
  ChevronRight,
  ArrowRight,
  X,
  History,
  MoreVertical,
  ClipboardCheck,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Calendar,
  Mail,
  Lock,
  ArrowDown,
  RefreshCcw,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePaginatedFetchMesh } from '@/hooks/use-db-client';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Activity Log - STABILIZED v2.0
 * 
 * Forensic viewport for ecosystem state changes.
 * Hardened with diagnostic reporting for missing registry indexes.
 */

const RESOURCE_ICONS: Record<string, any> = {
  projects: Briefcase,
  clients: Users,
  invoices: FileText,
  income: TrendingUp,
  expenses: TrendingDown,
  staff_members: User,
  identityVerifications: ShieldCheck,
  domains: Globe,
  reviews: Star,
  tasks: ClipboardCheck,
  bookings: Calendar,
  newsletter_contacts: Mail,
  sessions: Lock
};

export default function ActivityLog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // Optimized Fetch Mesh: One-time synchronization with manual refresh
  const { data: logs, loading, loadingMore, hasMore, loadMore, refresh, error } = usePaginatedFetchMesh<any>('auditLogs', [], 25);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.actorEmail?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.resource?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesResource = resourceFilter === 'ALL' || log.resource === resourceFilter;
      const matchesAction = actionFilter === 'ALL' || log.action?.includes(actionFilter);

      return matchesSearch && matchesResource && matchesAction;
    });
  }, [logs, searchQuery, resourceFilter, actionFilter]);

  const uniqueResources = useMemo(() => {
    const set = new Set<string>();
    logs.forEach(l => { if (l.resource) set.add(l.resource); });
    return Array.from(set);
  }, [logs]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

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
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{msg}</p>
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
            onClick={() => {
              const payload = JSON.stringify({ code: errorCode, message: msg }, null, 2);
              navigator.clipboard.writeText(payload);
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 md:space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Activity Log
          </h1>
          <p className="text-muted-foreground text-sm md:text-lg font-medium max-w-xl">
            History of system changes and user actions.
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => refresh()} 
          disabled={loading}
          className="gap-2 h-12 rounded-2xl border-primary/20 text-primary hover:bg-primary/5"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
          Update List
        </Button>
      </div>

      <Card className="border-none glass-card p-4 md:p-6">
        <div className="flex flex-col lg:flex-row items-center gap-4 md:gap-6">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search user or change..." 
              className="pl-12 h-12 rounded-2xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <Select value={resourceFilter} onValueChange={setResourceFilter}>
              <SelectTrigger className="flex-1 lg:w-48 rounded-2xl h-12">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="ALL">ALL CATEGORIES</SelectItem>
                {uniqueResources.map(r => (
                  <SelectItem key={r} value={r}>{r.toUpperCase().replace(/_/g, ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="flex-1 lg:w-48 rounded-2xl h-12">
                <SelectValue placeholder="Action Type" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="ALL">ALL ACTIONS</SelectItem>
                <SelectItem value="CREATE">NEW ITEM</SelectItem>
                <SelectItem value="UPDATE">UPDATE</SelectItem>
                <SelectItem value="DELETE">REMOVE</SelectItem>
                <SelectItem value="SUCCESS">SUCCESS</SelectItem>
                <SelectItem value="FAILURE">ERROR</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="icon" onClick={() => { setSearchQuery(''); setResourceFilter('ALL'); setActionFilter('ALL'); }} className="h-12 w-12 rounded-2xl shrink-0">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4 text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Loading history...</p>
          </div>
        ) : error ? (
           <div className="py-24 text-center space-y-8 animate-fade-in-up">
              <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
              <div className="space-y-2">
                <h2 className="text-2xl font-black uppercase tracking-tighter">Registry Sync Interrupted</h2>
                <p className="text-muted-foreground font-medium max-w-md mx-auto opacity-60">The technical discovery mesh for activity logs could not be established.</p>
              </div>
              {renderDiagnosticPanel(error)}
              <Button 
                variant="outline" 
                onClick={() => refresh()}
                className="rounded-full h-12 px-10 gap-3 font-black uppercase text-xs tracking-widest border-border hover:bg-secondary/5 transition-all shadow-xl"
              >
                <RotateCcw className="w-4 h-4" /> Retry Handshake
              </Button>
           </div>
        ) : filteredLogs.length === 0 ? (
          <EmptyState 
            icon={History} 
            title="No history found" 
            description="No actions have been recorded yet."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:gap-4">
              {filteredLogs.map((log) => {
                const Icon = RESOURCE_ICONS[log.resource] || Activity;
                const isSecurity = log.action?.includes('SECURITY') || log.action?.includes('LOCK') || log.status === 'failure';
                
                return (
                  <Card key={log.id} className={cn(
                    "border-none glass-card group hover:scale-[1.005] transition-all duration-300 overflow-hidden",
                    isSecurity && "bg-destructive/5 border-l-4 border-destructive",
                    !isSecurity && "border-l-4 border-primary/20"
                  )}>
                    <CardContent className="p-4 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                        <div className={cn(
                          "w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center border shrink-0 transition-transform duration-500",
                          isSecurity ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10 text-primary group-hover:scale-110"
                        )}>
                          <Icon className="w-5 h-5 md:w-6 md:h-6" />
                        </div>
                        
                        <div className="min-w-0 space-y-1 md:space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2 md:gap-3">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/80">{log.action?.replace(/_/g, ' ')}</p>
                            <Badge variant="outline" className="font-mono text-[7px] md:text-[8px] opacity-40 uppercase px-1">{log.displayId || log.id.slice(0, 8)}</Badge>
                            <span className="text-[9px] font-bold text-muted-foreground ml-auto inline-flex items-center gap-1.5">
                              <Clock className="w-3 h-3" /> {log.createdAt ? format(log.createdAt.toDate(), 'MMM dd, HH:mm') : 'LIVE'}
                            </span>
                          </div>
                          
                          <div className="flex flex-col gap-x-6 gap-y-1">
                            <p className="text-xs md:text-sm font-black tracking-tight leading-none truncate">
                              {log.actorEmail}
                            </p>
                            <p className="text-[10px] md:text-xs font-medium text-muted-foreground truncate">
                               Item: <span className="font-bold text-foreground/80">{log.resource?.replace(/_/g, ' ')}</span>
                               {log.resourceId && log.resourceId !== 'all' && <span className="ml-1 opacity-60">[{log.resourceId.slice(0, 6)}]</span>}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                        <StatusIndicator 
                          status={log.status === 'success' ? 'success' : log.status === 'failure' ? 'error' : 'pending'} 
                          label={log.status?.toUpperCase() || 'SAVED'} 
                          showDot={false}
                        />
                        <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 hidden md:flex opacity-0 group-hover:opacity-100 transition-opacity">
                           <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {hasMore && (
              <div className="pt-8 flex justify-center">
                <Button 
                  variant="outline" 
                  onClick={loadMore} 
                  disabled={loadingMore}
                  className="rounded-[1.5rem] px-10 gap-3 font-black uppercase text-[10px] tracking-widest h-12"
                >
                  {loadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowDown className="w-4 h-4" />}
                  Load more changes
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="pt-10 md:pt-20 text-center space-y-4 opacity-30">
        <p className="text-[8px] font-black uppercase tracking-[0.5em] px-4">
          All system changes are protected and monitored for safety.
        </p>
        <div className="flex items-center justify-center gap-4 md:gap-6">
          <div className="h-[1px] w-12 md:w-24 bg-border" />
          <ShieldCheck className="w-4 h-4" />
          <div className="h-[1px] w-12 md:w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
