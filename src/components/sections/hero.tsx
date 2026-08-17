'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, SendHorizontal, Play } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { AssistantCard } from './assistant-card';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin
 * Precision reconstruction based on the V8 design mesh.
 * Fixed clinical minimum height of 660px. Includes embedded Founder Cards.
 */
interface HeroSectionProps {
  data?: any;
  founders: any[];
  loading?: boolean;
}

export function HeroSection({ data, founders, loading }: HeroSectionProps) {
  return (
    <section className="relative min-h-[660px] pt-20 pb-12 px-6 flex flex-col items-center justify-center overflow-visible">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center mb-16">
          
          {/* Left Column: Mission Narrative */}
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up z-10 text-center lg:text-left">
            <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-primary/80">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              TRUSTED IT & WEB SOLUTIONS IN CANADA
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.95] flex flex-col text-foreground font-headline">
              <span>We Build Powerful</span>
              <span>Digital Solutions For</span>
              <span className="text-apn-lime italic mt-2">Growing Businesses</span>
            </h1>
            
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
              APN WebWorks IT Solutions helps businesses grow with modern websites, custom software, e-commerce solutions, business portals, and reliable IT support.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link href="/bookings/new" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-10 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 shadow-[0_20px_50px_rgba(13,175,190,0.3)] hover:scale-105 hover:shadow-primary/50 active:scale-95 transition-all group">
                  <SendHorizontal className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  Get a Free Quote
                </button>
              </Link>
              <Link href="/#solutions" className="w-full sm:w-auto">
                <GlassButton className="w-full sm:w-auto px-10 h-14 bg-secondary/50 border-border/50 text-foreground text-[10px] font-black uppercase tracking-widest rounded-2xl gap-3 hover:bg-secondary/80">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center pl-0.5">
                     <Play className="w-3 h-3 fill-primary text-primary" />
                  </div>
                  Explore Our Services
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Column: Assistant Interface */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end hidden lg:flex">
             <AssistantCard />
          </div>
        </div>

        {/* Embedded Personnel Mesh at the base of Hero */}
        <div className="w-full mt-auto pt-8">
           <FoundersSection founders={founders} loading={loading} />
        </div>
      </div>
    </section>
  );
}
