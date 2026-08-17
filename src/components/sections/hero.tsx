'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, SendHorizontal, Play, Sparkles } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { BrandVisual } from './brand-visual';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin - V8.5 Liquid-Glass Calibration
 * 
 * Optimized for Light and Dark Modes with high-fidelity contrast guards 
 * and professional atmospheric meshes. Includes slow liquid background movement.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section className="relative min-h-[650px] pt-32 pb-12 px-6 flex flex-col items-center justify-center overflow-hidden">
      
      {/* --- PHASE 1: ATMOSPHERIC LIQUID MESH --- */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* Navy Anchor Node - Background Center-Right */}
        <motion.div 
          animate={{ 
            x: [0, 60, 0], 
            y: [0, -30, 0],
            scale: [1, 1.1, 1],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ 
            duration: 45, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="absolute top-[20%] right-[10%] w-[60%] h-[70%] rounded-full bg-primary/5 dark:bg-primary/15 blur-[150px]" 
        />
        
        {/* Cyan Discovery Node - Top-Right */}
        <motion.div 
          animate={{ 
            x: [0, -40, 0], 
            y: [0, 60, 0],
            scale: [1.1, 1.2, 1.1],
            opacity: [0.04, 0.08, 0.04]
          }}
          transition={{ 
            duration: 55, 
            repeat: Infinity, 
            ease: "easeInOut", 
            delay: 2 
          }}
          className="absolute -top-[10%] -right-[5%] w-[50%] h-[60%] rounded-full bg-apn-cyan/4 dark:bg-apn-cyan/12 blur-[120px]" 
        />
        
        {/* Lime Growth Node - Bottom-Right */}
        <motion.div 
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -60, 0],
            scale: [1, 1.15, 1],
            opacity: [0.04, 0.06, 0.04]
          }}
          transition={{ 
            duration: 65, 
            repeat: Infinity, 
            ease: "easeInOut", 
            delay: 4 
          }}
          className="absolute bottom-[10%] right-[5%] w-[45%] h-[55%] rounded-full bg-apn-lime/4 dark:bg-apn-lime/10 blur-[130px]" 
        />

        {/* Glossy Reflection Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.05] to-white/[0.1] dark:via-white/[0.01] dark:to-white/[0.02]" />
      </div>

      {/* --- PHASE 2: CONTENT ORCHESTRATION --- */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-16 lg:mb-24">
          
          {/* Left Column: Mission Narrative */}
          <div className="lg:col-span-7 space-y-10 animate-fade-in-up text-center lg:text-left flex flex-col justify-center">
            
            {/* Pulsing Identity Badge */}
            <div className="inline-flex items-center self-center lg:self-start gap-2.5 rounded-full border border-primary/20 bg-background/60 dark:bg-background/40 backdrop-blur-xl px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.25em] text-primary shadow-xl shadow-primary/5">
              <ShieldCheck className="w-3 h-3 text-primary/60" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <div className="space-y-6 relative">
              {/* Text-Lens Protection - subtle backdrop blur to guard contrast against moving blobs */}
              <div className="absolute -inset-8 bg-background/5 backdrop-blur-[4px] rounded-[3rem] -z-10" />
              
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[1.1] font-headline text-foreground">
                <span className="text-foreground drop-shadow-sm dark:text-white">We Build</span> <br className="hidden lg:block" />
                <span className="text-apn-cyan drop-shadow-[0_0_15px_rgba(13,175,190,0.15)]">Powerful Digital Solutions</span><br className="hidden lg:block" />
                <span className="text-foreground drop-shadow-sm dark:text-white">For</span> <span className="text-apn-lime italic drop-shadow-[0_0_20px_rgba(166,212,32,0.2)]">Growing Businesses</span>
              </h1>
              
              <p className="text-base text-muted-foreground font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed tracking-tight dark:text-slate-300">
                APN WebWorks IT Solutions helps businesses grow with modern websites, custom software, e-commerce solutions, business portals, and reliable IT support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5 pt-4">
              <Link href="/bookings/new" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-12 h-16 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl flex items-center justify-center gap-4 shadow-[0_20px_50px_-15px_rgba(8,42,82,0.4)] hover:shadow-[0_20px_50px_-10px_rgba(13,175,190,0.5)] hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden focus-visible:ring-4 focus-visible:ring-primary/20">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                  <SendHorizontal className="w-4 h-4 relative z-10 group-hover:translate-x-1.5 group-hover:-translate-y-1 transition-transform duration-500" />
                  <span className="relative z-10">Get a Free Quote</span>
                </button>
              </Link>
              <Link href="/#solutions" className="w-full sm:w-auto">
                <GlassButton className="w-full sm:w-auto px-10 h-16 bg-background/20 hover:bg-primary/10 border-border/40 hover:border-primary/40 text-foreground dark:text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl gap-4 group transition-all duration-500 hover:-translate-y-1 shadow-xl focus-visible:ring-4 focus-visible:ring-primary/20">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center pl-0.5 group-hover:scale-110 transition-transform duration-500">
                     <Play className="w-3.5 h-3.5 fill-primary text-primary" />
                  </div>
                  Explore Our Services
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Column: Brand Visual Node */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end scale-95 md:scale-100 lg:scale-110 xl:scale-125 mt-16 lg:mt-0 transition-transform duration-700 relative">
             <BrandVisual />
          </div>
        </div>

        {/* --- PHASE 3: PERSONNEL MESH TERMINUS --- */}
        <div className="w-full mt-auto pt-16 border-t border-border/10 relative">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
           <FoundersSection founders={founders} loading={loading} />
        </div>
      </div>

      {/* Forensic Mesh Badge */}
      <div className="absolute bottom-6 left-6 hidden xl:flex items-center gap-3 opacity-20 pointer-events-none">
         <ShieldCheck className="w-4 h-4" />
         <span className="text-[8px] font-black uppercase tracking-[0.4em]">APN-V8-LIQUID-GLASS • SECURE REGISTRY NODE</span>
      </div>
    </section>
  );
}
