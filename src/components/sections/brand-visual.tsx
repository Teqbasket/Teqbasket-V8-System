'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN High-Fidelity Brand Visual - QA STABILIZED
 * 
 * Refined for absolute logo clarity and hardware-accelerated transforms.
 * Morphs organic liquid geometry over long temporal cycles.
 */
export function BrandVisual() {
  return (
    <div 
      className="relative flex items-center justify-center w-full max-w-[280px] sm:max-w-[400px] md:max-w-[450px] aspect-square select-none pointer-events-none sm:pointer-events-auto"
      role="img"
      aria-label="APN WebWorks High-Fidelity Corporate Identity Visual"
    >
      
      {/* --- PHASE 1: ATMOSPHERIC RADIANCE --- */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[20%] left-[20%] w-[60%] h-[60%] bg-apn-lime/20 blur-[60px] md:blur-[80px] rounded-full will-change-transform" 
        />
        <motion.div 
          animate={{ 
            scale: [1.1, 1, 1.1],
            opacity: [0.08, 0.12, 0.08]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute inset-0 bg-apn-cyan/15 blur-[80px] md:blur-[100px] rounded-full will-change-transform" 
        />
      </div>

      {/* --- PHASE 2: ORBITAL PROTOCOLS --- */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute w-[98%] h-[95%] rounded-[40%] border border-primary/10 border-dashed will-change-transform opacity-40" 
        />
      </div>

      {/* --- PHASE 3: LIQUID GLASS CONTAINER --- */}
      <motion.div 
        animate={{
          y: [0, -6, 0],
          rotate: [0, 0.3, -0.3, 0]
        }}
        transition={{ 
          y: { duration: 15, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "easeInOut" }
        }}
        className="relative z-20 will-change-transform"
      >
        <motion.div 
          className={cn(
            "relative w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-88 lg:h-88",
            "bg-white/40 dark:bg-white/[0.05] backdrop-blur-3xl",
            "border border-white/40 dark:border-white/15 hover:border-primary/40",
            "shadow-2xl flex items-center justify-center group overflow-hidden transition-all duration-700",
            "border-t-white/60 dark:border-t-white/30 will-change-[border-radius,transform]"
          )}
          animate={{
            borderRadius: [
              "40% 60% 70% 30% / 40% 50% 60% 50%",
              "60% 40% 30% 70% / 50% 60% 40% 50%",
              "40% 60% 70% 30% / 40% 50% 60% 50%"
            ]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        >
          {/* Shine Pass Node */}
          <div className="absolute inset-0 pointer-events-none motion-safe:animate-shine-pass bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full" aria-hidden="true" />
          
          {/* THE APN LOGO NODE */}
          <div className="relative flex flex-col items-center gap-4 md:gap-5 z-30 scale-90 sm:scale-100">
            <div className="w-20 h-20 md:w-28 md:h-28 bg-primary rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center shadow-2xl border border-white/10 relative overflow-hidden">
               <div className="absolute inset-0 bg-white dark:bg-slate-900 opacity-100" />
               <Cpu className="w-10 h-10 md:w-14 md:h-14 text-primary dark:text-white relative z-10" aria-hidden="true" />
            </div>
            
            <div className="text-center space-y-0.5">
               <h3 className="font-black text-xl md:text-2xl tracking-tighter uppercase leading-none font-headline text-primary dark:text-white">APN WebWorks</h3>
               <p className="text-[7px] md:text-[8px] font-black text-apn-cyan uppercase tracking-[0.4em] opacity-80">IT Solutions Mesh</p>
            </div>
          </div>

          <div className="absolute top-10 left-10 hidden sm:flex items-center gap-2 px-3 py-1 bg-background/60 dark:bg-white/10 backdrop-blur-md rounded-full border border-border/40">
             <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
             <span className="text-[7px] font-black uppercase tracking-widest">Active</span>
          </div>
        </motion.div>

        {/* Tactical Floating Elements */}
        <motion.div 
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1 -right-1 p-3.5 glass-card border-primary/20 rounded-xl shadow-xl z-40 backdrop-blur-2xl will-change-transform"
          aria-hidden="true"
        >
           <Zap className="w-4 h-4 text-apn-lime fill-apn-lime" />
        </motion.div>
      </motion.div>
    </div>
  );
}
