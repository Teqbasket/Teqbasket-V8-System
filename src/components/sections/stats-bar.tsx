'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Users, Headset, Trophy, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Operational Telemetry Bar - REDESIGNED v10.0
 * 
 * High-fidelity compact mesh derived from visual reference.
 * Features: Vertical separators, brand-accurate accents, and kinetic hover protocols.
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
    <section className="w-full px-6 py-4">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-7xl mx-auto bg-white dark:bg-slate-950/40 border border-border/40 rounded-[2.5rem] shadow-xl overflow-hidden backdrop-blur-xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-center">
          {stats.map((stat, i) => (
            <React.Fragment key={stat.label}>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-4 px-8 py-6 group cursor-default transition-colors hover:bg-secondary/5"
              >
                {/* Icon Mesh with Brand Accents */}
                <div className="relative shrink-0">
                  <div className="w-14 h-14 rounded-full bg-apn-lime/5 dark:bg-apn-lime/10 flex items-center justify-center border border-apn-lime/10 shadow-inner group-hover:bg-apn-lime/10 transition-all duration-500">
                    <stat.icon className="w-6 h-6 text-[#0C92A1]" strokeWidth={2.5} />
                  </div>
                  
                  {/* Visual "Sparkle" Accents from Reference */}
                  <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Sparkles className="w-4 h-4 text-apn-yellow fill-apn-yellow" />
                  </div>
                  <div className="absolute top-0 right-[-4px] flex flex-col gap-1 pointer-events-none">
                     <div className="w-1.5 h-0.5 bg-apn-yellow rounded-full rotate-[30deg]" />
                     <div className="w-2 h-0.5 bg-apn-yellow rounded-full rotate-[-20deg]" />
                  </div>
                </div>

                <div className="space-y-0.5">
                  <p className="text-2xl font-black tracking-tighter text-[#082A52] dark:text-white leading-none">
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none whitespace-nowrap">
                    {stat.label}
                  </p>
                </div>
              </motion.div>

              {/* Vertical Divider Mesh */}
              {i < stats.length - 1 && (
                <div className="hidden lg:block h-12 w-px bg-border/40" />
              )}
            </React.Fragment>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
