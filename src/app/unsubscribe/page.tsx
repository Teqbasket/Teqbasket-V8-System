'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Loader2, 
  Mail, 
  ArrowRight,
  ShieldAlert,
  Frown,
  Inbox,
  Lock,
  ChevronRight,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { unsubscribeContact } from '@/app/actions/newsletter';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/**
 * APN Compliance Portal - Unsubscribe Hub - SECURITY HARDENED v17.1
 * High-fidelity public gate for subscription lifecycle management.
 * Support for encoded Identity Nodes to ensure private data isolation.
 */

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const emailParam = searchParams.get('email') || '';
  const nodeParam = searchParams.get('node') || '';
  
  const [email, setEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- IDENTITY NODE RESOLUTION MESH ---
  useEffect(() => {
    if (nodeParam && !email) {
      try {
        // Attempt to decode the secure hex identity node
        let decoded = '';
        for (let i = 0; i < nodeParam.length; i += 2) {
          decoded += String.fromCharCode(parseInt(nodeParam.substr(i, 2), 16));
        }
        
        if (decoded.includes('@')) {
          setEmail(decoded);
        } else {
          throw new Error('Invalid Node Format');
        }
      } catch (e) {
        console.warn('[COMPLIANCE] Identity Node resolution failed.');
        setError('Invalid or corrupted Identity Node resolved from registry.');
      }
    } else if (emailParam && !email) {
      setEmail(emailParam);
    }
  }, [emailParam, nodeParam, email]);

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsProcessing(true);
    setError(null);

    try {
      const result = await unsubscribeContact(email, 'Public Unsubscribe Portal');
      if (result.success) {
        setIsComplete(true);
        toast({ title: "Registry Updated", description: "Your email has been suppressed from future marketing dispatches." });
      } else {
        setError(result.error || 'The suppression request could not be stabilized.');
      }
    } catch (err: any) {
      setError(err.message || 'Infrastructure anomaly detected.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isComplete) {
    return (
      <div className="max-w-md mx-auto text-center space-y-10 animate-fade-in-up">
        <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20 shadow-2xl">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black tracking-tighter text-gradient leading-none uppercase font-headline">Registry Updated</h2>
          <p className="text-muted-foreground font-medium text-lg leading-relaxed">
            Your identity node <span className="text-primary font-bold">{email}</span> has been forensicially suppressed from all marketing dispatches.
          </p>
        </div>
        <div className="pt-6">
           <Button onClick={() => router.push('/')} variant="outline" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs border-border/50 shadow-xl">
             Return to APN WebWorks
           </Button>
        </div>
        <div className="flex items-center justify-center gap-2.5 opacity-40">
           <ShieldCheck className="w-4 h-4 text-primary" />
           <p className="text-[8px] font-black uppercase tracking-[0.4em]">Compliance Protocol Stabilized</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-10 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-16 h-16 bg-primary/10 rounded-2xl items-center justify-center border border-primary/20 mb-4">
          <Frown className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">Preference Hub</h1>
        <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
          Subscription Compliance Protocol
        </p>
      </div>

      <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
        <CardHeader className="p-10 pb-6 text-center border-b border-border/10 bg-secondary/5">
          <CardTitle className="text-2xl font-black tracking-tight uppercase">Unsubscribe</CardTitle>
          <CardDescription className="font-bold text-sm mt-2">
            Confirm the email node you wish to suppress from our marketing mesh.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-10 space-y-8">
          <form onSubmit={handleUnsubscribe} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="emailNode" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Email Node</Label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  id="emailNode"
                  type="email" 
                  placeholder="officer@entity.com" 
                  className="pl-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-bold"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isProcessing}
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-2xl flex items-center gap-3 animate-fade-in-up" role="alert">
                <ShieldAlert className="w-5 h-5 text-destructive shrink-0" />
                <p className="text-[10px] font-bold text-destructive uppercase tracking-widest leading-relaxed">{error}</p>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 group"
              disabled={isProcessing || !email}
            >
              {isProcessing ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                   <span>Terminate Subscription</span>
                   <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          <div className="flex items-start gap-4 p-6 bg-primary/5 rounded-[2rem] border border-primary/20">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[9px] font-black uppercase tracking-widest text-primary">Compliance Notice</p>
              <p className="text-[9px] font-medium text-muted-foreground leading-relaxed uppercase opacity-80">
                Operational and project-linked dispatches will still propagate to your node to ensure delivery of services.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-6 opacity-30 select-none">
        <p className="text-[8px] font-black uppercase tracking-[0.5em]">
          APN-COMPLIANCE-GATE-01 • GLOBAL PRIVACY MESH
        </p>
        <div className="flex items-center gap-3">
          <div className="h-[1px] w-12 bg-border" />
          <Lock className="w-3 h-3" />
          <div className="h-[1px] w-12 bg-border" />
        </div>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <div className="min-h-screen bg-background p-6 md:p-12 lg:p-24 relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      <Suspense fallback={<Loader2 className="w-10 h-10 animate-spin text-primary" />}>
        <UnsubscribeContent />
      </Suspense>
    </div>
  );
}
