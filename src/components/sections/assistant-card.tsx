'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, MessageSquare, ChevronRight, Globe, ShoppingCart, Headset, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Assistant Interface Node - Mobile Optimized
 * 
 * Hardened for responsive registries. Ensures a clean, full-width fit on mobile 
 * with readable technical identifiers and large touch targets.
 */
export function AssistantCard() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-full sm:max-w-[400px] relative px-2 sm:px-0"
    >
      <div className="glass-card bg-[#05162d]/95 dark:bg-slate-950/90 border-white/20 dark:border-white/10 rounded-[2.5rem] md:rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-3xl border-t-white/30">
        <div className="p-6 md:p-10 space-y-6 md:space-y-8 relative">
          
          <div className="absolute top-0 left-0 right-0 h-[60px] bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {/* Header Node */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl border border-white/20">
                <User className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-black text-[9px] md:text-[10px] uppercase tracking-widest text-white leading-none">APN Core Intel</h4>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#A6D420] animate-pulse shadow-[0_0_10px_rgba(166,212,32,0.8)]" />
                  <span className="text-[7px] md:text-[8px] font-black text-[#A6D420] uppercase tracking-[0.2em]">Live Discovery</span>
                </div>
              </div>
            </div>
            <div className="p-2 bg-white/5 rounded-lg border border-white/10">
               <Zap className="w-3 h-3 text-white/30" />
            </div>
          </div>

          {/* Chat Bubble Node */}
          <div className="bg-white/10 dark:bg-white/5 border border-white/15 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] rounded-tl-none relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50" />
            <p className="text-xs md:text-sm italic text-white/90 font-bold leading-relaxed relative z-10">
              "How can we help orchestrate your success today?"
            </p>
          </div>

          {/* Action Nodes Mesh */}
          <div className="space-y-2 relative z-10">
            {[
              { label: 'NODE: CUSTOM WEBSITE', icon: Globe },
              { label: 'NODE: E-COMMERCE HUB', icon: ShoppingCart },
              { label: 'NODE: TECH SUPPORT', icon: Headset },
            ].map((node, i) => (
              <button
                key={node.label}
                className="w-full group flex items-center justify-between p-3 bg-white/5 hover:bg-primary/20 border border-white/10 rounded-xl md:rounded-2xl transition-all duration-500 hover:-translate-y-1 active:scale-[0.98] min-h-[52px]"
              >
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/5">
                    <node.icon className="w-4 h-4 text-white/90" />
                  </div>
                  <span className="text-[8px] md:text-[9px] font-black text-white/80 uppercase tracking-[0.15em]">{node.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-primary transition-all" />
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 flex justify-center opacity-30 select-none">
             <span className="text-[6px] md:text-[7px] font-black uppercase tracking-[0.4em] text-white">Registry Handshake • V8.5</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
