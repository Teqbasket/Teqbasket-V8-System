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
 * Orchestrates a premium atmospheric mesh using soft-blurred liquid forms
 * and glossy glass layers. Calibrated for absolute professional clarity.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section className="relative min-h-[700px] lg:min-h-[850px] pt-32 pb-16 lg:pt-40 lg:pb-24 px-6 flex flex-col items-center justify-center overflow-hidden">
      
      {/* --- PHASE 1: LIQUID ATMOSPHERE MESH --- */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* Navy Anchor Node - Background Center-Right */}
        <motion.div 
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -20, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] right-[10%] w-[50%] h-[60%] rounded-full bg-primary/10 blur-[130px]" 
        />
        
        {/* Cyan Discovery Node - Top-Right */}
        <motion.div 
          animate={{ 
            x: [0, -30, 0], 
            y: [0, 40, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -top-[10%] -right-[5%] w-[45%] h-[60%] rounded-full bg-apn-cyan/8 blur-[110px]" 
        />
        
        {/* Lime Growth Node - Bottom-Right */}
        <motion.div 
          animate={{ 
            x: [0, 20, 0], 
            y: [0, -40, 0],
            scale: [1, 1.08, 1]
          }}
          transition={{ duration: 35, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-[10%] right-[5%] w-[40%] h-[50%] rounded-full bg-apn-lime/5 blur-[120px]" 
        />

        {/* Glossy Reflection Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.04] dark:via-white/[0.01] dark:to-white/[0.02]" />
      </div>

      {/* --- PHASE 2: CONTENT ORCHESTRATION --- */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-16 lg:mb-24">
          
          {/* Left Column: Mission Narrative */}
          <div className="lg:col-span-7 space-y-10 animate-fade-in-up text-center lg:text-left flex flex-col justify-center">
            
            {/* Pulsing Identity Badge */}
            <div className="inline-flex items-center self-center lg:self-start gap-3 rounded-2xl border border-primary/20 bg-background/40 backdrop-blur-xl px-5 py-2 text-[9px] font-black uppercase tracking-[0.3em] text-primary shadow-2xl shadow-primary/10">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <div className="space-y-6 relative">
              {/* Text-Lens Protection - High Contrast localized blur guard */}
              <div className="absolute -inset-8 bg-background/5 backdrop-blur-[2px] rounded-[3rem] -z-10 opacity-0 lg:opacity-100" />
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[1.1] font-headline text-foreground">
                <span className="text-foreground drop-shadow-sm">We Build</span> <br className="hidden lg:block" />
                <span className="text-apn-cyan drop-shadow-[0_0_15px_rgba(13,175,190,0.2)]">Powerful Digital Solutions</span><br className="hidden lg:block" />
                <span className="text-foreground drop-shadow-sm">For</span> <span className="text-apn-lime italic drop-shadow-[0_0_20px_rgba(166,212,32,0.3)]">Growing Businesses</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed tracking-tight">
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
                <GlassButton className="w-full sm:w-auto px-10 h-16 bg-white/5 hover:bg-primary/10 border-white/20 hover:border-primary/40 text-foreground text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl gap-4 group transition-all duration-500 hover:-translate-y-1 shadow-xl focus-visible:ring-4 focus-visible:ring-primary/20">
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
           {/* Subtle reflection node at the base */}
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
