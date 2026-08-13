'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, ChevronRight, ShieldCheck, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, GlassButton } from '@/components/shared/glass';

/**
 * APN Pre-Footer CTA Section
 * High-fidelity "Ready to Innovate" gateway.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <div className="max-w-7xl mx-auto px-6">
        <GlassCard className="relative p-12 md:p-24 overflow-hidden border-primary/20 shadow-[0_50px_100px_-20px_rgba(var(--apn-navy),0.15)] flex flex-col md:flex-row items-center justify-between gap-12 group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] -mr-64 -mt-64 rounded-full group-hover:bg-primary/10 transition-all duration-1000" />
          
          <div className="space-y-8 relative z-10 text-center md:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
               <Zap className="w-3.5 h-3.5" /> Discovery Protocol
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none">
              Ready to Innovate?
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground font-medium leading-relaxed">
              Initialize a clinical technical audit and stabilize your operational roadmap for planetary scale.
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6">
             <Link href="/bookings/new">
                <GlassButton className="px-16 py-6 bg-primary text-primary-foreground border-primary shadow-2xl h-auto text-sm group/btn">
                  Request Audit
                  <ArrowRight className="w-5 h-5 ml-3 group-hover/btn:translate-x-2 transition-transform" />
                </GlassButton>
             </Link>
             <div className="flex items-center gap-3 opacity-40 select-none">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Secure Handshake Initialized</span>
             </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
