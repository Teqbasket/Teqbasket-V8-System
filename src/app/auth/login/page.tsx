'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Cpu, Mail, Lock, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { checkAccountLock, reportAuthFailure, reportAuthSuccess } from '@/app/actions/auth-security';
import { env } from '@/core/config/env';
import { getDefaultPortalForRoles } from '@/core/config/portals';
import { isSafeRedirect } from '@/lib/portal-urls';

/**
 * APN Business OS - Identity Portal
 * Enforces the "Neural Identity Handshake" protocol for all nodes.
 */
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const { toast } = useToast();

  const handleSessionSync = async (user: any) => {
    const idToken = await user.getIdToken();
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    
    if (res.ok) {
      const successData = await reportAuthSuccess(user.uid);
      
      // Determine if we should perform a "Smart Redirect" to a portal subdomain
      const currentHost = window.location.hostname;
      const rootDomain = env.NEXT_PUBLIC_ROOT_DOMAIN;
      const isRoot = currentHost === rootDomain || currentHost === `www.${rootDomain}` || currentHost === 'localhost' || currentHost === '127.0.0.1';
      const useSubdomains = env.NEXT_PUBLIC_TEAM_SUBDOMAIN_MODE === 'true';
      const isProd = process.env.NODE_ENV === 'production';

      // SUBDOMAIN HANDSHAKE: Only trigger if explicitly enabled and NOT on localhost testing
      if (isProd && useSubdomains && isRoot && (redirect === '/dashboard' || redirect === '/')) {
        const targetPortal = getDefaultPortalForRoles(successData.roles || []);
        if (targetPortal.key !== 'ROOT') {
          const { protocol, host } = window.location;
          const newUrl = `${protocol}//${targetPortal.subdomain}.${host}${targetPortal.targetRoute}`;
          
          if (successData.mfaEnabled) {
            router.push(`/auth/mfa?redirect=${encodeURIComponent(newUrl)}`);
          } else {
            // Force full load for cross-origin or subdomain shifts to stabilize cookies
            window.location.href = newUrl;
          }
          return;
        }
      }

      // VALIDATE REDIRECT: Ensure the target node is safe and internal
      const finalRedirect = isSafeRedirect(redirect) ? redirect : '/dashboard';

      if (successData.mfaEnabled) {
        router.push(`/auth/mfa?redirect=${encodeURIComponent(finalRedirect)}`);
      } else {
        /**
         * STABILIZATION PROTOCOL:
         * We utilize window.location.href for the final dashboard entry to force a clean 
         * full-page load. This resolves "Failed to fetch" errors during dev cycles.
         */
        window.location.href = finalRedirect;
      }
    } else {
      throw new Error('Failed to synchronize session');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // 1. Check Lock Status
      const lockStatus = await checkAccountLock(email);
      if (lockStatus.locked) {
        toast({
          title: "Account Locked",
          description: `Security Kernel active. This account is locked until ${new Date(lockStatus.until!).toLocaleTimeString()}.`,
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // 2. Attempt Handshake
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      await handleSessionSync(user);
    } catch (error: any) {
      // 3. Report Failure
      await reportAuthFailure(email, { 
        userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'Server',
      });

      // SECURITY: Generic error message to prevent account enumeration
      toast({
        title: "Access Denied",
        description: "The identity provided could not be verified. Please check your credentials.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden selection:bg-primary/20">
      {/* Background Neural Mesh */}
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      
      <div className="w-full max-w-md space-y-8 animate-fade-in-up">
        <div className="text-center space-y-4">
          <Link href="/" className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4 hover:scale-110 transition-transform duration-500">
            <Cpu className="w-8 h-8 text-primary-foreground" />
          </Link>
          <h1 className="text-4xl font-black tracking-tighter text-gradient">APN Business OS</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
            Neural Identity Handshake Protocol
          </p>
        </div>

        <Card className="border-none glass-card shadow-2xl shadow-primary/5">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-2xl font-black tracking-tight">Portal Entry</CardTitle>
            <CardDescription className="font-medium">Verify your corporate identity to continue.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <form onSubmit={handleEmailLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                  Corporate Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <Input 
                    type="email" 
                    placeholder="email@apn.com" 
                    className="pl-12 h-12"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Access Key
                  </label>
                  <Link 
                    href="/auth/forgot-password" 
                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:opacity-80 transition-opacity"
                  >
                    Lost Key?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    className="pl-12 pr-12 h-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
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

              <Button type="submit" className="w-full h-12 text-sm uppercase tracking-widest font-black mt-2" disabled={isLoading}>
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </div>
                ) : (
                  "Initiate Handshake"
                )}
              </Button>
            </form>

            <div className="flex items-center gap-2 p-4 bg-secondary/20 rounded-2xl border border-border/50">
              <AlertCircle className="w-4 h-4 text-primary shrink-0" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                Identity auditing active. Unauthorized access attempts are logged to the APN Security Kernel.
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
          AES-256 GCM • Session Encrypted • Registry Node 01
        </p>
      </div>
    </div>
  );
}
