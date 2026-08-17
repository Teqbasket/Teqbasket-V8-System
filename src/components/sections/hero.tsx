'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, SendHorizontal, Play, ChevronRight } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { AssistantCard } from './assistant-card';
import { cn } from '@/lib/utils';

/**
 * APN Neural Hero Origin
 * Precision reconstruction based on the V8 design mesh.
 * Fixed clinical height of 620px as requested.
 */
export function HeroSection({ data }: { data?: any }) {
  return (
    <section className="relative h-[620px] pt-20 pb-10 px-6 overflow-hidden flex flex-col items-center justify-center">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        
        {/* Left Column: Mission Narrative */}
        <div className="lg:col-span-7 space-y-8 animate-fade-in-up z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-white/80">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            TRUSTED IT & WEB SOLUTIONS IN CANADA
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.95] flex flex-col text-white">
            <span>We Build Powerful</span>
            <span>Digital Solutions For</span>
            <span className="text-apn-lime italic mt-2">Growing Businesses</span>
          </h1>
          
          <p className="text-base md:text-lg text-white/50 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
            APN WebWorks IT Solutions helps businesses grow with modern websites, custom software, e-commerce solutions, business portals, digital marketing, and reliable IT support.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <Link href="/bookings/new" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-10 h-16 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 shadow-[0_20px_50px_rgba(13,175,190,0.3)] hover:scale-105 active:scale-95 transition-all">
                <SendHorizontal className="w-4 h-4" />
                Get a Free Quote
              </button>
            </Link>
            <Link href="/#solutions" className="w-full sm:w-auto">
              <GlassButton className="w-full sm:w-auto px-10 h-16 bg-white/5 border-white/10 text-white/80 text-[10px] font-black uppercase tracking-widest rounded-2xl gap-3">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center pl-0.5">
                   <Play className="w-3 h-3 fill-white" />
                </div>
                Explore Our Services
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Right Column: Assistant Interface */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
           <AssistantCard />
        </div>
      </div>
    </section>
  );
}
