'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ChevronRight, ShieldCheck, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassButton } from '@/components/shared/glass';

/**
 * APN Pre-Footer CTA Section
 * High-fidelity "Ready to Innovate" gateway with optimized spacing.
 * Recalibrated for a very compact vertical length.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-4 md:py-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <div className="max-w-7xl mx-auto px-6">
        <GlassCard className="relative p-6 md:p-10 overflow-hidden border-primary/20 shadow-[0_40px_80px_-20px_rgba(var(--apn-navy),0.2)] flex flex-col md:flex-row items-center justify-between gap-8 group rounded-[2.5rem] bg-card/60 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] -mr-48 -mt-48 rounded-full group-hover:bg-primary/10 transition-all duration-1000" />
          
          <div className="space-y-4 relative z-10 text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2.5 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[8px] font-black text-primary uppercase tracking-[0.4em]">
               <Zap className="w-3 h-3" /> Discovery Protocol
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground leading-[0.95] font-headline uppercase">
              Ready to Innovate?
            </h2>
            <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed max-w-lg opacity-90">
              Initialize a clinical technical audit and stabilize your operational roadmap for planetary scale.
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-4">
             <Link href="/bookings/new">
                <GlassButton className="px-10 py-4 bg-primary text-primary-foreground border-primary shadow-2xl h-auto text-[10px] font-black uppercase tracking-widest group/btn rounded-xl">
                  Request Audit
                  <ArrowRight className="w-4 h-4 ml-3 group-hover/btn:translate-x-1.5 transition-transform" />
                </GlassButton>
             </Link>
             <div className="flex items-center gap-2.5 opacity-60 select-none">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-foreground">Secure Handshake</span>
             </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
