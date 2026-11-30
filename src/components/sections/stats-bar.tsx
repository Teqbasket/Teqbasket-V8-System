'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Users, Headset, Trophy, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * APN Operational Telemetry Bar - STABILIZED v13.0
 * 
 * Orchestrates a 4-column, 1-row layout on desktop with max-w-7xl alignment.
 * Maintains 2x2 grid on mobile for optimal legibility.
 * Forensicially synchronizes brand colors and accents.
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
        className="max-w-7xl mx-auto bg-white dark:bg-slate-950/40 border border-border/40 rounded-[2.5rem] shadow-xl overflow-hidden backdrop-blur-xl"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 items-center">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label}
              whileHover={{ scale: 1.01 }}
              className={cn(
                "flex items-center justify-center gap-4 px-6 py-6 group cursor-default transition-colors hover:bg-secondary/5",
                // Desktop vertical dividers (1 row of 4)
                i < 3 && "lg:border-r border-border/40",
                // Mobile dividers (2 rows of 2)
                i % 2 === 0 && "border-r lg:border-r-0 border-border/40", 
                i < 2 && "border-b lg:border-b-0 border-border/40"
              )}
            >
              {/* Icon Mesh with Brand Accents */}
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-apn-lime/5 dark:bg-apn-lime/10 flex items-center justify-center border border-apn-lime/10 shadow-inner group-hover:bg-apn-lime/10 transition-all duration-500">
                  <stat.icon className="w-5 h-5 text-[#0C92A1]" strokeWidth={2.5} />
                </div>
                
                {/* Visual "Sparkle" Accents from Reference */}
                <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <Sparkles className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
                </div>
                <div className="absolute top-0 right-[-2px] flex flex-col gap-0.5 pointer-events-none">
                   <div className="w-1 h-0.5 bg-[#FACC15] rounded-full rotate-[30deg]" />
                   <div className="w-1.5 h-0.5 bg-[#FACC15] rounded-full rotate-[-20deg]" />
                </div>
              </div>

              <div className="space-y-0 text-left">
                <p className="text-xl font-black tracking-tighter text-[#082A52] dark:text-white leading-none">
                  {stat.value}
                </p>
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none whitespace-nowrap mt-1">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}