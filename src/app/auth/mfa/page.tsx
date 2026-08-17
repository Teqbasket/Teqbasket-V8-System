'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, Loader2, Lock, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { verifyMfaSession } from '@/app/actions/mfa';
import { useUser } from '@/hooks/use-user';
import { isSafeRedirect } from '@/lib/portal-urls';

/**
 * APN MFA Challenge Content
 * Final identity gate before dashboard access.
 */
function MfaChallengeContent() {
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const { user } = useUser();
  const { toast } = useToast();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    try {
      const result = await verifyMfaSession(user.uid, token);
      if (result.success) {
        toast({ title: "Identity Verified", description: "Access to the dashboard has been granted." });
        
        const finalRedirect = isSafeRedirect(redirect) ? redirect : '/dashboard';

        /**
         * CLINICAL REDIRECT:
         * Using window.location.href ensures a full reload after identity stabilization, 
         * preventing Next.js hydration or RSC fetch anomalies post-login.
         */
        window.location.href = finalRedirect;
      } else {
        toast({ 
          variant: "destructive", 
          title: "Verification Failed", 
          description: result.error || "The code provided is incorrect." 
        });
      }
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "System Error", 
        description: "Could not communicate with the Security Kernel." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
          <ShieldCheck className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient">Identity Gate</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          Phase 2: Neural Verification
        </p>
      </div>

      <Card className="border-none glass-card shadow-2xl">
        <CardHeader className="p-8 pb-4">
          <CardTitle className="text-2xl font-black tracking-tight">Security Token</CardTitle>
          <CardDescription className="font-medium">Enter the 6-digit code from your authenticator app.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <form onSubmit={handleVerify} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Authenticator Token
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <Input 
                  type="text" 
                  placeholder="000 000" 
                  className="pl-12 h-14 text-2xl tracking-[0.5em] font-black text-center"
                  value={token}
                  onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  maxLength={6}
                  autoFocus
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-sm uppercase tracking-widest font-black mt-2" disabled={isLoading || token.length < 6}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </div>
              ) : (
                "Unlock Registry"
              )}
            </Button>
          </form>

          <div className="flex items-center gap-2 p-4 bg-secondary/20 rounded-2xl border border-border/50">
            <AlertCircle className="w-4 h-4 text-primary shrink-0" />
            <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
              Identity auditing is active. Multiple failed attempts will result in account lockdown.
            </p>
          </div>
        </CardContent>
      </Card>

      <button 
        onClick={() => window.location.href = '/auth/login'}
        className="w-full text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-primary transition-colors"
      >
        Return to Primary Entry
      </button>
    </div>
  );
}

export default function MfaChallengePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
        <MfaChallengeContent />
      </Suspense>
    </div>
  );
}
