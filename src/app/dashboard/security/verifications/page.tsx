'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  Trash2, 
  Loader2, 
  ExternalLink,
  Clock,
  MessageSquare,
  AlertCircle,
  Terminal,
  Copy,
  RefreshCcw,
  CheckCircle2,
  Lock,
  FileSearch,
  ChevronRight,
  ImageIcon
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { reviewVerificationRequest, purgeVerificationData } from '@/app/actions/identity-verification';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Identity Verification Review Hub - STABILIZED v2.5
 * 
 * FIXED: ReferenceError for profile resolved by ensuring it is destructured and scoped correctly.
 * HARDENED: next/image node established in import mesh to prevent constructor collision.
 */
export default function VerificationReviewHub() {
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [imageLoadError, setImageLoadError] = useState<Record<string, boolean>>({});

  // Identity Registry Handshake: Ensure profile is resolved before checking staff status
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: verifications, loading, error } = useQueryMesh<any>(
    'identityVerifications',
    [], 
    50,
    permissionsLoaded && hasPermission(APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW)
  );

  const handleReview = async (targetUid: string, action: 'approve' | 'reject') => {
    if (!currentUser) return;
    setIsProcessing(targetUid);
    try {
      const result = await reviewVerificationRequest(currentUser.uid, targetUid, action, note);
      if (result.success) {
        toast({ title: 'Decision Recorded', description: `Identity node clinically ${action}d.` });
        setNote('');
      } else {
        toast({ variant: 'destructive', title: 'Review Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (targetUid: string) => {
    if (!currentUser) return;
    setIsProcessing(targetUid);
    try {
      const result = await purgeVerificationData(currentUser.uid, targetUid);
      if (result.success) {
        toast({ title: 'Data Purged', description: 'Sensitive document nodes clinically removed.' });
      }
    } finally {
      setIsProcessing(null);
    }
  };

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
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white text-[10px] font-black uppercase rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Identity Reviews
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Audit and adjudicate identity verification requests across the ecosystem.
          </p>
        </div>
      </div>

      {error ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
            <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing verification resolution.</p>
          </div>
          {renderDiagnosticPanel(error)}
          <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
            <RefreshCcw className="w-4 h-4" /> Retry Handshake
          </Button>
        </div>
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-3xl rounded-[3rem]">
          <CardContent className="p-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Syncing Registry Node...</p>
              </div>
            ) : verifications.length === 0 ? (
              <EmptyState 
                icon={ShieldCheck} 
                title="Reviews Quiescent" 
                description="No identity verification requests resolved in current registry cycle." 
              />
            ) : (
              <div className="space-y-6">
                {verifications.map((req: any) => (
                  <div key={req.id} className="group p-8 bg-secondary/5 rounded-[2.5rem] border border-transparent hover:border-primary/30 transition-all duration-500 hover:shadow-2xl">
                    <div className="flex flex-col lg:flex-row justify-between gap-10">
                      <div className="space-y-6 flex-1 min-w-0">
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-16 h-16 rounded-[1.5rem] flex items-center justify-center border transition-all duration-500",
                            req.status === 'approved' ? "bg-green-500/10 border-green-500/20 text-green-500 shadow-[0_0_20px_rgba(34,197,94,0.1)]" : "bg-primary/5 border-primary/10 text-primary shadow-inner"
                          )}>
                            <ShieldCheck className="w-8 h-8" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-3">
                               <p className="font-black text-xl truncate">{req.email}</p>
                               <Badge variant="outline" className="font-mono text-[8px] opacity-40 uppercase">{req.displayId}</Badge>
                            </div>
                            <div className="flex items-center gap-4 mt-2">
                              <StatusIndicator status={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'pending'} label={req.status} />
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 flex items-center gap-1.5">
                                <Clock className="w-3 h-3" /> {req.createdAt ? format(req.createdAt.toDate(), 'MMM dd, HH:mm') : 'Recently'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                          <Button variant="outline" onClick={() => req.documentUrl !== '[PURGED]' && window.open(req.documentUrl, '_blank')} disabled={req.documentUrl === '[PURGED]'} className="h-16 rounded-2xl flex items-center justify-between px-6 border-border/50 hover:border-primary/40 hover:bg-primary/5 group/btn transition-all">
                            <div className="flex items-center gap-3">
                               <div className="p-2 rounded-lg bg-primary/5 text-primary"><FileSearch className="w-5 h-5" /></div>
                               <span className="text-[10px] uppercase font-black tracking-widest">Identity Document</span>
                            </div>
                            <ExternalLink className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-all" />
                          </Button>
                          <Button variant="outline" onClick={() => req.selfieUrl !== '[PURGED]' && window.open(req.selfieUrl, '_blank')} disabled={req.selfieUrl === '[PURGED]'} className="h-16 rounded-2xl flex items-center justify-between px-6 border-border/50 hover:border-primary/40 hover:bg-primary/5 group/btn transition-all">
                             <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-accent/5 text-accent"><CheckCircle2 className="w-5 h-5" /></div>
                                <span className="text-[10px] uppercase font-black tracking-widest">Selfie Verification</span>
                             </div>
                             <ExternalLink className="w-4 h-4 opacity-0 group-hover/btn:opacity-100 transition-all" />
                          </Button>
                        </div>

                        {req.status === 'pending' && (
                          <div className="relative animate-fade-in-up">
                            <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                            <Input 
                              placeholder="Technical review narrative (Required for decision)..." 
                              className="pl-12 h-12 rounded-xl bg-background shadow-inner" 
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col justify-center gap-3 w-full lg:w-56 shrink-0 lg:border-l border-border/30 lg:pl-10">
                        {req.status === 'pending' ? (
                          <>
                            <Button 
                              onClick={() => handleReview(req.id, 'approve')} 
                              disabled={isProcessing === req.id || !note.trim()}
                              className="w-full h-14 bg-green-600 hover:bg-green-700 text-white rounded-[1.5rem] shadow-xl text-[10px] font-black uppercase tracking-widest gap-3"
                            >
                              {isProcessing === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-5 h-5" />}
                              Approve Identity
                            </Button>
                            <Button 
                              onClick={() => handleReview(req.id, 'reject')} 
                              disabled={isProcessing === req.id || !note.trim()}
                              variant="destructive"
                              className="w-full h-14 rounded-[1.5rem] shadow-xl text-[10px] font-black uppercase tracking-widest gap-3"
                            >
                              {isProcessing === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserX className="w-5 h-5" />}
                              Reject Node
                            </Button>
                          </>
                        ) : (
                          <div className="space-y-4">
                             <div className="p-4 bg-background border border-border/50 rounded-2xl text-center">
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Decision Cycle</p>
                                <p className="text-xs font-bold text-foreground">STABILIZED</p>
                             </div>
                             {req.documentUrl !== '[PURGED]' && (
                               <Button 
                                onClick={() => handlePurge(req.id)} 
                                disabled={isProcessing === req.id}
                                variant="ghost" 
                                className="w-full h-12 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2 border border-destructive/20 text-destructive hover:bg-destructive/5"
                               >
                                 <Trash2 className="w-3.5 h-3.5" /> Purge PII Data
                               </Button>
                             )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="pt-20 flex flex-col items-center gap-6 opacity-30 select-none">
         <div className="flex items-center gap-6">
            <div className="h-px w-24 bg-border" />
            <ShieldCheck className="w-6 h-6 text-primary" />
            <div className="h-px w-24 bg-border" />
         </div>
         <p className="text-[8px] font-black uppercase tracking-[0.5em] text-center max-sm:px-4 leading-relaxed">
            APN-IDENTITY-VERIFICATION-MESH • SECURE AUDIT PROTOCOL • ZERO-TRUST BOUNDARY
         </p>
      </div>
    </div>
  );
}
