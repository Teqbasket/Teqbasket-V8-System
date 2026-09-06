'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Cpu, Mail, Lock, Loader2, Eye, EyeOff, ShieldCheck, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { checkAccountLock, reportAuthFailure, reportAuthSuccess } from '@/app/actions/auth-security';
import { env } from '@/core/config/env';
import { getDefaultPortalForRoles } from '@/core/config/portals';
import { isSafeRedirect } from '@/lib/portal-urls';

/**
 * APN Business OS - Login Node
 * Enforces the "Neural Identity Handshake" protocol with a premium, theme-aware UI.
 * Hardened for Super Admin redirection and session stabilization.
 */
function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const { toast } = useToast();

  const handleSessionSync = async (user: any) => {
    try {
      setStatusMessage("Synchronizing Session...");
      const idToken = await user.getIdToken();
      
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      
      if (!res.ok) {
        throw new Error('Registry synchronization failed.');
      }

      setStatusMessage("Resolving Identity...");
      // 2. Perform Registry Update & Role Handshake
      // This is a server action that ensures the Firestore user profile exists and is updated.
      const successData = await reportAuthSuccess(user.uid);
      
      if (!successData.success) {
        throw new Error("Identity node failed to stabilize.");
      }

      setStatusMessage("Calibrating Portal...");
      const currentHost = window.location.hostname;
      const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
      const isRoot = currentHost === rootDomain || currentHost === `www.${rootDomain}`;
      const useSubdomains = env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE === 'true';
      const isProd = process.env.NODE_ENV === 'production';

      // 3. Resolve Target Route based on Identity Roles
      const targetPortal = getDefaultPortalForRoles(successData.roles || []);
      
      let finalRedirect = (redirectParam && isSafeRedirect(redirectParam)) 
        ? redirectParam 
        : targetPortal.targetRoute || '/dashboard';

      // Advanced Subdomain Routing Protocol (Production Only)
      if (isProd && useSubdomains && isRoot && (!redirectParam || redirectParam === '/dashboard')) {
        if (targetPortal.key !== 'ROOT') {
          const { protocol, host } = window.location;
          finalRedirect = `${protocol}//${targetPortal.subdomain}.${host}${targetPortal.targetRoute}`;
        }
      }

      // 4. Execution Node: Clinical Redirect
      // If MFA is enabled, we always route to MFA challenge first
      if (successData.mfaEnabled) {
        router.push(`/auth/mfa?redirect=${encodeURIComponent(finalRedirect)}`);
      } else {
        /**
         * CLEAN HANDOVER:
         * Using window.location.href ensures the browser re-evaluates the cookie mesh 
         * and middleware for the target portal, preventing 'Access Denied' bounces 
         * during auth initialization.
         */
        window.location.href = finalRedirect;
      }
    } catch (e: any) {
      console.error('[AUTH] Handshake failure:', e.message);
      toast({ 
        variant: "destructive", 
        title: "Sync Anomaly", 
        description: e.message || "Identity node failed to stabilize. Verify connection and try again." 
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
    
    try {
      const lockStatus = await checkAccountLock(email);
      if (lockStatus.locked) {
        toast({
          title: "Account Locked",
          description: `Security Kernel active. Node locked until ${new Date(lockStatus.until!).toLocaleTimeString()}.`,
          variant: "destructive",
        });
        setIsLoading(false);
        setStatusMessage(null);
        return;
      }

      const { user } = await signInWithEmailAndPassword(auth, email, password);
      await handleSessionSync(user);

    } catch (error: any) {
      await reportAuthFailure(email, { 
        userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'Server',
      });

      toast({
        title: "Access Denied",
        description: "The identity provided could not be verified. Check credentials.",
        variant: "destructive",
      });
      setIsLoading(false);
      setStatusMessage(null);
    }
  };

  return (
    <div className="w-full max-w-md space-y-10 animate-fade-in-up">
      <div className="text-center space-y-4">
        <Link href="/" className="inline-flex w-20 h-20 bg-primary rounded-[2.5rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4 hover:scale-110 transition-transform duration-500 group">
          <Cpu className="w-10 h-10 text-primary-foreground group-hover:rotate-90 transition-transform duration-700" />
        </Link>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-none text-foreground font-headline">APN OS</h1>
        <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
          Neural Identity Handshake
        </p>
      </div>

      <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
        <CardHeader className="p-10 pb-6 text-center bg-secondary/5 border-b border-border/10">
          <CardTitle className="text-2xl font-black tracking-tight uppercase">Portal Entry</CardTitle>
          <CardDescription className="font-bold text-sm mt-2">Verify your corporate identity to continue.</CardDescription>
        </CardHeader>
        <CardContent className="p-10 space-y-8">
          <form onSubmit={handleEmailLogin} className="space-y-6">
            <div className="space-y-2.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">
                Corporate Email Node
              </label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  type="email" 
                  placeholder="officer@apnwebworks.ca" 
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
                  Restore Key
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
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
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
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
                  <span>{statusMessage || 'Verifying...'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                   <span>Initiate Handshake</span>
                   <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-[2rem] border border-primary/10">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
              Identity auditing active. Every handshake is forensicially logged within the APN Security Kernel for mesh protection.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-6 opacity-40 select-none">
        <p className="text-[9px] font-black uppercase tracking-[0.4em]">
          AES-256 GCM • SECURE REGISTRY NODE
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
