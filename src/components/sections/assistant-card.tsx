'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, ChevronRight, Globe, ShoppingCart, Headset, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Assistant Interface Node - QA STABILIZED
 * 
 * Compact, accessible, and high-fidelity interactive node.
 * Features clinical ARIA labelling and hardened brand-consistent styling.
 */
export function AssistantCard() {
  const options = [
    { label: 'NODE: CUSTOM WEBSITE', icon: Globe, aria: "Select custom website development" },
    { label: 'NODE: E-COMMERCE HUB', icon: ShoppingCart, aria: "Select e-commerce solution development" },
    { label: 'NODE: TECH SUPPORT', icon: Headset, aria: "Request technical support discovery" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-full sm:max-w-[380px] relative px-2 sm:px-0"
      aria-label="APN Technical Assistant Interface"
      role="complementary"
    >
      <div className="glass-card bg-[#05162d]/95 dark:bg-slate-950/90 border-white/20 dark:border-white/10 rounded-[2.5rem] md:rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-3xl border-t-white/30">
        <div className="p-6 md:p-8 space-y-6 md:space-y-7 relative">
          
          <div className="absolute top-0 left-0 right-0 h-[50px] bg-gradient-to-b from-white/10 to-transparent pointer-events-none" aria-hidden="true" />

          {/* Header Node */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-11 md:h-11 bg-primary rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl border border-white/15">
                <User className="w-5 h-5 md:w-5.5 md:h-5.5 text-white" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-black text-[9px] md:text-[10px] uppercase tracking-widest text-white leading-none">APN Core Intel</h4>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-apn-lime animate-pulse shadow-[0_0_10px_rgba(var(--apn-lime),0.8)]" aria-hidden="true" />
                  <span className="text-[7px] md:text-[8px] font-black text-apn-lime uppercase tracking-[0.2em]">Discovery Mode</span>
                </div>
              </div>
            </div>
            <div className="p-2 bg-white/5 rounded-lg border border-white/10">
               <Zap className="w-3 h-3 text-white/30" aria-hidden="true" />
            </div>
          </div>

          {/* Chat Bubble Node */}
          <div className="bg-white/10 dark:bg-white/5 border border-white/15 p-4 md:p-5 rounded-[1.2rem] md:rounded-[2rem] rounded-tl-none relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50" aria-hidden="true" />
            <p className="text-xs md:text-sm italic text-white/90 font-bold leading-relaxed relative z-10">
              "How can we help orchestrate your success today?"
            </p>
          </div>

          {/* Action Nodes Mesh */}
          <nav className="space-y-2 relative z-10" aria-label="Assistant quick options">
            {options.map((node) => (
              <button
                key={node.label}
                aria-label={node.aria}
                className="w-full group flex items-center justify-between p-3 bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-apn-cyan/40 rounded-xl md:rounded-2xl transition-all duration-500 hover:-translate-y-1 active:scale-[0.98] min-h-12 shadow-sm hover:shadow-[0_0_25px_rgba(13,175,190,0.2)] focus-visible:ring-2 focus-visible:ring-apn-cyan outline-none"
              >
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center border border-white/5 transition-colors group-hover:border-white/20">
                    <node.icon className="w-4 h-4 text-white/90" aria-hidden="true" />
                  </div>
                  <span className="text-[8px] md:text-[9px] font-black text-white/80 uppercase tracking-[0.15em]">{node.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
              </button>
            ))}
          </nav>

          <div className="pt-2 border-t border-white/10 flex justify-center opacity-30 select-none">
             <span className="text-[6px] md:text-[7px] font-black uppercase tracking-[0.4em] text-white">Registry Handshake • V8.5</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
