'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ArrowRight,
  User,
  Send,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Pre-Footer CTA Section - ULTRA COMPACT RECALIBRATION v12.0
 * 
 * Orchestrates the "Ready to Innovate?" bar with centered identity protection mesh.
 * - Centered capsule geometry.
 * - Integrated security badge at top-center.
 * - Italic bold uppercase narrative.
 * - Optimized for ultra-small vertical length.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-2 md:py-4 relative overflow-hidden flex flex-col items-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-10" />
      
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center">
        
        {/* THE COMMAND CAPSULE */}
        <div className="max-w-5xl w-full bg-[#050b16] border border-white/10 rounded-[2rem] md:rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.5)] p-4 md:p-6 flex flex-col items-center justify-center gap-4 group relative overflow-hidden">
          
          {/* 🔐 INTEGRATED IDENTITY MESH: Centered Header */}
          <div className="flex items-center justify-center gap-3 opacity-30 select-none animate-fade-in-up">
             <ShieldCheck className="w-3.5 h-3.5 text-primary" />
             <span className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground">Identity Protected Mesh Handshake</span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between w-full gap-6 md:gap-12">
            
            <div className="flex items-center gap-6 md:gap-10 flex-1 justify-center md:justify-start">
              {/* 🛫 ICON NODE */}
              <div className="relative shrink-0 hidden sm:block">
                 <div className="w-12 h-12 rounded-full border border-green-500/20 bg-[#0a1526] flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.1)] group-hover:scale-105 transition-transform duration-500">
                    <div className="w-10 h-10 rounded-full border border-green-500/30 flex items-center justify-center">
                      <Send className="w-4 h-4 text-green-500 -rotate-45" strokeWidth={1.5} />
                    </div>
                 </div>
              </div>

              {/* 📝 NARRATIVE MESH */}
              <div className="text-center md:text-left space-y-0.5">
                 <h2 className="text-2xl md:text-3xl font-black italic tracking-tight text-white leading-none uppercase font-headline">
                    Ready to Innovate?
                 </h2>
                 <p className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] opacity-40">
                    Architect your next solution.
                 </p>
              </div>
            </div>

            {/* 🔘 INTERACTION NODES */}
            <div className="flex items-center gap-3 relative z-10 w-full md:w-auto">
               <Link href="/auth/login" className="flex-1 md:flex-none">
                  <button className="w-full inline-flex items-center justify-center gap-2 px-6 h-11 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all">
                     <User className="w-3.5 h-3.5 opacity-40" />
                     Portal
                  </button>
               </Link>
               
               <Link href="/bookings/new" className="flex-1 md:flex-none">
                  <button className="w-full inline-flex items-center justify-center gap-3 px-10 h-11 bg-[#76ff03] hover:bg-[#64dd17] text-black text-[10px] font-black uppercase tracking-[0.1em] rounded-xl shadow-xl shadow-[#76ff03]/20 group/btn transition-all">
                    Request Audit
                    <ArrowRight className="w-3.5 h-3.5 group/btn-arrow group-hover/btn:translate-x-1 transition-transform" />
                  </button>
               </Link>
            </div>
          </div>

          {/* Subtle Reflective Pass */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
        </div>

        {/* COMPLIANCE TERMINUS - Subtle Sub-label */}
        <div className="mt-6 flex items-center justify-center gap-3 opacity-20 select-none">
           <ShieldCheck className="w-3 h-3 text-primary" />
           <span className="text-[7px] font-black uppercase tracking-[0.5em] text-muted-foreground">APN OS-V8.0-KERNEL • SECURE REGISTRY NODE</span>
        </div>
      </div>
    </section>
  );
}
