
'use client';

import React, { useState, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Cpu, Mail, Lock, Loader2, Eye, EyeOff, ShieldCheck, ChevronRight, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { checkAccountLock, reportAuthFailure, reportAuthSuccess } from '@/app/actions/auth-security';
import { isSafeRedirect } from '@/lib/portal-urls';
import { useUser } from '@/hooks/use-user';
import { useDocMesh } from '@/hooks/use-db-client';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * Sign In Page - SECURITY HARDENED v2.8
 * 
 * Orchestrates identity handshakes with support for MFA and OTP verification nodes.
 * ENFORCED: Pending Approval protocol to prevent unauthorized dashboard access.
 */
function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [approvalNotice, setApprovalNotice] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const { toast } = useToast();
  const { user: authUser, loading: authLoading } = useUser();

  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');
  const logoUrl = normalizeStorageUrl(branding?.logoPrimary || null);

  // Redirect if already authenticated and session is stabilized
  useEffect(() => {
    if (!authLoading && authUser && document.cookie.includes('__apn_session_active=true')) {
      const finalRedirect = (redirectParam && isSafeRedirect(redirectParam)) 
        ? redirectParam 
        : '/dashboard';
      router.push(finalRedirect);
    }
  }, [authUser, authLoading, redirectParam, router]);

  const handleSessionSync = async (user: any) => {
    try {
      setStatusMessage("Connecting...");
      const idToken = await user.getIdToken();
      
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      
      if (!res.ok) throw new Error('Session Handshake Failure.');

      setStatusMessage("Verifying Identity...");
      const successData = await reportAuthSuccess(user.uid);
      
      if (!successData || !successData.success) {
        throw new Error(successData?.error || "Registry Access Refused.");
      }

      // --- SECURITY MESH: PENDING APPROVAL GATE ---
      if (successData.status === 'pending_approval') {
        setApprovalNotice(true);
        setIsLoading(false);
        setStatusMessage(null);
        return;
      }

      setStatusMessage("Redirecting...");
      
      const finalRedirect = (redirectParam && isSafeRedirect(redirectParam)) 
        ? redirectParam 
        : '/dashboard';

      // --- SECURITY MESH REDIRECTION LOGIC ---
      
      // 1. Identity Verification Priority (Email OTP)
      if (successData.requireVerification) {
        router.push(`/auth/otp?redirect=${encodeURIComponent(finalRedirect)}`);
        return;
      }

      // 2. Multi-Factor Authentication Priority (App Authenticator)
      if (successData.mfaEnabled || successData.mfaEnforced) {
        router.push(`/auth/mfa?redirect=${encodeURIComponent(finalRedirect)}`);
        return;
      }

      // 3. Direct Entry
      window.location.href = finalRedirect;
    } catch (e: any) {
      const errorMsg = e?.message || "Access node synchronization failed.";
      console.error('[AUTH] Protocol failure:', errorMsg);
      toast({ 
        variant: "destructive", 
        title: "Security Anomaly", 
        description: errorMsg 
      });
      setIsLoading(false);
      setStatusMessage(null);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setStatusMessage("Authenticating...");
    setApprovalNotice(false);
    
    try {
      const lockStatus = await checkAccountLock(email);
      if (lockStatus.locked) {
        toast({
          title: "Account Locked",
          description: lockStatus.reason || `Registry lock active until ${new Date(lockStatus.until!).toLocaleTimeString()}.`,
          variant: "destructive",
        });
        setIsLoading(false);
        setStatusMessage(null);
        return;
      }

      const { user } = await signInWithEmailAndPassword(auth!, email, password);
      await handleSessionSync(user);

    } catch (error: any) {
      await reportAuthFailure(email, { 
        userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'Server',
      });

      toast({
        title: "Access Denied",
        description: error?.message || "Check your email and password.",
        variant: "destructive",
      });
      setIsLoading(false);
      setStatusMessage(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-4">Initializing Auth...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-10 animate-fade-in-up">
      <div className="text-center space-y-6">
        <Link href="/" className="inline-flex items-center justify-center group mb-4">
          {logoUrl ? (
            <div className="relative h-16 w-64 md:w-80 transition-all duration-700 hover:scale-105">
               <Image src={logoUrl} alt="APN" fill className="object-contain" unoptimized />
            </div>
          ) : (
            <div className="w-20 h-20 bg-primary rounded-[2.5rem] items-center justify-center flex shadow-2xl shadow-primary/20">
              <Cpu className="w-10 h-10 text-primary-foreground" />
            </div>
          )}
        </Link>
        <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
          Identity Handshake Gate
        </p>
      </div>

      <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
        <CardHeader className="p-10 pb-6 text-center bg-secondary/5 border-b border-border/10">
          <CardTitle className="text-2xl font-black tracking-tight uppercase">Sign In</CardTitle>
          <CardDescription className="font-bold text-sm mt-2">Access your authorized business portal.</CardDescription>
        </CardHeader>
        <CardContent className="p-10 space-y-8">
          {approvalNotice ? (
            <div className="space-y-6 animate-fade-in-up">
               <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                  <ShieldAlert className="w-8 h-8 text-primary" />
               </div>
               <div className="text-center space-y-2">
                  <h4 className="text-xl font-black tracking-tight uppercase">Awaiting Approval</h4>
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    Your identity has been established, but access to the dashboard mesh requires administrative review.
                  </p>
               </div>
               <Button onClick={() => setApprovalNotice(false)} variant="outline" className="w-full rounded-2xl h-12 uppercase font-black text-[10px] tracking-widest">
                  Back to Login
               </Button>
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-6">
              <div className="space-y-2.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">
                  Email Node
                </label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="email" 
                    placeholder="name@company.com" 
                    className="pl-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-bold"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary">
                    Access Key
                  </label>
                  <Link 
                    href="/auth/forgot-password" 
                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-accent transition-colors"
                  >
                    Lost Key?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 z-20">
                    <Lock className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  </div>
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••••••" 
                    className="pl-14 pr-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-black"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1 z-20"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-4 group" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{statusMessage || 'Connecting...'}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span>Sign In</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </Button>
            </form>
          )}

          <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-[2rem] border border-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
              Secure System Node. Connection forensic logging is active.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-6 opacity-40 select-none">
        <p className="text-[9px] font-black uppercase tracking-[0.4em]">
          AES-256 GCM • SECURE SYSTEM CONNECTION
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden selection:bg-primary/20">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      <Suspense fallback={<Loader2 className="w-12 h-12 text-primary animate-spin" />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
