'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/core/firebase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Loader2, ArrowLeft, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Business OS - Password Recovery Node
 * Orchestrates the "Lost Key" clinical handshake.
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
      // 1. Initialize Firebase Handshake
      await sendPasswordResetEmail(auth, email);
      
      // 2. Transition to Success Mesh
      setIsSubmitted(true);
      toast({
        title: "Protocol Initialized",
        description: "Recovery instructions have been dispatched if the node exists.",
      });
    } catch (error: any) {
      // SECURITY: We still transition to success state or show a generic message 
      // to prevent identity discovery, unless it's a critical system error.
      console.error('[AUTH MESH] Recovery Error:', error.code);
      
      if (error.code === 'auth/invalid-email') {
        toast({
          variant: "destructive",
          title: "Invalid Parameter",
          description: "The email address provided does not match protocol formats.",
        });
      } else {
        // Fallback to success state to maintain privacy
        setIsSubmitted(true);
      }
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
          <Link href="/auth/login" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-primary transition-colors group mb-4">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Return to Entry
          </Link>
          <div className="inline-flex w-16 h-16 bg-primary rounded-[2rem] items-center justify-center shadow-2xl shadow-primary/20 mb-4">
            <Cpu className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-gradient leading-none">Identity Recovery</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-[10px]">
            Access Key Restoration Protocol
          </p>
        </div>

        <Card className="border-none glass-card shadow-2xl">
          {!isSubmitted ? (
            <>
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black tracking-tight">Lost Key?</CardTitle>
                <CardDescription className="font-medium">
                  Enter your registered corporate email to initialize the restoration handshake.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <form onSubmit={handleResetRequest} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                      Registered Email Node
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
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-12 text-sm uppercase tracking-widest font-black mt-2" disabled={isLoading || !email}>
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Initializing...</span>
                      </div>
                    ) : (
                      "Dispatch Restoration"
                    )}
                  </Button>
                </form>

                <div className="flex items-center gap-2 p-4 bg-secondary/20 rounded-2xl border border-border/50">
                  <AlertCircle className="w-4 h-4 text-primary shrink-0" />
                  <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                    Identity auditing active. For security, we will not confirm if an account exists for this node.
                  </p>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="p-12 text-center space-y-8 animate-scale-in">
              <div className="w-20 h-20 bg-green-500/10 rounded-[2rem] flex items-center justify-center mx-auto border border-green-500/20">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-black tracking-tight">Handshake Dispatched</h3>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  If an account is stabilized for <span className="text-primary font-bold">{email}</span>, a restoration token has been propagated to your inbox.
                </p>
              </div>
              <div className="pt-4">
                <Link href="/auth/login" className="w-full">
                  <Button variant="outline" className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-xs">
                    Return to Portal Entry
                  </Button>
                </Link>
              </div>
            </CardContent>
          )}
        </Card>

        <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
          AES-256 GCM • REGISTRY NODE SECURE
        </p>
      </div>
    </div>
  );
}
