'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, MessageSquare, ChevronRight, Globe, ShoppingCart, Headset, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Assistant Interface Node - Liquid-Glass Edition
 * 
 * Hardened for Dark Mode with deep navy foundation and crisp typographic nodes.
 */
export function AssistantCard() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 30, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-[400px] relative"
    >
      {/* External Glow Mesh */}
      <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-[3rem] -z-10 opacity-50" />

      <div className="glass-card bg-[#05162d]/95 dark:bg-slate-950/90 border-white/20 dark:border-white/10 rounded-[3rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] backdrop-blur-3xl border-t-white/30">
        <div className="p-8 md:p-10 space-y-8 relative">
          
          {/* Subtle Glossy Highlight */}
          <div className="absolute top-0 left-0 right-0 h-[80px] bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {/* Header Node */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/30 border border-white/20">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-black text-[10px] uppercase tracking-widest text-white leading-none">APN Core Intel</h4>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#A6D420] animate-pulse shadow-[0_0_10px_rgba(166,212,32,0.8)]" />
                  <span className="text-[8px] font-black text-[#A6D420] uppercase tracking-[0.2em]">Active Discovery</span>
                </div>
              </div>
            </div>
            <div className="p-2 bg-white/5 rounded-xl border border-white/10">
               <Zap className="w-3.5 h-3.5 text-white/30" />
            </div>
          </div>

          {/* Chat Bubble Node - Hardened for Liquid Style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="bg-white/10 dark:bg-white/5 border border-white/15 dark:border-white/10 p-6 rounded-[2.5rem] rounded-tl-none relative shadow-inner overflow-hidden group"
          >
            {/* Dynamic mesh highlight inside bubble */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
            <p className="text-sm italic text-white/90 font-bold leading-relaxed relative z-10">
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
                className="w-full group flex items-center justify-between p-3 bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-apn-cyan/40 rounded-2xl transition-all duration-500 hover:-translate-y-1 active:scale-[0.98] shadow-lg hover:shadow-[0_10px_30px_-10px_rgba(13,175,190,0.3)] relative overflow-hidden min-h-[56px]"
              >
                {/* Subtle internal shine on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/[0.03] to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                
                <div className="flex items-center gap-3.5 relative z-10">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-primary/30 transition-all border border-white/5 group-hover:border-apn-cyan/30 shadow-inner">
                    <node.icon className="w-4.5 h-4.5 text-white/90 group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-[9px] font-black text-white/80 group-hover:text-white uppercase tracking-[0.15em] leading-none transition-colors">{node.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </motion.button>
            ))}
          </div>

          {/* Footer Branding */}
          <div className="pt-4 border-t border-white/10 flex justify-center opacity-30 select-none">
             <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white">Registry Handshake • V8.5</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
