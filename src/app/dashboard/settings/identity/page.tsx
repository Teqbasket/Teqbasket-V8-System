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
import { submitVerificationRequest } from '@/app/actions/identity-verification';
import { Badge } from '@/components/ui/badge';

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
    
    const unsub = onSnapshot(doc(db, 'identityVerifications', user.uid), (snap) => {
      setVerification(snap.exists() ? snap.data() : null);
      setLoadingStatus(false);
    }, (error) => {
      console.warn('[IDENTITY MESH] Registry sync failure:', error.message);
      setLoadingStatus(false);
    });
    
    return () => unsub();
  }, [user]);

  const handleSubmit = async () => {
    if (!user || !consent) return;
    setIsLoading(true);
    try {
      // In a real app, this would involve uploading to Firebase Storage first
      const mockDocUrl = 'restricted-storage://docs/id-scan.jpg';
      const result = await submitVerificationRequest(user.uid, {
        email: user.email!,
        documentType: 'passport',
        documentUrl: mockDocUrl,
        consent: true
      });

      if (result.success) {
        toast({ title: 'Request Propagated', description: 'Your identity is now being reviewed by the Security Kernel.' });
      } else {
        toast({ variant: "destructive", title: "Submission Failed", description: result.error });
      }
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
          Identity Assurance
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Clinical identity verification node for high-security operational access.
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
                ? 'Your identity node has been stabilized and verified.' 
                : verification.status === 'rejected'
                ? `Verification rejected: ${verification.reviewNote || 'Unknown error.'}`
                : 'Your request is currently propagating through the security mesh.'}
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
                <h3 className="text-2xl font-black tracking-tight">Notice and Consent</h3>
                <p className="text-muted-foreground font-medium">
                  Identity verification is required for access to privileged financial and infrastructure nodes. By proceeding, you consent to the clinical processing of your government-issued identification.
                </p>
              </div>
            </div>

            <div className="bg-secondary/20 p-6 rounded-[2rem] border border-border/50 space-y-4">
              <div className="flex items-center gap-3">
                <Checkbox id="consent" checked={consent} onCheckedChange={(c) => setConsent(c === true)} />
                <label htmlFor="consent" className="text-sm font-bold uppercase tracking-widest cursor-pointer opacity-80">
                  I consent to the collection and clinical verification of my identity documents.
                </label>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-7">
                <Info className="w-3 h-3" /> Encrypted Storage • 30-Day Retention Policy
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-8 rounded-3xl bg-secondary/10 border border-dashed border-border/50 text-center space-y-4">
                <FileCheck className="w-10 h-10 text-muted-foreground mx-auto" />
                <p className="text-xs font-black uppercase tracking-widest">Upload Government ID</p>
                <Button variant="outline" className="w-full text-[10px]">Select Node</Button>
              </div>
              <div className="p-8 rounded-3xl bg-secondary/10 border border-dashed border-border/50 text-center space-y-4">
                <Camera className="w-10 h-10 text-muted-foreground mx-auto" />
                <p className="text-xs font-black uppercase tracking-widest">Secure Selfie Capture</p>
                <Button variant="outline" className="w-full text-[10px]">Initialize Lens</Button>
              </div>
            </div>

            <Button onClick={handleSubmit} disabled={!consent || isLoading} className="w-full h-14 text-lg font-black shadow-2xl">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Propagate Verification'}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}