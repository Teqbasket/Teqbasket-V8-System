'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck, Zap, Globe, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN High-Fidelity Brand Visual
 * 
 * Orchestrates the corporate logo within a sophisticated liquid-glass mesh.
 * Designed for absolute clarity and premium depth.
 */
export function BrandVisual() {
  return (
    <div className="relative flex items-center justify-center w-full max-w-[500px] aspect-square">
      
      {/* --- PHASE 1: ATMOSPHERIC RADIANCE --- */}
      <div className="absolute inset-0 -z-10">
        {/* Central Brand Glow */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full" 
        />
        
        {/* Corner Accents */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-apn-cyan/10 blur-[60px] rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-apn-lime/10 blur-[60px] rounded-full" />
      </div>

      {/* --- PHASE 2: ORBITAL PROTOCOLS --- */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Outer Ring: Navy */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute w-[95%] h-[95%] rounded-full border border-primary/10 border-dashed" 
        />
        
        {/* Mid Ring: Cyan */}
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-[80%] h-[80%] rounded-full border border-apn-cyan/10" 
        />

        {/* Inner Ring: Lime */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute w-[65%] h-[65%] rounded-full border border-apn-lime/10 border-dotted" 
        />
      </div>

      {/* --- PHASE 3: THE CORE LOGO NODE --- */}
      <motion.div 
        whileHover={{ scale: 1.02, rotateY: 5, rotateX: -5 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-20"
      >
        {/* Glass Encapsulation */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 bg-white/5 dark:bg-black/20 backdrop-blur-3xl border border-white/20 dark:border-white/10 rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] flex items-center justify-center group overflow-hidden border-t-white/30">
          
          {/* Internal Reflection Mesh */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
          
          {/* The APN Logo Mesh */}
          <div className="relative flex flex-col items-center gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-primary/40 group-hover:scale-110 transition-transform duration-700 relative overflow-hidden">
               {/* Glossy overlay inside logo box */}
               <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-60" />
               <Cpu className="w-12 h-12 md:w-16 md:h-16 text-white relative z-10" />
            </div>
            
            <div className="text-center space-y-1">
               <h3 className="font-black text-2xl md:text-3xl tracking-tighter uppercase leading-none font-headline">APN WebWorks</h3>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] opacity-60">IT Solutions Mesh</p>
            </div>
          </div>

          {/* Sentinel Status Nodes */}
          <div className="absolute top-8 left-8 flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
             <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
             <span className="text-[7px] font-black uppercase tracking-widest opacity-60">System Stabilized</span>
          </div>
          
          <div className="absolute bottom-8 right-8">
             <ShieldCheck className="w-6 h-6 text-primary opacity-20 group-hover:opacity-60 transition-opacity" />
          </div>
        </div>

        {/* Tactical Overlay Icons */}
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-6 -right-6 p-4 glass-card border-white/20 rounded-2xl shadow-xl z-30"
        >
           <Zap className="w-6 h-6 text-apn-lime fill-apn-lime" />
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-6 -left-6 p-4 glass-card border-white/20 rounded-2xl shadow-xl z-30"
        >
           <Globe className="w-6 h-6 text-apn-cyan" />
        </motion.div>
      </motion.div>

      {/* Floating Meta-Label */}
      <div className="absolute -bottom-16 text-center opacity-30 select-none hidden md:block">
         <p className="text-[8px] font-black uppercase tracking-[0.6em]">Registry Node • High-Fidelity Infrastructure</p>
      </div>
    </div>
  );
}
