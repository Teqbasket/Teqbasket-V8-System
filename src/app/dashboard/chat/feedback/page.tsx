'use client';

import React, { useState, useMemo } from 'react';
import { 
  Star, 
  Search, 
  MessageSquare, 
  ShieldCheck, 
  Clock, 
  User, 
  ArrowRight,
  MoreVertical,
  CheckCircle2,
  XCircle,
  History,
  Trash2,
  RefreshCcw,
  Loader2,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN Visitor Feedback Hub - STABILIZED v1.0
 * 
 * Orchestrates technical discovery reputation nodes from the Visitor Chat Mesh.
 */
export default function VisitorFeedbackHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const isStaff = profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: reviews, loading, error } = useQueryMesh<any>(
    'reviews',
    [
      where('category', '==', 'CHAT_FEEDBACK'),
      where('isDeleted', '==', false),
      orderBy('updatedAt', 'desc')
    ],
    100,
    permissionsLoaded && isStaff
  );

  const filteredReviews = useMemo(() => {
    if (!searchQuery) return reviews;
    const q = searchQuery.toLowerCase();
    return reviews.filter(r => 
      r.displayName?.toLowerCase().includes(q) || 
      r.content?.toLowerCase().includes(q) ||
      r.displayId?.toLowerCase().includes(q)
    );
  }, [reviews, searchQuery]);

  if (loading && reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Syncing Feedback Nodes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Visitor Feedback
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Reputation nodes captured from the technical discovery mesh.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Liaison or Narrative..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      {error ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Sync Interrupted</p>
            <p className="text-xs font-medium text-muted-foreground">Unable to resolve the feedback mesh. Please verify composite indexes.</p>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()} className="rounded-full h-12 px-10 gap-2 font-black uppercase text-xs border-border/50">
             <RotateCcw className="w-4 h-4" /> Retry Handshake
          </Button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <EmptyState 
          icon={Star} 
          title="Registry Quiescent" 
          description="No visitor feedback nodes have been stabilized in the current cycle." 
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {filteredReviews.map((node: any) => (
             <Card key={node.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative border-l-4 border-primary">
                <CardHeader className="p-8 pb-4 flex flex-row items-start justify-between">
                   <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                         <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[8px]">{node.displayId}</Badge>
                         <StatusIndicator status={node.status} label={node.status} />
                      </div>
                      <div className="flex items-center gap-3">
                         {[1,2,3,4,5].map(s => (
                           <Star key={s} className={cn("w-3.5 h-3.5", s <= node.rating ? "fill-primary text-primary" : "text-muted-foreground opacity-20")} />
                         ))}
                      </div>
                   </div>
                   <div className="text-right shrink-0">
                      <p className="text-[9px] font-black uppercase text-muted-foreground opacity-60 flex items-center justify-end gap-1.5">
                         <Clock className="w-3 h-3" /> {node.updatedAt ? format(node.updatedAt.toDate(), 'MMM dd') : 'LIVE'}
                      </p>
                   </div>
                </CardHeader>
                <CardContent className="p-8 pt-0 space-y-6">
                   <div className="p-5 bg-secondary/10 rounded-[2rem] border border-border/50 relative overflow-hidden group-hover:bg-background transition-colors duration-500">
                      <p className="text-sm font-medium italic leading-relaxed text-foreground/80">"{node.content}"</p>
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><MessageSquare className="w-10 h-10" /></div>
                   </div>

                   <div className="flex items-center justify-between pt-6 border-t border-border/10">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20">
                            <User className="w-5 h-5 text-primary" />
                         </div>
                         <div>
                            <p className="font-black text-sm uppercase truncate">{node.displayName}</p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">{node.companyName || 'Visitor Node'}</p>
                         </div>
                      </div>
                      <Link href={`/dashboard/chat?roomId=${node.token.replace('chat-', '')}`}>
                         <Button variant="ghost" size="sm" className="rounded-xl h-9 gap-2 font-black uppercase text-[9px] tracking-widest text-primary hover:bg-primary hover:text-white">
                            View Session <ArrowRight className="w-3 h-3" />
                         </Button>
                      </Link>
                   </div>
                </CardContent>
             </Card>
           ))}
        </div>
      )}

      <div className="pt-20 text-center space-y-6 opacity-30 select-none">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.6em] px-4 leading-loose">
            APN BUSINESS OS • VISITOR DISCOVERY FEEDBACK • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}
