'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, SendHorizontal, Play } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { AssistantCard } from './assistant-card';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin - V8.2 Compact & Balanced Calibration
 * 
 * Precision recalibration for vertical centering and responsive stacking.
 * Optimizes above-the-fold visibility while ensuring a premium visual handshake.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section className="relative min-h-[650px] lg:min-h-[750px] pt-24 pb-12 lg:pt-32 lg:pb-16 px-6 flex flex-col items-center justify-center overflow-visible">
      {/* Localized Readability Gradient */}
      <div className="absolute top-0 left-0 w-full lg:w-2/3 h-full bg-gradient-to-r from-background via-background/90 to-transparent -z-10 opacity-100 dark:opacity-0 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-background/20 lg:hidden -z-10 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-16 lg:mb-20">
          
          {/* Left Column: Mission Narrative (Center-Aligned Vertically) */}
          <div className="lg:col-span-7 space-y-8 animate-fade-in-up z-10 text-center lg:text-left flex flex-col justify-center">
            <div className="inline-flex items-center self-center lg:self-start gap-3 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.25em] text-primary shadow-inner">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[1.1] text-foreground font-headline">
                <span className="drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                  We Build 
                </span>
                <span className="text-apn-cyan drop-shadow-[0_2px_15px_rgba(13,175,190,0.25)]">
                  {" "}Powerful Digital Solutions
                </span>
                <br className="hidden sm:block" />
                <span className="drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                  For 
                </span>
                <span className="text-apn-lime italic drop-shadow-[0_2px_15px_rgba(166,212,32,0.35)]">
                  {" "}Growing Businesses
                </span>
              </h1>
              
              <p className="text-base md:text-xl text-foreground dark:text-foreground/90 max-w-xl mx-auto lg:mx-0 leading-relaxed font-bold tracking-tight">
                APN WebWorks IT Solutions helps businesses grow with modern websites, custom software, e-commerce solutions, and reliable IT support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link href="/bookings/new" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-12 h-16 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-4 shadow-[0_20px_60px_rgba(var(--primary),0.45)] hover:scale-105 hover:shadow-primary/60 active:scale-95 transition-all group">
                  <SendHorizontal className="w-4 h-4 group-hover:translate-x-1.5 group-hover:-translate-y-1 transition-transform" />
                  Get a Free Quote
                </button>
              </Link>
              <Link href="/#solutions" className="w-full sm:w-auto">
                <GlassButton className="w-full sm:w-auto px-10 h-16 bg-secondary/80 border-border text-foreground text-[10px] font-black uppercase tracking-widest rounded-2xl gap-4 hover:bg-secondary">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center pl-0.5">
                     <Play className="w-3 h-3 fill-primary text-primary" />
                  </div>
                  Explore Our Services
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Column: Assistant Interface (Visible on mobile, stacked below text) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end scale-90 sm:scale-100 lg:scale-110 xl:scale-125 mt-12 lg:mt-0 transition-transform duration-700">
             <AssistantCard />
          </div>
        </div>

        {/* Embedded Personnel Mesh */}
        <div className="w-full mt-auto pt-12 border-t border-border/10">
           <FoundersSection founders={founders} loading={loading} />
        </div>
      </div>
    </section>
  );
}
