'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Loader2, ArrowLeft, Cpu, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Business OS - Password Recovery Node
 * Orchestrates the "Lost Key" clinical handshake with premium theme support.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setIsSubmitted(true);
      toast({
        title: "Protocol Initialized",
        description: "Recovery instructions have been dispatched.",
      });
    } catch (error: any) {
      console.error('[AUTH MESH] Recovery Error:', error.code);
      setIsSubmitted(true); // Fail silent for privacy
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden selection:bg-primary/20">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      
      <div className="w-full max-w-md space-y-10 animate-fade-in-up">
        <div className="text-center space-y-4">
          <Link href="/auth/login" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-primary transition-all group mb-4">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1" /> Return to Entry
          </Link>
          <div className="inline-flex w-20 h-20 bg-primary rounded-[2.5rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4 hover:rotate-12 transition-transform duration-500">
            <ShieldAlert className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-none">Identity Recovery</h1>
          <p className="text-muted-foreground font-black uppercase tracking-[0.3em] text-[10px]">
            Access Key Restoration
          </p>
        </div>

        <Card className="border-none glass-card shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden">
          {!isSubmitted ? (
            <>
              <CardHeader className="p-10 pb-6 text-center bg-secondary/5 border-b border-border/10">
                <CardTitle className="text-2xl font-black tracking-tight">Lost Key?</CardTitle>
                <CardDescription className="font-bold text-sm mt-2">
                  Enter your registered corporate email to initialize restoration.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <form onSubmit={handleResetRequest} className="space-y-6">
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">
                      Registered Email Node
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
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-16 rounded-[2rem] text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-4" disabled={isLoading || !email}>
                    {isLoading ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Initializing...</span>
                      </div>
                    ) : (
                      "Dispatch Restoration"
                    )}
                  </Button>
                </form>

                <div className="flex items-start gap-4 p-5 bg-secondary/10 rounded-[2rem] border border-border/50">
                  <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                    Privacy Protocol: We will not confirm if an identity node exists for the provided address.
                  </p>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="p-16 text-center space-y-8 animate-scale-in">
              <div className="w-24 h-24 bg-green-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-green-500/20">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <div className="space-y-3">
                <h3 className="text-3xl font-black tracking-tight">Handshake Dispatched</h3>
                <p className="text-base font-medium text-muted-foreground leading-relaxed">
                  A restoration token has been propagated to <span className="text-primary font-bold">{email}</span> if the record exists.
                </p>
              </div>
              <div className="pt-6">
                <Link href="/auth/login" className="w-full">
                  <Button variant="outline" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs border-border/50">
                    Return to Portal Entry
                  </Button>
                </Link>
              </div>
            </CardContent>
          )}
        </Card>

        <p className="text-center text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
          AES-256 GCM • REGISTRY NODE SECURE
        </p>
      </div>
    </div>
  );
}
