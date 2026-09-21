'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Target, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  BarChart3, 
  Rocket, 
  Star, 
  HelpCircle, 
  MousePointer2, 
  FileText,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

const ICON_MAP: Record<string, any> = {
  Zap, Target, ShieldCheck, ArrowRight, CheckCircle2, Layers, BarChart3, Rocket, Star, HelpCircle, MousePointer2, FileText, Globe
};

/**
 * APN Block Renderer - ARCHITECTURAL PROJECTION v1.0
 * 
 * Projects high-fidelity UI blocks based on their technical archetype.
 * Supports metadata-driven system blocks and raw HTML custom nodes.
 */
export function BlockRenderer({ block }: { block: any }) {
  const meta = block.metadata || {};
  const type = meta.blockType || 'TEXT';
  const data = meta.blockData || {};

  // Custom Scoped CSS logic - Unique ID anchoring
  const blockId = `apn-block-${block.id}`;
  const customStyles = block.body?.css ? (
    <style dangerouslySetInnerHTML={{ __html: `#${blockId} { ${block.body.css} }` }} />
  ) : null;

  switch (type) {
    case 'HERO':
      return (
        <section id={blockId} className="relative py-24 md:py-40 overflow-hidden bg-[#051426]">
          {customStyles}
          {block.image && (
            <div className="absolute inset-0 opacity-20">
              <Image src={block.image} alt="" fill className="object-cover" unoptimized />
              <div className="absolute inset-0 bg-gradient-to-b from-[#051426] via-transparent to-[#051426]" />
            </div>
          )}
          <div className="max-w-7xl mx-auto px-6 relative z-10 text-center space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 px-4 py-1.5 uppercase font-black tracking-widest text-[9px]">
                {data.badge || 'TECHNICAL BLOCK'}
              </Badge>
              <h2 className="text-4xl md:text-7xl font-black text-white mt-6 tracking-tighter uppercase leading-[0.95] font-headline">
                {data.title || block.title}
              </h2>
              <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mt-6 font-medium leading-relaxed">
                {data.subtitle || block.description}
              </p>
              {data.ctaLink && (
                <div className="pt-10">
                  <Link href={data.ctaLink}>
                    <button className="px-10 h-14 bg-primary text-white text-[11px] font-black uppercase tracking-widest rounded-full shadow-2xl hover:-translate-y-1 transition-all">
                      {data.ctaText || 'Learn More'} <ArrowRight className="ml-2 w-4 h-4 inline" />
                    </button>
                  </Link>
                </div>
              )}
            </motion.div>
          </div>
        </section>
      );

    case 'FEATURES':
      return (
        <section id={blockId} className="py-24 bg-secondary/5">
          {customStyles}
          <div className="max-w-7xl mx-auto px-6 space-y-16">
            <div className="text-center space-y-4">
               <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase font-headline">{data.title || block.title}</h2>
               <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base">{data.subtitle || block.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(data.items || []).map((item: any, i: number) => {
                const Icon = ICON_MAP[item.icon] || Zap;
                return (
                  <GlassCard key={i} className="p-10 rounded-[3rem] space-y-6 hover:border-primary/40 transition-all duration-500 bg-card/60 shadow-xl">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                       <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="space-y-2">
                       <h3 className="text-xl font-black uppercase tracking-tight">{item.title}</h3>
                       <p className="text-sm font-medium text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </section>
      );

    case 'CTA':
      return (
        <section id={blockId} className="py-20 px-6">
           {customStyles}
           <div className="max-w-5xl mx-auto bg-primary text-white p-12 md:p-20 rounded-[3rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><Rocket className="w-48 h-48" /></div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase font-headline relative z-10">{data.title || block.title}</h2>
              <p className="text-white/60 text-base md:text-xl font-medium leading-relaxed max-w-2xl mx-auto relative z-10">{data.subtitle || block.description}</p>
              <div className="pt-6 relative z-10">
                 <Link href={data.ctaLink || '/bookings/new'}>
                    <button className="px-12 h-14 bg-white text-primary rounded-full font-black uppercase text-[11px] tracking-widest shadow-2xl hover:bg-apn-lime transition-all duration-500">
                       {data.ctaText || 'Get Started Now'}
                    </button>
                 </Link>
              </div>
           </div>
        </section>
      );

    case 'CUSTOM':
    default:
      return (
        <section id={blockId} className="relative py-12 px-6">
          {customStyles}
          <div className="max-w-7xl mx-auto" dangerouslySetInnerHTML={{ __html: block.body?.html || '' }} />
        </section>
      );
  }
}
