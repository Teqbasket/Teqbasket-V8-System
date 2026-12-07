'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  User, 
  Mail, 
  Lock, 
  Loader2, 
  ShieldCheck, 
  ChevronRight, 
  MessageSquare,
  ArrowLeft,
  Eye,
  EyeOff,
  Zap,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { registerCommenter } from '@/app/actions/user-management';
import { stabilizeNewsletterContact } from '@/app/actions/newsletter';
import { signInWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Checkbox } from '@/components/ui/checkbox';

/**
 * APN Commenter Registration Hub - ACCESSIBILITY OPTIMIZED v17.0
 * High-fidelity public gate for community identity nodes with a focused user experience.
 */
export default function RegisterCommenterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast({ variant: "destructive", title: "Registration Blocked", description: "Your access key must be at least 8 characters long." });
      return;
    }

    setIsLoading(true);
    try {
      // 1. Create Identity Node
      const result = await registerCommenter(form);
      
      if (result.success) {
        // 2. Newsletter Handshake (Public context)
        if (newsletterConsent) {
          await stabilizeNewsletterContact('public-signup', {
            email: form.email,
            name: form.name,
            segment: 'SUBSCRIBER',
            source: 'comment_registration'
          });
        }

        // 3. Sign in to trigger verification
        const userCred = await signInWithEmailAndPassword(auth!, form.email, form.password);
        
        // 4. Dispatch verification handshake
        await sendEmailVerification(userCred.user);
        
        setIsSuccess(true);
        toast({ title: "Identity Initialized", description: "A verification node has been dispatched to your email." });
      } else {
        toast({ variant: "destructive", title: "Handshake Refused", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "System Anomaly", description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
        <Card className="border-none glass-card p-10 md:p-16 text-center max-w-md mx-auto space-y-8 animate-scale-in rounded-[3rem] shadow-3xl">
          <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20">
            <Mail className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black tracking-tight text-gradient uppercase font-headline">Check Your Inbox</h2>
            <p className="text-muted-foreground font-medium text-lg leading-relaxed">
              We have dispatched a verification node to <span className="text-primary font-bold">{form.email}</span>.
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 text-muted-foreground">
              Please verify your email to stabilize your community profile.
            </p>
          </div>
          <Button onClick={() => router.push('/auth/login')} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl">
            Return to Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden selection:bg-primary/20">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      
      <div className="w-full max-w-md space-y-10 animate-fade-in-up">
        <div className="text-center space-y-4">
          <Link href="/blog" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-primary transition-all group mb-4">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Back to Articles
          </Link>
          <div className="inline-flex w-20 h-20 bg-primary rounded-[2.5rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
            <MessageSquare className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">Join Mesh</h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
            Community Identity Registration
          </p>
        </div>

        <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
          <CardHeader className="p-10 pb-6 text-center bg-secondary/5 border-b border-border/10">
            <CardTitle className="text-2xl font-black tracking-tight">Registration</CardTitle>
            <CardDescription className="font-bold text-sm mt-2">Initialize a profile to contribute technical insights.</CardDescription>
          </CardHeader>
          <CardContent className="p-10 space-y-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2.5">
                <Label htmlFor="displayName" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Identity</Label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="displayName"
                    placeholder="Technical Alias" 
                    className="pl-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-bold"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="emailNode" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</Label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="emailNode"
                    type="email" 
                    placeholder="name@email.com" 
                    className="pl-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-bold"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="accessKey" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Access Key</Label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="accessKey"
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••••••" 
                    className="pl-14 pr-14 h-14 rounded-2xl bg-secondary/10 border-border/50 focus:bg-background transition-all font-black"
                    value={form.password}
                    onChange={(e) => setForm({...form, password: e.target.value})}
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors p-1"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div 
                className="p-5 bg-primary/5 rounded-2xl border border-primary/20 flex items-start gap-4 cursor-pointer hover:bg-primary/10 transition-colors" 
                onClick={() => setNewsletterConsent(!newsletterConsent)}
              >
                 <Checkbox 
                  id="newsletterConsent"
                  checked={newsletterConsent} 
                  onCheckedChange={(c) => setNewsletterConsent(c === true)} 
                 />
                 <div className="space-y-1">
                    <Label htmlFor="newsletterConsent" className="text-[10px] font-black uppercase text-primary leading-none cursor-pointer">Intelligence Dispatch</Label>
                    <p className="text-[9px] font-medium text-muted-foreground leading-relaxed">I agree to receive the corporate newsletter and technical updates.</p>
                 </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-4 group"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <div className="flex items-center gap-3">
                    <span>Initialize Profile</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </Button>
            </form>

            <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-[2rem] border border-primary/10">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                Restricted community role. No access to corporate dashboard nodes.
              </p>
            </div>

            <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-widest pt-4">
              Already have a node? <Link href="/auth/login" className="text-primary hover:underline">Sign In</Link>
            </p>
          </CardContent>
        </Card>
        
        <p className="text-center text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
          AES-256 GCM • REGISTRY ISOLATION ACTIVE
        </p>
      </div>
    </div>
  );
}
