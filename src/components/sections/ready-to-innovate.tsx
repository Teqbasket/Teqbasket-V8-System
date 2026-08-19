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
 * APN Pre-Footer CTA Section - HIGH FIDELITY VISUAL SYNC v10.0
 * 
 * Matches the provided visual reference exactly:
 * - Centered capsule geometry.
 * - Italic bold uppercase narrative.
 * - Green technical icon node.
 * - Ultra-compact vertical footprint.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-4 md:py-6 relative overflow-hidden flex flex-col items-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-10" />
      
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center">
        
        {/* THE COMMAND CAPSULE */}
        <div className="max-w-5xl w-full bg-[#050b16] border border-white/10 rounded-full md:rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.5)] p-2 md:p-3 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-12 group relative overflow-hidden min-h-[70px]">
          
          <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 flex-1 justify-center md:justify-start md:ml-4">
            {/* 🛫 ICON NODE: Visual Sync */}
            <div className="relative shrink-0">
               <div className="w-12 h-12 rounded-full border border-green-500/20 bg-[#0a1526] flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.1)] group-hover:scale-105 transition-transform duration-500">
                  <div className="w-10 h-10 rounded-full border border-green-500/30 flex items-center justify-center">
                    <Send className="w-4 h-4 text-green-500 -rotate-45" strokeWidth={1.5} />
                  </div>
               </div>
            </div>

            {/* 📝 NARRATIVE MESH: Typographic Sync */}
            <div className="text-center md:text-left space-y-0.5">
               <h2 className="text-xl md:text-2xl font-black italic tracking-tight text-white leading-none uppercase font-headline">
                  Ready to Innovate?
               </h2>
               <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.3em] opacity-40">
                  Architect your next solution.
               </p>
            </div>
          </div>

          {/* 🔘 INTERACTION NODES */}
          <div className="flex items-center gap-3 pr-4 relative z-10 w-full md:w-auto pb-4 md:pb-0 px-4 md:px-0">
             <Link href="/auth/login" className="flex-1 md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-2 px-6 h-11 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all">
                   <User className="w-3.5 h-3.5 opacity-40" />
                   Portal
                </button>
             </Link>
             
             <Link href="/bookings/new" className="flex-1 md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-3 px-10 h-11 bg-[#76ff03] hover:bg-[#64dd17] text-black text-[10px] font-black uppercase tracking-[0.1em] rounded-xl shadow-xl shadow-[#76ff03]/20 group/btn transition-all">
                  Request Audit
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
             </Link>
          </div>

          {/* Sublte Reflective Pass */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
        </div>

        {/* COMPLIANCE TERMINUS */}
        <div className="flex items-center gap-3 opacity-30 select-none mt-6">
           <ShieldCheck className="w-3 h-3 text-primary" />
           <span className="text-[7px] font-black uppercase tracking-[0.4em] text-muted-foreground">Identity Protected Mesh Handshake</span>
        </div>
      </div>
    </section>
  );
}
