'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { HeroAnimation, type HeroAnimationPreset } from './hero-animations';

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
  badge: "Operational Intelligence Mesh V8.0",
  title: "Accelerate Scale. \nCommand Success.",
  subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
  primaryCtaText: "Initialize Protocol",
  primaryCtaLink: "/dashboard",
  secondaryCtaText: "The Collective",
  secondaryCtaLink: "/team",
  animationPreset: "NEURAL_MESH",
  animationSpeed: 1.0,
  animationScale: 1.0,
  isVisible: true
};

export function HeroSection({ data = DEFAULT_HERO }: { data?: HeroData | null }) {
  const hero = data || DEFAULT_HERO;
  const titleLines = (hero.title || DEFAULT_HERO.title).split('\n');

  if (hero.isVisible === false) return null;

  return (
    <section className="relative pt-24 md:pt-32 pb-12 md:pb-16 px-6 overflow-hidden flex items-center min-h-[85vh] lg:min-h-[90vh]">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 xl:gap-32 items-center">
        
        {/* Left Column: Narrative Mesh */}
        <div className="space-y-6 md:space-y-10 animate-fade-in-up z-10 text-center lg:text-left">
          <div className="inline-flex items-center rounded-full border border-primary/10 bg-primary/5 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.3em] text-primary/80 dark:text-primary/60">
            {hero.badge || DEFAULT_HERO.badge}
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black tracking-tighter leading-[1.1] md:leading-[1] flex flex-col text-foreground">
            {titleLines.slice(0, -1).map((line, i) => (
              <span key={i}>{line}</span>
            ))}
            <span className="text-apn-lime">{titleLines[titleLines.length - 1]}</span>
          </h1>
          
          <p className="text-base md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
            {hero.subtitle || DEFAULT_HERO.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 md:gap-6 pt-6 md:pt-10">
            <Link href={hero.primaryCtaLink || DEFAULT_HERO.primaryCtaLink} className="w-full sm:w-auto">
              <GlassButton className="w-full sm:w-auto px-10 h-14 bg-primary text-primary-foreground border-primary shadow-primary/40 text-xs rounded-2xl">
                {hero.primaryCtaText || DEFAULT_HERO.primaryCtaText}
              </GlassButton>
            </Link>
            <Link href={hero.secondaryCtaLink || DEFAULT_HERO.secondaryCtaLink} className="w-full sm:w-auto">
              <GlassButton className="w-full sm:w-auto px-10 h-14 bg-secondary/50 dark:bg-white/5 text-foreground border-border dark:border-white/10 text-xs gap-2 group rounded-2xl">
                {hero.secondaryCtaText || DEFAULT_HERO.secondaryCtaText} 
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Right Column: Visual Mesh */}
        <div className="relative h-[350px] sm:h-[450px] lg:h-[600px] w-full flex items-center justify-center">
           <div className="absolute inset-0 bg-primary/5 rounded-[4rem] blur-3xl opacity-10 pointer-events-none" />
           <HeroAnimation 
              preset={hero.animationPreset || DEFAULT_HERO.animationPreset} 
              speed={hero.animationSpeed || DEFAULT_HERO.animationSpeed}
              scale={hero.animationScale || DEFAULT_HERO.animationScale}
              className="scale-100 md:scale-110" 
           />
           
           {/* Visual Indicators - Hidden on smaller screens to prevent clutter */}
           <div className="absolute top-1/4 right-0 p-3 glass-card border-accent/20 rounded-2xl animate-bounce duration-3000 hidden 2xl:block">
              <Zap className="w-5 h-5 text-accent" />
           </div>
           <div className="absolute bottom-1/4 left-0 p-3 glass-card border-success/20 rounded-2xl animate-bounce delay-1000 duration-3000 hidden 2xl:block">
              <CheckCircle2 className="w-5 h-5 text-success" />
           </div>
        </div>
      </div>
    </section>
  );
}
