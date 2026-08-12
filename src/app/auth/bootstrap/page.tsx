'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, Loader2, Lock, User, Eye, EyeOff, Cpu, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { bootstrapFirstAdmin } from '@/app/actions/user-management';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/core/firebase/client';

/**
 * APN System Bootstrap Node
 * Highly restricted initialization gate for the first SUPER_ADMIN.
 */
export default function SystemBootstrapPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const result = await bootstrapFirstAdmin(form);
      if (result.success) {
        toast({ title: "System Bootstrapped", description: "Identity node stabilized. Authenticating..." });
        
        // Finalize login session
        const userCred = await signInWithEmailAndPassword(auth, form.email, form.password);
        const idToken = await userCred.user.getIdToken();
        
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        });

        router.push('/dashboard');
      } else {
        toast({ variant: "destructive", title: "Bootstrap Terminated", description: result.error });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Kernel Panic", description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
      
      <div className="w-full max-w-md space-y-8 animate-fade-in-up">
        <div className="text-center space-y-4">
          <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
            <Cpu className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">System Bootstrap</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
            Master Identity Initialization
          </p>
        </div>

        <Card className="border-none glass-card shadow-2xl rounded-[2.5rem]">
          <CardHeader className="p-8 md:p-10 pb-4">
            <CardTitle className="text-2xl font-black tracking-tight">Claim Super Admin</CardTitle>
            <CardDescription className="font-medium">
              Establish the definitive master node for the APN Business OS.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 md:p-10 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <Input 
                    placeholder="Master Administrator" 
                    className="pl-12 h-14 rounded-2xl"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Node</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <Input 
                    type="email" 
                    placeholder="admin@entity.com" 
                    className="pl-12 h-14 rounded-2xl"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Access Key (Password)</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    className="pl-12 pr-12 h-14 rounded-2xl"
                    value={form.password}
                    onChange={(e) => setForm({...form, password: e.target.value})}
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
              </div>

              <Button type="submit" className="w-full h-14 text-sm uppercase tracking-[0.2em] font-black mt-2 shadow-2xl rounded-2xl" disabled={isProcessing || !form.email || !form.name || form.password.length < 12}>
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Stabilize Master Node"}
              </Button>
            </form>

            <div className="flex items-center gap-3 p-5 bg-orange-500/5 rounded-[1.5rem] border border-orange-500/20">
              <AlertCircle className="w-5 h-5 text-orange-500 shrink-0" />
              <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                Bootstrap mode restricted. This gate is only accessible when zero administrative identities exist in the current registry.
              </p>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40">
          APN-KERNEL-INIT • MASTER COMMAND 01
        </p>
      </div>
    </div>
  );
}
