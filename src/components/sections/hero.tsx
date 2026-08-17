'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, SendHorizontal, Play, Sparkles } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { BrandVisual } from './brand-visual';
import { FoundersSection } from './founders';
import { AssistantCard } from './assistant-card';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin - Performance Optimized & Accessible
 * 
 * Orchestrates a high-fidelity visual experience with strong ARIA safeguards,
 * motion-safe guards, and keyboard-accessible conversion nodes.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section 
      className="relative min-h-[600px] md:min-h-[650px] pt-24 md:pt-32 pb-12 px-4 sm:px-6 flex flex-col items-center justify-center overflow-hidden"
      aria-label="APN WebWorks Hero Origin"
    >
      
      {/* --- PHASE 1: ATMOSPHERIC LIQUID MESH --- */}
      <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none" aria-hidden="true">
        <motion.div 
          animate={{ 
            translateX: [0, 40, 0], 
            translateY: [0, -20, 0],
            scale: [1, 1.05, 1],
            opacity: [0.04, 0.08, 0.04]
          }}
          transition={{ duration: 45, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] right-[10%] w-[60%] h-[70%] rounded-full bg-primary/5 dark:bg-primary/15 blur-[80px] md:blur-[120px] will-change-transform" 
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.05] to-white/[0.1] dark:via-white/[0.01] dark:to-white/[0.02]" />
      </div>

      {/* --- PHASE 2: CONTENT ORCHESTRATION --- */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-12 lg:gap-16 items-center mb-16 lg:mb-24">
          
          {/* Left Column: Mission Narrative */}
          <div className="md:col-span-7 space-y-8 md:space-y-10 animate-fade-in-up text-center md:text-left flex flex-col justify-center">
            
            {/* Pulsing Identity Badge */}
            <div className="inline-flex items-center self-center md:self-start gap-2.5 rounded-full border border-primary/20 bg-background/60 dark:bg-background/40 backdrop-blur-xl px-4 py-1.5 text-[8px] md:text-[9px] font-black uppercase tracking-[0.25em] text-primary shadow-xl select-none">
              <ShieldCheck className="w-3 h-3 text-primary/60" aria-hidden="true" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <div className="space-y-4 md:space-y-6 relative">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[1.1] font-headline text-foreground">
                <span className="text-foreground dark:text-white">We Build</span> <br className="hidden md:block" />
                <span className="text-apn-cyan drop-shadow-[0_0_15px_rgba(13,175,190,0.15)]">Powerful Digital Solutions</span><br className="hidden md:block" />
                <span className="text-foreground dark:text-white">For</span> <span className="text-apn-lime italic">Growing Businesses</span>
              </h1>
              
              <p className="text-sm md:text-base text-muted-foreground font-medium max-w-2xl mx-auto md:mx-0 leading-relaxed tracking-tight">
                APN WebWorks helps businesses grow with modern websites, custom software, e-commerce solutions, and reliable IT support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 pt-2">
              <Link href="/bookings/new" className="w-full sm:w-auto" aria-label="Get a free quote for your project">
                <button className="w-full sm:w-auto px-10 h-14 md:h-16 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl flex items-center justify-center gap-4 shadow-xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden focus-visible:ring-4 focus-visible:ring-primary/30 outline-none">
                  <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none" aria-hidden="true" />
                  <SendHorizontal className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  <span className="relative z-10">Get a Free Quote</span>
                </button>
              </Link>
              <Link href="/#solutions" className="w-full sm:w-auto" aria-label="Explore our technical services">
                <GlassButton className="w-full sm:w-auto px-10 h-14 md:h-16 bg-background/20 hover:bg-primary/10 text-foreground dark:text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl gap-4 group transition-all duration-500">
                  Explore Services
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Column: Visual Mesh Stacking */}
          <div className="md:col-span-5 flex flex-col items-center md:items-end gap-12 lg:gap-16 mt-8 md:mt-0 relative">
             <div className="scale-90 sm:scale-100 lg:scale-110 xl:scale-125 transition-transform duration-700 will-change-transform">
                <BrandVisual />
             </div>
             <div className="w-full flex justify-center md:justify-end animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                <AssistantCard />
             </div>
          </div>
        </div>

        {/* Personnel Registry Terminus */}
        <div className="w-full mt-auto pt-16 border-t border-border/10">
           <FoundersSection founders={founders} loading={loading} />
        </div>
      </div>
    </section>
  );
}