'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Users, Headset, Trophy, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Operational Telemetry Bar - COMPACT RECALIBRATION v11.0
 * 
 * High-fidelity compact mesh derived from visual reference.
 * Features: One-row desktop layout, reduced width/height, and brand-accurate accents.
 */

const stats = [
  { 
    label: 'Projects Delivered', 
    value: '100+', 
    icon: Rocket,
    accentColor: 'text-apn-lime'
  },
  { 
    label: 'Happy Clients', 
    value: '50+', 
    icon: Users,
    accentColor: 'text-apn-cyan'
  },
  { 
    label: 'Technical Support', 
    value: '24/7', 
    icon: Headset,
    accentColor: 'text-apn-cyan'
  },
  { 
    label: 'Client Satisfaction', 
    value: '100%', 
    icon: Trophy,
    accentColor: 'text-apn-yellow'
  },
];

export function StatsBar() {
  return (
    <section className="w-full px-6 py-2">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-6xl mx-auto bg-white dark:bg-slate-950/40 border border-border/40 rounded-[2rem] shadow-xl overflow-hidden backdrop-blur-xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-center">
          {stats.map((stat, i) => (
            <React.Fragment key={stat.label}>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="flex items-center gap-4 px-6 py-4 group cursor-default transition-colors hover:bg-secondary/5"
              >
                {/* Icon Mesh with Brand Accents */}
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full bg-apn-lime/5 dark:bg-apn-lime/10 flex items-center justify-center border border-apn-lime/10 shadow-inner group-hover:bg-apn-lime/10 transition-all duration-500">
                    <stat.icon className="w-5 h-5 text-[#0C92A1]" strokeWidth={2.5} />
                  </div>
                  
                  {/* Visual "Sparkle" Accents from Reference */}
                  <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Sparkles className="w-3.5 h-3.5 text-apn-yellow fill-apn-yellow" />
                  </div>
                  <div className="absolute top-0 right-[-2px] flex flex-col gap-0.5 pointer-events-none">
                     <div className="w-1 h-0.5 bg-apn-yellow rounded-full rotate-[30deg]" />
                     <div className="w-1.5 h-0.5 bg-apn-yellow rounded-full rotate-[-20deg]" />
                  </div>
                </div>

                <div className="space-y-0">
                  <p className="text-xl font-black tracking-tighter text-[#082A52] dark:text-white leading-none">
                    {stat.value}
                  </p>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none whitespace-nowrap mt-1">
                    {stat.label}
                  </p>
                </div>
              </motion.div>

              {/* Vertical Divider Mesh */}
              {i < stats.length - 1 && (
                <div className="hidden lg:block h-8 w-px bg-border/40" />
              )}
            </React.Fragment>
          ))}
        </div>
      </motion.div>
    </section>
  );
}