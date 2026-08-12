'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ShieldCheck, Loader2, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { verifyInviteToken, finalizeOnboarding } from '@/app/actions/user-management';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';

/**
 * APN Team & Client Invitation Handshake Node
 * Handles the secure onboarding of new identities into the mesh.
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
        setError('Missing invitation token.');
        setIsLoading(false);
        return;
      }

      const result = await verifyInviteToken(token);
      if (result.valid) {
        setTokenData(result.data);
      } else {
        setError(result.error);
      }
      setIsLoading(false);
    }

    checkToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !acceptedTerms) return;
    
    setIsSubmitting(true);
    try {
      const result = await finalizeOnboarding(token, password);
      if (result.success) {
        toast({ title: "Identity Stabilized", description: "Verifying your email node..." });
        
        // Auto-login to establish session for OTP verification
        await signInWithEmailAndPassword(auth, tokenData.email, password);
        
        // Sync session cookie
        const user = auth.currentUser;
        if (user) {
          const idToken = await user.getIdToken();
          await fetch('/api/auth/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });
        }

        router.push('/auth/otp');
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
      <Card className="border-none glass-card p-12 text-center max-w-md mx-auto space-y-8 animate-fade-in-up">
        <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto border border-destructive/20">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
           <h2 className="text-2xl font-black tracking-tight">Invalid Handshake</h2>
           <p className="text-muted-foreground font-medium">{error}</p>
        </div>
        <Button onClick={() => router.push('/auth/login')} variant="outline" className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-xs">
           Return to Entry Gateway
        </Button>
      </Card>
    );
  }

  const isClient = tokenData.roles?.includes('CLIENT');

  return (
    <div className="w-full max-w-md space-y-8 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
          <User className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">Identity Setup</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          {isClient ? 'Enterprise Portal Handshake' : 'Registry Handshake'}: {tokenData.email}
        </p>
      </div>

      <Card className="border-none glass-card shadow-2xl rounded-[2.5rem]">
        <CardHeader className="p-8 md:p-10 pb-4">
          <CardTitle className="text-2xl font-black tracking-tight">Initialize Credentials</CardTitle>
          <CardDescription className="font-medium">
            Greetings, {tokenData.name}. Set your access key to secure your node in the APN mesh.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 md:p-10 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Access Key (Password)
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="pl-12 pr-12 h-14 rounded-2xl"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-5 bg-secondary/10 rounded-[1.5rem] border border-border/50">
              <Checkbox 
                id="terms" 
                checked={acceptedTerms} 
                onCheckedChange={(checked) => setAcceptedTerms(checked === true)} 
              />
              <label htmlFor="terms" className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest cursor-pointer">
                I accept the APN WebWorks Terms of Service and data propagation protocols.
              </label>
            </div>

            <Button type="submit" className="w-full h-14 text-sm uppercase tracking-[0.2em] font-black mt-2 shadow-2xl rounded-2xl" disabled={isSubmitting || password.length < 8 || !acceptedTerms}>
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Stabilize Identity"}
            </Button>
          </form>

          <div className="flex items-center gap-3 p-5 bg-primary/5 rounded-[1.5rem] border border-primary/20">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
            <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
              Identity auditing active. {isClient ? 'Portal access granted upon email verification.' : 'Account activation pending administrative review.'}
            </p>
          </div>
        </CardContent>
      </Card>
      
      <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40">
        AES-256-GCM • SECURE ONBOARDING MESH
      </p>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
        <AcceptInviteContent />
      </Suspense>
    </div>
  );
}
