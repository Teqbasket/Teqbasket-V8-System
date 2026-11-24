
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ShieldCheck, Loader2, Lock, User, Eye, EyeOff, ShieldAlert, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { verifyInviteToken, finalizeOnboarding } from '@/app/actions/user-management';
import { reportAuthSuccess } from '@/app/actions/auth-security';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { cn } from '@/lib/utils';

/**
 * APN Team & Client Invitation Handshake Node - STABILIZED v3.1
 * Handles the secure onboarding of new identities into the mesh.
 * UPDATED: Integrated Client OTP flow detection.
 */
function AcceptInviteContent() {
  const [tokenData, setTokenData] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { toast } = useToast();

  useEffect(() => {
    async function checkToken() {
      if (!token) {
        setError('A valid invitation token is required to resolve this node.');
        setIsLoading(false);
        return;
      }

      try {
        const result = await verifyInviteToken(token);
        if (result.valid) {
          setTokenData(result.data);
          setError(null);
        } else {
          setError(result.error || 'Invitation node expired or invalid.');
        }
      } catch (err: any) {
        console.error('[INVITE HUB] Handshake verification failure:', err.message);
        setError('Ecosystem synchronization failed. Please request a new invite.');
      } finally {
        setIsLoading(false);
      }
    }

    checkToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !acceptedTerms || !auth) return;
    
    setIsSubmitting(true);
    try {
      const result = await finalizeOnboarding(token, password);
      if (result.success) {
        toast({ title: "Identity Stabilized", description: "Finalizing authentication mesh..." });
        
        const userCred = await signInWithEmailAndPassword(auth, tokenData.email, password);
        const user = userCred.user;
        
        if (user) {
          const idToken = await user.getIdToken();
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });

          // SECURE HANDSHAKE DETECTION
          const successData = await reportAuthSuccess(user.uid);
          
          if (successData.requireVerification) {
            router.push('/auth/otp');
            return;
          }
        }

        router.push('/dashboard');
      } else {
        toast({ variant: "destructive", title: "Handshake Failed", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "System Error", description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Validating Handshake Node...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-none glass-card p-12 text-center max-w-md mx-auto space-y-8 animate-fade-in-up rounded-[3rem]">
        <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto border border-destructive/20">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
           <h2 className="text-2xl font-black tracking-tight uppercase">Invalid Handshake</h2>
           <p className="text-muted-foreground font-medium">{error}</p>
        </div>
        <Button onClick={() => router.push('/auth/login')} variant="outline" className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-xs border-border/50">
           Return to Entry Gateway
        </Button>
      </Card>
    );
  }

  const isClient = tokenData.roles?.includes('CLIENT');

  return (
    <div className="w-full max-w-md space-y-10 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-20 h-20 bg-primary rounded-[2.5rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4 group transition-all">
          <User className="w-10 h-10 text-primary-foreground group-hover:scale-110 transition-transform" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-none">Identity Setup</h1>
        <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
          {isClient ? 'Enterprise Portal Handshake' : 'Registry Handshake'}: {tokenData.email}
        </p>
      </div>

      <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
        <CardHeader className="p-10 pb-6 text-center bg-secondary/5 border-b border-border/10">
          <CardTitle className="text-2xl font-black tracking-tight">Initialize Credentials</CardTitle>
          <CardDescription className="font-bold text-sm mt-2 leading-relaxed">
            Greetings, {tokenData.name}. Set your unique access key to secure your node.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-10 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">
                New Access Key (Password)
              </label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••••••" 
                  className="pl-14 pr-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-black"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1 opacity-60">Minimum 8 high-entropy characters.</p>
            </div>

            <div className="flex items-start space-x-4 p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
              <Checkbox 
                id="terms" 
                checked={acceptedTerms} 
                onCheckedChange={(checked) => setAcceptedTerms(checked === true)} 
              />
              <label htmlFor="terms" className="text-[10px] font-black text-muted-foreground leading-relaxed uppercase tracking-widest cursor-pointer opacity-80">
                I accept the APN WebWorks Terms of Service and data propagation protocols.
              </label>
            </div>

            <Button type="submit" className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-4 group" disabled={isSubmitting || password.length < 8 || !acceptedTerms}>
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <div className="flex items-center gap-3">
                   <span>Stabilize Identity</span>
                   <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-[2rem] border border-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
              {isClient ? 'Portal access granted upon email confirmation.' : 'Account activation pending clinical administrative review.'}
            </p>
          </div>
        </CardContent>
      </Card>
      
      <p className="text-center text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
        AES-256-GCM • SECURE ONBOARDING MESH
      </p>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
        <AcceptInviteContent />
      </Suspense>
    </div>
  );
}
