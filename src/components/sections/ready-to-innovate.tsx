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
 * APN Pre-Footer CTA Section - CENTERED & COMPACT v9.5
 * High-fidelity centered capsule bar with ultra-low vertical length.
 * Synchronized with the global content mesh and footer alignment.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-4 md:py-6 relative overflow-hidden flex flex-col items-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center">
        
        {/* The Main Command Bar - CENTERED CAPSULE */}
        <div className="max-w-5xl w-full bg-[#05162d] border border-white/10 rounded-full md:rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.4)] p-3 md:p-4 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-24 group relative overflow-hidden min-h-[80px]">
          {/* Subtle Atmosphere */}
          <div className="absolute top-0 right-0 w-[400px] h-full bg-primary/5 blur-[80px] -mr-32 pointer-events-none" />
          
          {/* Left: Narrative Mesh */}
          <div className="flex items-center gap-5 relative z-10">
             <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center bg-white/5 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <Send className="w-5 h-5 text-green-400 -rotate-45" />
             </div>
             <div className="text-left space-y-0.5">
                <h2 className="text-xl md:text-2xl font-black italic tracking-tighter text-white leading-none uppercase font-headline">
                   Ready to Innovate?
                </h2>
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-60">
                   Architect your next solution.
                </p>
             </div>
          </div>

          {/* Right: Interaction Nodes */}
          <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
             <Link href="/auth/login" className="flex-1 md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-2 px-6 h-12 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all">
                   <User className="w-3.5 h-3.5 opacity-60" />
                   Portal
                </button>
             </Link>
             
             <Link href="/bookings/new" className="flex-1 md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-3 px-10 h-12 bg-[#76ff03] hover:bg-[#64dd17] text-black text-[10px] font-black uppercase tracking-[0.15em] rounded-xl shadow-xl shadow-[#76ff03]/20 group/btn transition-all">
                  Request Audit
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
             </Link>
          </div>
        </div>

        {/* Security Assurance */}
        <div className="flex items-center gap-3 opacity-40 select-none mt-6">
           <ShieldCheck className="w-3 h-3 text-primary" />
           <span className="text-[7px] font-black uppercase tracking-[0.4em] text-muted-foreground">Identity Protected Mesh Handshake</span>
        </div>
      </div>
    </section>
  );
}
