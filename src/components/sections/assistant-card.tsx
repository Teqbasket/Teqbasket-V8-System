'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, MessageSquare, ChevronRight, Globe, ShoppingCart, Headset } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Assistant Interface Node
 * High-fidelity representation of the support registry.
 * Calibrated for high-contrast narrative nodes.
 */
export function AssistantCard() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-full max-w-[400px] glass-card bg-[#05162d]/90 border-white/10 rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.6)]"
    >
      <div className="p-8 space-y-6">
        {/* Header Node */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20 border border-white/10">
            <User className="w-6 h-6 text-white" />
          </div>
          <div className="space-y-0.5">
            <h4 className="font-black text-xs uppercase tracking-widest text-white">APN Assistant</h4>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[8px] font-black text-green-500 uppercase tracking-widest">Online</span>
            </div>
          </div>
        </div>

        {/* Chat Bubble Node - Hardened Contrast */}
        <div className="bg-white/10 border border-white/10 p-6 rounded-3xl rounded-tl-none relative shadow-xl">
          <p className="text-sm italic text-white font-bold leading-relaxed">
            Hi there! 👋<br />
            How can we help you grow your business today?
          </p>
        </div>

        {/* Action Nodes Mesh */}
        <div className="space-y-2">
          {[
            { label: 'NODE: I NEED A NEW WEBSITE', icon: Globe },
            { label: 'NODE: E-COMMERCE SOLUTION', icon: ShoppingCart },
            { label: 'NODE: IT SUPPORT', icon: Headset },
          ].map((node) => (
            <button
              key={node.label}
              className="w-full group flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition-all duration-300"
            >
              <div className="flex items-center gap-3">
                <node.icon className="w-4 h-4 text-white/60 group-hover:text-primary transition-colors" />
                <span className="text-[9px] font-black text-white/80 group-hover:text-white uppercase tracking-widest">{node.label}</span>
              </div>
              <ChevronRight className="w-3 h-3 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
