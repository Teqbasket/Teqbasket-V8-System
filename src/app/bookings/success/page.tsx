'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  CheckCircle2, 
  Rocket, 
  ShieldCheck, 
  ArrowRight,
  ClipboardList,
  Mail,
  Zap,
  Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';

/**
 * APN Mission Stabilized Viewport - SUCCESS v1.0
 * 
 * Clinical landing node for project discovery submission and payment confirmation.
 * Projects the unique Registry ID and next operational steps.
 */
function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get('id');
  const sessionId = searchParams.get('session_id');

  return (
    <div className="max-w-3xl mx-auto text-center space-y-12 animate-fade-in-up">
      <div className="space-y-6">
        <div className="w-24 h-24 bg-green-500/10 rounded-[3rem] flex items-center justify-center mx-auto border border-green-500/20 shadow-2xl">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <div className="space-y-3">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
            {sessionId ? 'Deposit Verified' : 'Mission Stabilized'}
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl mx-auto leading-relaxed">
            Your project discovery mission has been forensicially synchronized with our registry.
          </p>
        </div>
      </div>

      <Card className="border-none glass-card p-10 md:p-16 rounded-[4rem] shadow-3xl bg-primary/5 border border-primary/10 overflow-hidden relative">
         <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12">
            <Rocket className="w-48 h-48" />
         </div>

         <CardContent className="p-0 space-y-12 relative z-10">
            <div className="space-y-4">
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary opacity-60">Registry Protocol Node</p>
               <Badge variant="outline" className="text-2xl font-black font-mono px-8 py-3 rounded-2xl bg-background border-primary/40 text-primary shadow-xl">
                  {id || 'INITIALIZING...'}
               </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
               <div className="p-6 bg-background/50 rounded-3xl border border-border/50 flex gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0 border border-primary/20">
                     <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Confirmation Dispatch</p>
                     <p className="text-xs font-medium text-muted-foreground">A branded acknowledgment has been propagated to your email node.</p>
                  </div>
               </div>
               <div className="p-6 bg-background/50 rounded-3xl border border-border/50 flex gap-4">
                  <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center shrink-0 border border-accent/20">
                     <Zap className="w-5 h-5 text-accent" />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest text-accent">Discovery Sequence</p>
                     <p className="text-xs font-medium text-muted-foreground">A technical orchestrator will initiate contact within 12 business hours.</p>
                  </div>
               </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row justify-center gap-4">
               <Button onClick={() => router.push('/')} variant="outline" className="h-14 px-12 rounded-2xl font-black uppercase text-xs tracking-widest border-border/50 bg-background/50">
                  Return Home
               </Button>
               <Button onClick={() => router.push('/portfolio')} className="h-14 px-12 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl bg-primary text-white gap-3 group">
                  Explore Ecosystem <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
               </Button>
            </div>
         </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-3 opacity-40 select-none">
        <ShieldCheck className="w-5 h-5 text-primary" />
        <p className="text-[9px] font-black uppercase tracking-[0.5em]">APN-MISSION-SUCCESS • REGISTRY NODE SECURE</p>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <PublicLayoutShell>
      <div className="min-h-screen bg-background p-6 md:p-12 lg:p-24 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
        <Suspense fallback={<Loader2 className="w-10 h-10 animate-spin text-primary" />}>
          <SuccessContent />
        </Suspense>
      </div>
    </PublicLayoutShell>
  );
}
