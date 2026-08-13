'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight, Zap, CheckCircle2, ShieldCheck, SendHorizontal } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { HeroAnimation, type HeroAnimationPreset } from './hero-animations';
import { cn } from '@/lib/utils';

interface HeroData {
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  animationPreset: HeroAnimationPreset;
  animationSpeed?: number;
  animationScale?: number;
  isVisible: boolean;
}

const DEFAULT_HERO: HeroData = {
  badge: "ENGINEERING EXCELLENCE AT THE EDGE",
  title: "WE BUILD POWERFUL DIGITAL \n SOLUTIONS FOR GROWING \n BUSINESSES \n FOR ENTERPRISE GROWTH",
  subtitle: "APN WebWorks IT Solutions engineers modern websites, custom software architecture, and secure e-commerce portals.",
  primaryCtaText: "GET A FREE QUOTE",
  primaryCtaLink: "/bookings/new",
  secondaryCtaText: "EXPLORE OUR SERVICES",
  secondaryCtaLink: "/#solutions",
  animationPreset: "ORBITAL_VORTEX",
  animationSpeed: 1.0,
  animationScale: 1.0,
  isVisible: true
};

export function HeroSection({ data = DEFAULT_HERO }: { data?: HeroData | null }) {
  const hero = data || DEFAULT_HERO;
  const titleLines = (hero.title || DEFAULT_HERO.title).split('\n');

  if (hero.isVisible === false) return null;

  return (
    <section className="relative pt-24 md:pt-32 pb-16 px-6 overflow-hidden flex items-center min-h-[85vh] lg:min-h-[90vh]">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        
        {/* Left Column: Narrative Mesh */}
        <div className="space-y-8 animate-fade-in-up z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/60">
            <ShieldCheck className="w-3.5 h-3.5 text-apn-lime" />
            {hero.badge || DEFAULT_HERO.badge}
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black italic uppercase tracking-tighter leading-[1] flex flex-col text-foreground">
            {titleLines.slice(0, -1).map((line, i) => (
              <span key={i} className="text-white">{line}</span>
            ))}
            <span className="text-apn-lime mt-2">{titleLines[titleLines.length - 1]}</span>
          </h1>
          
          <p className="text-base md:text-lg text-white/50 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
            {hero.subtitle || DEFAULT_HERO.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-6 md:pt-10">
            <Link href={hero.primaryCtaLink || DEFAULT_HERO.primaryCtaLink} className="w-full sm:w-auto">
              <GlassButton className="w-full sm:w-auto px-10 h-16 bg-primary text-primary-foreground border-primary shadow-[0_0_40px_rgba(166,212,32,0.2)] text-[10px] font-black uppercase tracking-widest rounded-2xl group/btn">
                {hero.primaryCtaText || DEFAULT_HERO.primaryCtaText}
                <SendHorizontal className="w-4 h-4 ml-3 group-hover/btn:translate-x-1 transition-transform" />
              </GlassButton>
            </Link>
            <Link href={hero.secondaryCtaLink || DEFAULT_HERO.secondaryCtaLink} className="w-full sm:w-auto">
              <GlassButton className="w-full sm:w-auto px-10 h-16 bg-white/5 hover:bg-white/10 text-white/80 border-white/10 text-[10px] font-black uppercase tracking-widest rounded-2xl">
                {hero.secondaryCtaText || DEFAULT_HERO.secondaryCtaText} 
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Right Column: Visual Mesh */}
        <div className="relative h-[400px] sm:h-[500px] lg:h-[700px] w-full flex items-center justify-center">
           <div className="absolute inset-0 bg-primary/5 rounded-[4rem] blur-[120px] opacity-20 pointer-events-none" />
           <HeroAnimation 
              preset={hero.animationPreset || DEFAULT_HERO.animationPreset} 
              speed={hero.animationSpeed || DEFAULT_HERO.animationSpeed}
              scale={hero.animationScale || DEFAULT_HERO.animationScale}
           />
        </div>
      </div>
    </section>
  );
}
