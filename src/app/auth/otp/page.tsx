'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Loader2, Lock, AlertCircle, RefreshCcw, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { verifyEmailOtp, initiateEmailOtp } from '@/app/actions/otp';

/**
 * APN OTP Challenge Node - STABILIZED v2.2
 * 
 * Secondary identity gate for email verification.
 * Recalibrated to trigger initial dispatch upon mount.
 */
function OtpContent() {
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [initialSent, setInitialSent] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const { user, loading: userLoading } = useUser();
  const { toast } = useToast();

  const handleResend = async (silent = false) => {
    if (!user || (!silent && cooldown > 0)) return;
    
    if (!silent) setIsResending(true);
    try {
      const result = await initiateEmailOtp(user.uid, user.email!);
      if (result.success) {
        if (!silent) toast({ title: "Token Dispatched", description: "Check your corporate inbox." });
        setCooldown(60);
      } else if (!silent) {
        toast({ variant: "destructive", title: "Resend Blocked", description: result.error });
      }
    } catch (error) {
      if (!silent) toast({ variant: "destructive", title: "System Error", description: "Could not dispatch token." });
    } finally {
      if (!silent) setIsResending(false);
    }
  };

  // Initial OTP Dispatch Mesh
  useEffect(() => {
    if (!userLoading && user && !initialSent) {
      handleResend(true);
      setInitialSent(true);
    }
  }, [user, userLoading, initialSent]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    try {
      const result = await verifyEmailOtp(user.uid, token);
      if (result.success) {
        toast({ title: "Identity Confirmed", description: "Email node stabilized. Redirecting to hub..." });
        
        /**
         * CLINICAL REDIRECT:
         * Using window.location.href ensures a full reload after identity stabilization, 
         * preventing Next.js hydration or RSC fetch anomalies post-login.
         */
        window.location.href = redirect;
      } else {
        toast({ 
          variant: "destructive", 
          title: "Verification Failed", 
          description: result.error || "Incorrect token." 
        });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "System Error", description: "Security Kernel timeout." });
    } finally {
      setIsLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center p-24">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-8 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
          <Mail className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient">Email Sync</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          Phase 3: Digital Handshake • {user?.email}
        </p>
      </div>

      <Card className="border-none glass-card shadow-2xl">
        <CardHeader className="p-8 pb-4">
          <CardTitle className="text-2xl font-black tracking-tight">One-Time Token</CardTitle>
          <CardDescription className="font-medium">Enter the 6-digit code sent to your email to verify your identity node.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <form onSubmit={handleVerify} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Verification Token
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
                  autoComplete="one-time-code"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-sm uppercase tracking-widest font-black mt-2 shadow-2xl" disabled={isLoading || token.length < 6}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Verify Token"}
            </Button>
          </form>

          <div className="space-y-4">
            <Button 
              variant="ghost" 
              onClick={() => handleResend()} 
              disabled={isResending || cooldown > 0}
              className="w-full text-[10px] font-black uppercase tracking-widest"
            >
              {isResending ? (
                <Loader2 className="w-3 h-3 animate-spin mr-2" />
              ) : (
                <RefreshCcw className="w-3 h-3 mr-2" />
              )}
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Verification Token"}
            </Button>

            <div className="flex items-center gap-2 p-4 bg-primary/5 rounded-2xl border border-primary/20">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                Initial token dispatched to {user?.email}. Registry auditing active.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <button 
        onClick={() => router.push('/auth/login')}
        className="w-full text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-primary transition-colors"
      >
        Abort Handshake
      </button>
    </div>
  );
}

export default function EmailOtpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
        <OtpContent />
      </Suspense>
    </div>
  );
}
