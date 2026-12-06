'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, SendHorizontal, Zap } from 'lucide-react';
import { GlassButton } from '@/components/shared/glass';
import { HeroAnimation } from './hero-animations';
import { FoundersSection } from './founders';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { PageBackground } from '@/components/shared/page-background';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Hero Section - DYNAMIC OVERRIDE v4.6
 * 
 * Synchronized with requested branding and background mesh.
 * - Primary: "Get a Quote" -> /bookings/new
 * - Secondary: "Our Team" -> /team
 * - Background Protocol: CSS-only mesh (No Images)
 * FIXED: Resolved background occlusion by removing redundant solid background style and adjusting z-index.
 */
interface HeroSectionProps {
  data?: any;
}

export function HeroSection({ data }: HeroSectionProps) {
  // --- DYNAMIC STYLE MESH ---
  // Background color is handled by PageBackground to ensure curves are visible on top of the base color.
  const sectionStyle = {
    // backgroundColor: data?.backgroundColor || undefined, // REMOVED to prevent curve occlusion
  };

  const textStyle = {
    color: data?.textColor || undefined,
  };

  const primaryBtnStyle = {
    backgroundColor: data?.primaryButtonColor || undefined,
    color: data?.primaryButtonTextColor || undefined,
  };

  const secondaryBtnStyle = {
    backgroundColor: data?.secondaryButtonColor || undefined,
    color: data?.secondaryButtonTextColor || undefined,
  };

  // Resolve background config with clinical fallback
  // ENFORCEMENT: Strictly utilize 'gradient' type for CSS-only curves as per architecture update
  const backgroundConfig = {
    ...data?.backgroundConfig,
    type: 'gradient',
    backgroundColor: data?.backgroundColor || '#f8fafc',
    showDots: data?.backgroundConfig?.showDots ?? true
  };

  return (
    <section 
      style={sectionStyle}
      className="relative md:min-h-[750px] min-h-[600px] h-auto pt-24 md:pt-16 pb-8 flex flex-col items-center justify-center overflow-hidden transition-colors duration-700 bg-transparent"
      aria-label="APN WebWorks Hero"
    >
      {/* BACKGROUND MESH: Synchronized with Admin Registry & CSS Protocols */}
      <PageBackground config={backgroundConfig as any} className="z-0" />

      <div className="max-w-7xl mx-auto w-full px-6 flex-1 flex flex-col justify-between relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center flex-1">
          
          <div className="md:col-span-7 space-y-6 md:space-y-6 animate-fade-in-up text-center md:text-left flex flex-col justify-center py-8 md:py-0 relative z-20">
            
            <div className="inline-flex items-center self-center md:self-start gap-3 rounded-full border border-primary/20 bg-white/40 dark:bg-background/40 backdrop-blur-xl px-5 py-2 text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] text-primary shadow-2xl select-none">
              <ShieldCheck className="w-4 h-4 text-primary/60" aria-hidden="true" />
              {data?.badge || 'TRUSTED WEB SOLUTIONS IN CANADA'}
            </div>
            
            <div className="space-y-4 md:space-y-5 relative">
              <h1 
                style={textStyle}
                className="text-4xl md:text-5xl lg:text-7xl font-black uppercase tracking-tighter leading-[1.0] md:leading-[0.95] font-headline text-foreground"
              >
                 {data?.title?.split('\n').map((line: string, i: number, arr: any[]) => (
                   <React.Fragment key={i}>
                     <span className={cn(i === arr.length - 1 && !data?.textColor ? "text-apn-lime drop-shadow-[0_0_20px_rgba(var(--apn-lime),0.2)]" : "")}>
                       {line}
                     </span>
                     {i < arr.length - 1 && <br className="hidden md:block" />}
                   </React.Fragment>
                 )) || (
                   <>
                     <span className="text-foreground dark:text-white">We Build</span> <br className="hidden md:block" />
                     <span className="text-apn-cyan">Better Websites</span><br className="hidden md:block" />
                     <span className="text-foreground dark:text-white">For</span> <span className="text-apn-lime">Your Business</span>
                   </>
                 )}
              </h1>
              
              <p 
                style={{ color: data?.textColor ? `${data.textColor}99` : undefined }}
                className="text-sm md:text-base text-muted-foreground font-medium max-xl mx-auto md:mx-0 leading-relaxed tracking-tight opacity-90 px-2 md:px-0"
              >
                {data?.subtitle || 'APN WebWorks helps businesses grow with modern websites, custom software, and reliable technical support.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 md:gap-6 pt-4 md:pt-2">
              <Link href={data?.primaryCtaLink || "/bookings/new"} className="w-full sm:w-auto">
                <button 
                  style={primaryBtnStyle}
                  className="w-full sm:w-auto px-8 md:px-12 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em] rounded-full flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(var(--apn-navy),0.4)] hover:-translate-y-1.5 transition-all duration-500 group relative overflow-hidden focus-visible:ring-4 focus-visible:ring-primary/30 outline-none"
                >
                  <div className="absolute inset-0 bg-white/15 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none" aria-hidden="true" />
                  <SendHorizontal className="w-4 h-4 md:w-5 md:h-5 relative z-10 group-hover:translate-x-1.5 transition-transform" aria-hidden="true" />
                  <span className="relative z-10">{data?.primaryCtaText || 'Get a Quote'}</span>
                </button>
              </Link>
              <Link href={data?.secondaryCtaLink || "/team"} className="w-full sm:w-auto">
                <GlassButton 
                  style={secondaryBtnStyle}
                  className="w-full sm:w-auto px-8 md:px-12 h-14 bg-background/20 hover:bg-primary/10 text-foreground dark:text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.25em] rounded-full gap-4 group transition-all duration-500"
                >
                  {data?.secondaryCtaText || 'Our Team'}
                </GlassButton>
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex items-center justify-center md:justify-end min-h-[400px] md:min-h-[500px] relative mt-12 md:mt-0">
             <div className="absolute inset-0 flex items-center justify-center md:justify-end pointer-events-none">
                <div className="w-[140%] h-[140%] md:w-[160%] md:h-[160%] flex items-center justify-center transition-all duration-700 will-change-transform">
                   {/* 1. VISUAL PRIORITY: If a static image is stabilized, project it. Otherwise, initialize animation. */}
                   {data?.heroImage ? (
                      <div className="relative w-[60%] aspect-square rounded-[4rem] overflow-hidden shadow-2xl border-4 border-background animate-fade-in-up">
                         <Image 
                           src={data.heroImage} 
                           alt="" 
                           fill 
                           className="object-cover" 
                           unoptimized 
                         />
                         <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent pointer-events-none" />
                      </div>
                   ) : (
                      <HeroAnimation 
                        preset={data?.animationPreset || 'GLOBAL_TELEMETRY_ORB'} 
                        speed={data?.animationSpeed || 1}
                        intensity={data?.animationScale || 1}
                        customCode={data?.customCanvasCode}
                      />
                   )}
                </div>
             </div>
          </div>
        </div>

        <div className="w-full pt-6 mt-16 md:mt-0 border-t border-border/10">
           <FoundersSection />
        </div>
      </div>
    </section>
  );
}
