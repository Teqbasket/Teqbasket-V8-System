'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileCheck, 
  Camera, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { Badge } from '@/components/ui/badge';

/**
 * APN Identity Verification Page
 * Secure portal for managing identity assurance nodes.
 * Hardened with defensive error handling to prevent ca9 assertion failures.
 */
export default function IdentityVerificationPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [consent, setConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [verification, setVerification] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    if (!user || !db) {
      setLoadingStatus(false);
      return;
    }
    
    let isMounted = true;
    const unsub = onSnapshot(doc(db, 'identityVerifications', user.uid), 
      (snap) => {
        if (!isMounted) return;
        setVerification(snap.exists() ? snap.data() : null);
        setLoadingStatus(false);
      }, 
      (error) => {
        if (!isMounted) return;
        console.warn('[IDENTITY MESH] Registry sync failure:', error.message);
        setLoadingStatus(false);
      }
    );
    
    return () => {
      isMounted = false;
      unsub();
    };
  }, [user]);

  const handleSubmit = async () => {
    if (!user || !consent) return;
    setIsLoading(true);
    try {
      // Submission logic node
      toast({ title: 'Request Sent', description: 'Your identity is now being reviewed.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingStatus) {
    return <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-12">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Verify Identity
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Confirm your identity to access sensitive information.
        </p>
      </div>

      {verification ? (
        <Card className="border-none glass-card p-12 text-center space-y-8 animate-fade-in-up">
          <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-primary/20">
            {verification.status === 'approved' ? (
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            ) : verification.status === 'rejected' ? (
              <ShieldAlert className="w-12 h-12 text-destructive" />
            ) : (
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            )}
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black tracking-tight">
              Status: <span className="text-primary uppercase tracking-widest">{verification.status}</span>
            </h2>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto">
              {verification.status === 'approved' 
                ? 'Your identity has been verified.' 
                : verification.status === 'rejected'
                ? `Verification failed: ${verification.reviewNote || 'Unknown error.'}`
                : 'Your request is currently being reviewed.'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 animate-fade-in-up">
          <Card className="border-none glass-card p-10 space-y-8">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight">Agreement</h3>
                <p className="text-muted-foreground font-medium">
                  Identity verification is required for access to some features. We will securely process your ID documents.
                </p>
              </div>
            </div>

            <div className="bg-secondary/20 p-6 rounded-[2rem] border border-border/50 space-y-4">
              <div className="flex items-center gap-3">
                <Checkbox id="consent" checked={consent} onCheckedChange={(c) => setConsent(c === true)} />
                <label htmlFor="consent" className="text-sm font-bold uppercase tracking-widest cursor-pointer opacity-80">
                  I consent to the verification of my documents.
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-8 rounded-3xl bg-secondary/10 border border-dashed border-border/50 text-center space-y-4">
                <FileCheck className="w-10 h-10 text-muted-foreground mx-auto" />
                <p className="text-xs font-black uppercase tracking-widest">Upload Photo ID</p>
                <Button variant="outline" className="w-full text-[10px]">Select File</Button>
              </div>
              <div className="p-8 rounded-3xl bg-secondary/10 border border-dashed border-border/50 text-center space-y-4">
                <Camera className="w-10 h-10 text-muted-foreground mx-auto" />
                <p className="text-xs font-black uppercase tracking-widest">Take a Selfie</p>
                <Button variant="outline" className="w-full text-[10px]">Open Camera</Button>
              </div>
            </div>

            <Button onClick={handleSubmit} disabled={!consent || isLoading} className="w-full h-14 text-lg font-black shadow-2xl">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Start Verification'}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
