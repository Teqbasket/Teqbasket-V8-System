'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { HeroAnimation, type HeroAnimationPreset } from './hero-animations';

interface HeroData {
  title: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  animationPreset: HeroAnimationPreset;
  isVisible: boolean;
}

const DEFAULT_HERO: HeroData = {
  title: "Accelerate Scale. \nCommand Success.",
  subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
  primaryCtaText: "Initialize Protocol",
  primaryCtaLink: "/dashboard",
  secondaryCtaText: "The Collective",
  secondaryCtaLink: "/team",
  animationPreset: "NEURAL_MESH",
  isVisible: true
};

export function HeroSection({ data = DEFAULT_HERO }: { data?: HeroData | null }) {
  // Hardening: Fallback to default if data is null from Firestore (Registry Handshake)
  const hero = data || DEFAULT_HERO;

  if (hero.isVisible === false) return null;

  return (
    <section className="relative pt-48 pb-32 px-6 overflow-hidden min-h-[90vh] flex items-center">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Text Content */}
        <div className="space-y-12 animate-fade-in-up z-10 text-center lg:text-left">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.3em] text-primary">
            Operational Intelligence Mesh V8.0
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] text-gradient">
            {(hero.title || DEFAULT_HERO.title).split('\n').map((line, i, arr) => (
              <React.Fragment key={i}>
                {line}
                {i < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
            {hero.subtitle || DEFAULT_HERO.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 pt-8">
            <Link href={hero.primaryCtaLink || DEFAULT_HERO.primaryCtaLink}>
              <GlassButton className="px-12 py-5 bg-primary text-primary-foreground border-primary shadow-primary/40 text-sm h-auto">
                {hero.primaryCtaText || DEFAULT_HERO.primaryCtaText}
              </GlassButton>
            </Link>
            <Link href={hero.secondaryCtaLink || DEFAULT_HERO.secondaryCtaLink}>
              <GlassButton className="px-12 py-5 bg-white/5 text-foreground border-white/10 text-sm gap-3 h-auto group">
                {hero.secondaryCtaText || DEFAULT_HERO.secondaryCtaText} 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Animation Node */}
        <div className="relative h-[400px] lg:h-[600px] w-full flex items-center justify-center">
           <div className="absolute inset-0 bg-primary/5 rounded-[4rem] blur-3xl opacity-20" />
           <HeroAnimation preset={hero.animationPreset || DEFAULT_HERO.animationPreset} className="scale-125" />
           
           {/* Visual Indicators */}
           <div className="absolute top-1/4 -right-4 p-4 glass-card border-accent/30 rounded-2xl animate-bounce duration-3000 hidden xl:block">
              <Zap className="w-6 h-6 text-accent" />
           </div>
           <div className="absolute bottom-1/4 -left-4 p-4 glass-card border-success/30 rounded-2xl animate-bounce delay-1000 duration-3000 hidden xl:block">
              <CheckCircle2 className="w-6 h-6 text-success" />
           </div>
        </div>
      </div>
    </section>
  );
}
