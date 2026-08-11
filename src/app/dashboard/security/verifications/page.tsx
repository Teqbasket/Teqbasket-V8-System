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
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { reviewVerificationRequest, purgeVerificationData } from '@/app/actions/identity-verification';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Input } from '@/components/ui/input';

export default function VerificationReviewHub() {
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const { data: verifications, loading } = useQueryMesh<any>('identityVerifications');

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

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Verification Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Privileged command center for identity review and forensic stabilization.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card overflow-hidden">
        <CardContent className="p-8">
          {loading ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : verifications.length === 0 ? (
            <div className="p-24 text-center border-2 border-dashed border-border/30 rounded-[2.5rem]">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">No verification nodes pending review.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {verifications.map((req: any) => (
                <div key={req.id} className="group p-8 bg-secondary/10 rounded-[2rem] border border-transparent hover:border-border/50 transition-all">
                  <div className="flex flex-col lg:flex-row justify-between gap-8">
                    <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                          <ShieldCheck className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-lg leading-tight">{req.email}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <StatusIndicator status={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'pending'} label={req.status} />
                            <span className="text-[10px] font-mono text-muted-foreground">{req.displayId}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <Button variant="outline" className="h-20 rounded-2xl flex flex-col gap-1">
                          <ExternalLink className="w-4 h-4 text-primary" />
                          <span className="text-[10px] uppercase font-black tracking-widest">View ID Node</span>
                        </Button>
                        <Button variant="outline" className="h-20 rounded-2xl flex flex-col gap-1">
                          <Clock className="w-4 h-4 text-accent" />
                          <span className="text-[10px] uppercase font-black tracking-widest">Audit History</span>
                        </Button>
                      </div>

                      <div className="relative">
                        <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          placeholder="Add review note..." 
                          className="pl-12" 
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-center gap-3 w-full lg:w-48">
                      {req.status === 'pending' && (
                        <>
                          <Button 
                            onClick={() => handleReview(req.id, 'approve')} 
                            disabled={isProcessing === req.id}
                            className="w-full bg-green-500 hover:bg-green-600 text-[10px] font-black uppercase tracking-widest gap-2"
                          >
                            <UserCheck className="w-4 h-4" /> Approve
                          </Button>
                          <Button 
                            onClick={() => handleReview(req.id, 'reject')} 
                            disabled={isProcessing === req.id}
                            variant="destructive"
                            className="w-full text-[10px] font-black uppercase tracking-widest gap-2"
                          >
                            <UserX className="w-4 h-4" /> Reject
                          </Button>
                        </>
                      )}
                      {req.status !== 'pending' && req.documentUrl !== '[PURGED]' && (
                        <Button 
                          onClick={() => handlePurge(req.id)} 
                          disabled={isProcessing === req.id}
                          variant="ghost" 
                          className="w-full text-[10px] font-black uppercase tracking-widest gap-2 border border-border/50"
                        >
                          <Trash2 className="w-4 h-4" /> Purge Sensitive
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}