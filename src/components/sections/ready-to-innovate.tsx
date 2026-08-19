'use client';

import React from 'react';
import Link from 'next/link';
import { 
  ArrowRight,
  User,
  Send,
  LayoutGrid,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Pre-Footer CTA Section - IMAGE MATCHED v8.9
 * High-fidelity "Ready to Innovate" gateway with footer-style dark mesh.
 * Centered layout with high-density vertical profile.
 */
export function ReadyToInnovate() {
  return (
    <section className="py-8 md:py-10 relative overflow-hidden flex flex-col items-center">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center gap-6">
        
        {/* Top Centered Gateway - VIEW ALL PROJECTS */}
        <Link href="/dashboard" className="animate-fade-in-up">
           <button className="inline-flex items-center gap-3 px-8 py-3 bg-[#1e7c4a] hover:bg-[#166534] text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all group border border-white/10">
              <LayoutGrid className="w-4 h-4" />
              View All Projects
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
           </button>
        </Link>

        {/* The Main Command Bar - IMAGE STYLE */}
        <div className="w-full bg-[#05162d] border border-white/10 rounded-full md:rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.4)] p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-6 group relative overflow-hidden min-h-[90px]">
          {/* Subtle Atmosphere */}
          <div className="absolute top-0 right-0 w-[400px] h-full bg-primary/5 blur-[80px] -mr-32 pointer-events-none" />
          
          {/* Left: Narrative Mesh */}
          <div className="flex items-center gap-6 relative z-10 md:ml-6">
             <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-white/5 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <Send className="w-6 h-6 text-green-400 -rotate-45" />
             </div>
             <div className="text-left space-y-1">
                <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-white leading-none uppercase font-headline">
                   Ready to Innovate?
                </h2>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-60">
                   Architect your next solution.
                </p>
             </div>
          </div>

          {/* Right: Interaction Nodes */}
          <div className="flex items-center gap-4 relative z-10 w-full md:w-auto md:mr-6">
             <Link href="/auth/login" className="flex-1 md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-3 px-8 h-14 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all">
                   <User className="w-4 h-4 opacity-60" />
                   Portal
                </button>
             </Link>
             
             <Link href="/bookings/new" className="flex-[2] md:flex-none">
                <button className="w-full inline-flex items-center justify-center gap-4 px-12 h-14 bg-[#76ff03] hover:bg-[#64dd17] text-black text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-[#76ff03]/20 group/btn transition-all">
                  Request Audit
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1.5 transition-transform" />
                </button>
             </Link>
          </div>
        </div>

        {/* Security Assurance */}
        <div className="flex items-center gap-3 opacity-40 select-none">
           <ShieldCheck className="w-3.5 h-3.5 text-primary" />
           <span className="text-[8px] font-black uppercase tracking-[0.4em] text-muted-foreground">Identity Protected Mesh Handshake</span>
        </div>
      </div>
    </section>
  );
}
