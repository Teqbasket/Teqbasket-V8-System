'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Target, 
  Globe, 
  CheckCircle2, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

/**
 * APN About Architecture Node - COMPACT v1.0
 * 
 * High-fidelity corporate narrative designed for maximal vertical density.
 * Orchestrates mission, pillars, and global reach within a single-scroll mesh.
 */
export default function AboutPage() {
  const pillars = [
    { 
      title: 'INNOVATION', 
      desc: 'Architecting cutting-edge technical discovery.', 
      icon: Sparkles 
    },
    { 
      title: 'PRECISION', 
      desc: 'Forensic attention to operational detail.', 
      icon: Target 
    },
    { 
      title: 'SCALE', 
      desc: 'Engineered for planetary-scale production.', 
      icon: Zap 
    }
  ];

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-24">
        
        {/* PHASE 1: ORIGIN NARRATIVE */}
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Corporate Origin Node
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline">
            Engineering the Future<br/>Of Business Operations.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            APN WebWorks is a high-performance IT ecosystem built to stabilize, scale, and synchronize global enterprise management.
          </p>
        </section>

        {/* PHASE 2: STRATEGIC PILLARS MESH */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pillars.map((pillar, idx) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
            >
              <GlassCard className="group p-10 h-full flex flex-col items-center text-center gap-6 border-primary/5 hover:border-primary/20 transition-all duration-500">
                <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner">
                  <pillar.icon className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-foreground font-headline">
                    {pillar.title}
                  </h3>
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* PHASE 3: MISSION OVERVIEW */}
        <Card className="border-none glass-card p-12 md:p-20 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
             <Cpu className="w-64 h-64" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-tight font-headline uppercase">
                The APN Mission Protocol
              </h2>
              <div className="space-y-6">
                {[
                  "Eliminating operational friction through unified systems.",
                  "Enabling zero-latency growth for small to mid-sized entities.",
                  "Protecting digital assets with forensic security hardening."
                ].map((text, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-1" />
                    <p className="text-lg font-medium text-foreground/80 leading-snug">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-10 bg-primary rounded-[3rem] text-primary-foreground space-y-6 shadow-3xl shadow-primary/20">
               <Globe className="w-12 h-12 mb-4" />
               <h3 className="text-2xl font-black tracking-tight">Global Connectivity</h3>
               <p className="text-base font-medium opacity-80 leading-relaxed">
                 From our HQ in Toronto, we orchestrate technical discovery for clients worldwide. Our V8 Mesh runtime ensures your business identity is propagated globally with zero latency.
               </p>
               <Link href="/bookings/new" className="block pt-4">
                 <Button variant="glass" className="w-full h-14 font-black uppercase tracking-widest text-xs gap-3">
                   Initialize Connection
                   <ArrowRight className="w-4 h-4" />
                 </Button>
               </Link>
            </div>
          </div>
        </Card>

        {/* FOOTER TERMINUS */}
        <div className="pt-12 flex flex-col items-center gap-6 opacity-30 select-none">
           <ShieldCheck className="w-6 h-6 text-primary" />
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-center">
             APN-IDENTITY-NODE • CORPORATE NARRATIVE VERIFIED
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
