'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, SendHorizontal, Play } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { AssistantCard } from './assistant-card';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin - V8.1 Readability Calibration
 * 
 * Precision reconstruction with hardened typography contrast and localized 
 * atmospheric gradients to ensure absolute legibility across all theme meshes.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section className="relative min-h-[800px] pt-40 pb-20 px-6 flex flex-col items-center justify-center overflow-visible">
      {/* Localized Readability Gradient */}
      <div className="absolute top-0 left-0 w-full lg:w-2/3 h-full bg-gradient-to-r from-background via-background/90 to-transparent -z-10 opacity-100 dark:opacity-0 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-background/20 lg:hidden -z-10 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-center mb-24">
          
          {/* Left Column: Mission Narrative */}
          <div className="lg:col-span-7 space-y-10 animate-fade-in-up z-10 text-center lg:text-left">
            <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/10 px-5 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-primary shadow-inner">
              <ShieldCheck className="w-4 h-4 text-primary" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <div className="space-y-6">
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.9] flex flex-col text-foreground font-headline">
                <span className="drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">We Build Powerful</span>
                <span className="drop-shadow-[0_2px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">Digital Solutions For</span>
                <span className="text-apn-lime italic mt-2 drop-shadow-[0_2px_15px_rgba(166,212,32,0.35)]">Growing Businesses</span>
              </h1>
              
              <p className="text-lg md:text-2xl text-foreground dark:text-foreground/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-bold tracking-tight">
                APN WebWorks IT Solutions helps businesses grow with modern websites, custom software, e-commerce solutions, and reliable IT support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 pt-6">
              <Link href="/bookings/new" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-14 h-20 bg-primary text-primary-foreground text-xs font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-4 shadow-[0_20px_60px_rgba(var(--primary),0.45)] hover:scale-105 hover:shadow-primary/60 active:scale-95 transition-all group">
                  <SendHorizontal className="w-5 h-5 group-hover:translate-x-1.5 group-hover:-translate-y-1 transition-transform" />
                  Get a Free Quote
                </button>
              </Link>
              <Link href="/#solutions" className="w-full sm:w-auto">
                <GlassButton className="w-full sm:w-auto px-12 h-20 bg-secondary/80 border-border text-foreground text-xs font-black uppercase tracking-widest rounded-2xl gap-4 hover:bg-secondary">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center pl-0.5">
                     <Play className="w-4 h-4 fill-primary text-primary" />
                  </div>
                  Explore Our Services
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Column: Assistant Interface */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end hidden lg:flex scale-110 xl:scale-125">
             <AssistantCard />
          </div>
        </div>

        {/* Embedded Personnel Mesh */}
        <div className="w-full mt-auto pt-24 border-t border-border/10">
           <FoundersSection founders={founders} loading={loading} />
        </div>
      </div>
    </section>
  );
}
