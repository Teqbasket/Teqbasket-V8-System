'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Loader2, CheckCircle2, AlertCircle, Cpu, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

function ResetPasswordContent() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const { toast } = useToast();

  useEffect(() => {
    async function verifyCode() {
      if (!oobCode) {
        setError('Missing restoration token.');
        setIsLoading(false);
        return;
      }

      try {
        const userEmail = await verifyPasswordResetCode(auth, oobCode);
        setEmail(userEmail);
      } catch (err: any) {
        setError('Restoration token is invalid or has expired.');
      } finally {
        setIsLoading(false);
      }
    }

    verifyCode();
  }, [oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode || password.length < 12) return;

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setIsSuccess(true);
      toast({ title: "Access Key Restored", description: "Your credentials have been stabilized." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Handshake Failed", description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Verifying Restoration Node...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-none glass-card p-12 text-center max-w-md mx-auto space-y-8 animate-fade-in-up">
        <div className="w-20 h-20 bg-destructive/10 rounded-2xl flex items-center justify-center mx-auto border border-destructive/20">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
           <h2 className="text-2xl font-black tracking-tight">Invalid Restoration</h2>
           <p className="text-muted-foreground font-medium">{error}</p>
        </div>
        <Button onClick={() => router.push('/auth/forgot-password')} variant="outline" className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-xs">
           Request New Token
        </Button>
      </Card>
    );
  }

  if (isSuccess) {
    return (
      <Card className="border-none glass-card p-16 text-center max-w-md mx-auto space-y-8 animate-scale-in">
        <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black tracking-tight">Identity Secured</h2>
          <p className="text-muted-foreground font-medium text-lg">
            Your access key has been successfully updated in the registry.
          </p>
        </div>
        <Button onClick={() => router.push('/auth/login')} className="w-full h-14 shadow-2xl">
          Return to Portal Entrance
        </Button>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-md space-y-8 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
          <Lock className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">New Access Key</h1>
        <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
          Identity Handshake: {email}
        </p>
      </div>

      <Card className="border-none glass-card shadow-2xl rounded-[2.5rem]">
        <CardHeader className="p-8 md:p-10 pb-4">
          <CardTitle className="text-2xl font-black tracking-tight">Update Credentials</CardTitle>
          <CardDescription className="font-medium">
            Set a new high-entropy access key to restore your node access.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 md:p-10 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                New Access Key
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="pl-12 pr-12 h-14 rounded-2xl font-black"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={12}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-2 ml-1">
                 Minimum 12 characters for registry stabilization.
              </p>
            </div>

            <Button type="submit" className="w-full h-14 text-sm uppercase tracking-[0.2em] font-black mt-2 shadow-2xl rounded-2xl" disabled={isSubmitting || password.length < 12}>
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Update Registry Node"}
            </Button>
          </form>

          <div className="flex items-center gap-2 p-4 bg-secondary/20 rounded-2xl border border-border/50">
            <AlertCircle className="w-4 h-4 text-primary shrink-0" />
            <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
              Identity auditing active. This session is forensicially logged.
            </p>
          </div>
        </CardContent>
      </Card>
      
      <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40">
        AES-256-GCM • SECURE RESTORATION MESH
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}
