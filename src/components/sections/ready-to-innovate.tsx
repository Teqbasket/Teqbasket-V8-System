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
 * Recalibrated for a compact vertical length.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-12 md:py-16 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <div className="max-w-7xl mx-auto px-6">
        <GlassCard className="relative p-10 md:p-16 overflow-hidden border-primary/20 shadow-[0_40px_80px_-20px_rgba(var(--apn-navy),0.2)] flex flex-col md:flex-row items-center justify-between gap-12 group rounded-[3.5rem] bg-card/60 backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] -mr-48 -mt-48 rounded-full group-hover:bg-primary/10 transition-all duration-1000" />
          
          <div className="space-y-6 relative z-10 text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
               <Zap className="w-3.5 h-3.5" /> Discovery Protocol
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground leading-[0.95] font-headline">
              Ready to Innovate?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground font-medium leading-relaxed max-w-lg opacity-90">
              Initialize a clinical technical audit and stabilize your operational roadmap for planetary scale.
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6">
             <Link href="/bookings/new">
                <GlassButton className="px-14 py-6 bg-primary text-primary-foreground border-primary shadow-2xl h-auto text-sm group/btn rounded-2xl">
                  Request Audit
                  <ArrowRight className="w-5 h-5 ml-4 group-hover/btn:translate-x-2 transition-transform" />
                </GlassButton>
             </Link>
             <div className="flex items-center gap-3 opacity-60 select-none">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-[0.5em] text-foreground">Secure Handshake Verified</span>
             </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
