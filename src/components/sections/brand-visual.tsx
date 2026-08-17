'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck, Zap, Globe, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN High-Fidelity Brand Visual - Liquid Glass Edition
 * 
 * Orchestrates the corporate logo within a sophisticated, organic liquid container.
 * Designed for maximum depth, glossy reflections, and brand-synchronized highlights.
 */
export function BrandVisual() {
  return (
    <div className="relative flex items-center justify-center w-full max-w-[500px] aspect-square select-none pointer-events-none sm:pointer-events-auto">
      
      {/* --- PHASE 1: ATMOSPHERIC RADIANCE & GLOW MESH --- */}
      <div className="absolute inset-0 -z-10">
        {/* Lime Green Accent Glow - Positioned for corner refraction */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[20%] left-[20%] w-[60%] h-[60%] bg-apn-lime/30 blur-[100px] rounded-full" 
        />
        
        {/* Central Cyan Discovery Glow */}
        <motion.div 
          animate={{ 
            scale: [1.1, 1, 1.1],
            opacity: [0.2, 0.3, 0.2]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute inset-0 bg-apn-cyan/20 blur-[120px] rounded-full" 
        />
      </div>

      {/* --- PHASE 2: ORBITAL PROTOCOLS --- */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute w-[98%] h-[95%] rounded-[40%] border border-primary/10 border-dashed" 
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute w-[85%] h-[80%] rounded-[50%] border border-apn-cyan/10" 
        />
      </div>

      {/* --- PHASE 3: THE LIQUID GLASS CONTAINER --- */}
      <motion.div 
        whileHover={{ scale: 1.05, rotateY: 8, rotateX: -8 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 perspective-1000"
      >
        {/* Main Organic Liquid Shape */}
        <motion.div 
          animate={{
            borderRadius: [
              "40% 60% 70% 30% / 40% 50% 60% 50%",
              "60% 40% 30% 70% / 50% 60% 40% 50%",
              "40% 60% 70% 30% / 40% 50% 60% 50%"
            ]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className={cn(
            "relative w-72 h-72 md:w-96 md:h-96",
            "bg-[#082A52]/10 dark:bg-black/30 backdrop-blur-3xl",
            "border border-white/20 dark:border-white/10",
            "shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]",
            "flex items-center justify-center group overflow-hidden",
            "border-t-white/40 border-l-white/20",
            "shadow-[inset_0_0_40px_rgba(13,175,190,0.15)]" // Cyan Edge Highlights
          )}
        >
          {/* Subtle Glossy Reflection Overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.05] to-white/[0.1] pointer-events-none" />
          
          {/* Internal Liquid Mesh - Deep Navy Base Refraction */}
          <div className="absolute inset-4 rounded-full bg-[#082A52]/5 dark:bg-white/[0.02] blur-2xl" />

          {/* THE APN LOGO NODE - Hardened Center */}
          <div className="relative flex flex-col items-center gap-6 z-30">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-primary/40 group-hover:scale-110 transition-transform duration-700 relative overflow-hidden border border-white/10">
               {/* Reflection node inside logo box */}
               <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent opacity-40" />
               <Cpu className="w-12 h-12 md:w-16 md:h-16 text-white relative z-10" />
            </div>
            
            <div className="text-center space-y-1">
               <h3 className="font-black text-2xl md:text-3xl tracking-tighter uppercase leading-none font-headline text-white drop-shadow-lg">APN WebWorks</h3>
               <p className="text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] drop-shadow-md">IT Solutions Mesh</p>
            </div>
          </div>

          {/* Sentinel Status Nodes - Liquid Floating */}
          <div className="absolute top-12 left-12 flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-xl">
             <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
             <span className="text-[8px] font-black uppercase tracking-widest text-white">System Active</span>
          </div>
          
          <div className="absolute bottom-12 right-12">
             <ShieldCheck className="w-8 h-8 text-white opacity-20 group-hover:opacity-60 transition-opacity drop-shadow-2xl" />
          </div>
        </motion.div>

        {/* Tactical Floating Elements */}
        <motion.div 
          animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-4 -right-4 p-5 glass-card bg-white/10 border-white/30 rounded-2xl shadow-2xl z-40 backdrop-blur-2xl"
        >
           <Zap className="w-6 h-6 text-apn-lime fill-apn-lime drop-shadow-[0_0_10px_rgba(166,212,32,0.6)]" />
        </motion.div>

        <motion.div 
          animate={{ y: [0, 12, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-4 -left-4 p-5 glass-card bg-white/10 border-white/30 rounded-2xl shadow-2xl z-40 backdrop-blur-2xl"
        >
           <Globe className="w-6 h-6 text-apn-cyan drop-shadow-[0_0_10px_rgba(13,175,190,0.6)]" />
        </motion.div>
      </motion.div>

      {/* Forensic Mesh Label */}
      <div className="absolute -bottom-20 text-center opacity-30 select-none hidden md:block">
         <p className="text-[9px] font-black uppercase tracking-[0.5em] text-foreground">APN-V8-LIQUID-ORIGIN • MISSION CRITICAL REGISTRY</p>
      </div>
    </div>
  );
}
