'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck } from 'lucide-react';
import { ToolsMarquee } from './tools-marquee';

/**
 * APN Tools Showcase Section - ARCHITECTURAL STABILIZATION v1.0
 * 
 * Clinical discovery node for the corporate technical stack.
 * Synchronized with the global design language and content container.
 */
export function ToolsSection() {
  return (
    <section className="py-20 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node: Synchronized with Our Solutions style */}
        <div className="text-center space-y-4 mb-12 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
              <Zap className="w-4 h-4" /> Technical Stack Mesh
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              Tools We Use
           </h2>
           <p className="text-[10px] md:text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground max-w-xl mx-auto opacity-70">
              The high-performance frameworks and utilities powering our production missions.
           </p>
        </div>

        {/* Marquee Node */}
        <div className="relative z-10">
          <ToolsMarquee />
        </div>

        {/* Security Terminus */}
        <div className="mt-16 flex items-center justify-center gap-3 opacity-20 select-none">
           <ShieldCheck className="w-4 h-4 text-primary" />
           <span className="text-[8px] font-black uppercase tracking-[0.5em]">APN-TECH-REGISTRY • STABILIZED</span>
        </div>
      </div>
    </section>
  );
}
