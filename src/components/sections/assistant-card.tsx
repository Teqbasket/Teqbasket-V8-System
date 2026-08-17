'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, MessageSquare, ChevronRight, Globe, ShoppingCart, Headset, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Assistant Interface Node - Liquid-Glass Edition
 * 
 * Optimized for high-contrast glass effects and soft reflections.
 */
export function AssistantCard() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 30, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-[420px] relative"
    >
      {/* External Glow Mesh */}
      <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-[3rem] -z-10" />

      <div className="glass-card bg-[#05162d]/90 dark:bg-black/60 border-white/20 dark:border-white/10 rounded-[3rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] backdrop-blur-3xl border-t-white/30">
        <div className="p-10 space-y-8 relative">
          
          {/* Subtle Glossy Highlight */}
          <div className="absolute top-0 left-0 right-0 h-[100px] bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {/* Header Node */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-primary/30 border border-white/30">
                <User className="w-7 h-7 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="font-black text-[11px] uppercase tracking-widest text-white">APN Core Intel</h4>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]" />
                  <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Active Discovery</span>
                </div>
              </div>
            </div>
            <div className="p-2 bg-white/5 rounded-xl border border-white/10">
               <Zap className="w-4 h-4 text-white/40" />
            </div>
          </div>

          {/* Chat Bubble Node - Hardened for Liquid Style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="bg-white/10 dark:bg-white/5 border border-white/20 dark:border-white/10 p-7 rounded-[2rem] rounded-tl-none relative shadow-inner overflow-hidden group"
          >
            {/* Dynamic mesh highlight inside bubble */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
            <p className="text-[15px] italic text-white font-bold leading-relaxed relative z-10">
              "Greetings! 👋 How can we help orchestrate your business success today?"
            </p>
          </motion.div>

          {/* Action Nodes Mesh - Tactile Interaction */}
          <div className="space-y-3 relative z-10">
            {[
              { label: 'NODE: CUSTOM WEBSITE', icon: Globe },
              { label: 'NODE: E-COMMERCE HUB', icon: ShoppingCart },
              { label: 'NODE: TECHNICAL SUPPORT', icon: Headset },
            ].map((node, i) => (
              <motion.button
                key={node.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + (i * 0.1), duration: 0.5 }}
                className="w-full group flex items-center justify-between p-5 bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 rounded-2xl transition-all duration-500 active:scale-[0.98] shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all">
                    <node.icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none">{node.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </motion.button>
            ))}
          </div>

          {/* Footer Branding */}
          <div className="pt-6 border-t border-white/10 flex justify-center opacity-20">
             <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white">Registry Handshake • V8.5</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
