'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  HeartPulse, 
  Scale, 
  Home, 
  ShoppingCart, 
  HardHat, 
  Factory, 
  Truck, 
  Utensils, 
  GraduationCap, 
  Flower2, 
  Landmark, 
  Droplets,
  ArrowUpRight,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';

/**
 * APN Industries Mesh - High Fidelity Reconstruction
 * Optimized vertical hierarchy and card spacing.
 */

const INDUSTRY_VERTICALS = [
  { 
    title: 'HEALTHCARE & MEDICAL', 
    desc: 'Patient portals, appointment systems, and data management.', 
    icon: HeartPulse 
  },
  { 
    title: 'LEGAL & LAW FIRMS', 
    desc: 'Professional websites, client portals, and case management.', 
    icon: Scale 
  },
  { 
    title: 'REAL ESTATE', 
    desc: 'Property listings, advanced search, and lead management.', 
    icon: Home 
  },
  { 
    title: 'RETAIL & ECOMMERCE', 
    desc: 'Online stores, inventory management, and secure payments.', 
    icon: ShoppingCart 
  },
  { 
    title: 'CONSTRUCTION & CONTRACTORS', 
    desc: 'Project showcases, quote requests, and lead generation.', 
    icon: HardHat 
  },
  { 
    title: 'MANUFACTURING & INDUSTRY', 
    desc: 'Custom solutions for production, supply chain and automation.', 
    icon: Factory 
  },
  { 
    title: 'TRANSPORTATION & LOGISTICS', 
    desc: 'Fleet management, shipment tracking, and route optimization.', 
    icon: Truck 
  },
  { 
    title: 'RESTAURANTS & FOOD SERVICES', 
    desc: 'Online ordering, table reservations, and digital menus.', 
    icon: Utensils 
  },
  { 
    title: 'EDUCATION & TRAINING', 
    desc: 'LMS platforms, online courses, and student portals.', 
    icon: GraduationCap 
  },
  { 
    title: 'BEAUTY & WELLNESS', 
    desc: 'Salon & spa websites, appointment booking, and loyalty.', 
    icon: Flower2 
  },
  { 
    title: 'FINANCIAL SERVICES & INSURANCE', 
    desc: 'Secure websites, client portals, and tracking solutions.', 
    icon: Landmark 
  },
  { 
    title: 'CLEANING SERVICES', 
    desc: 'Service booking, index quotes, and staff management.', 
    icon: Droplets 
  }
];

export function IndustriesShowcase() {
  return (
    <section className="py-24 relative overflow-hidden" id="industries">
      <div className="max-w-[1440px] mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-6 mb-24 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.5em]">
              INDUSTRIES WE EMPOWER
           </div>
           <h2 className="text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tighter text-foreground uppercase leading-tight max-w-4xl mx-auto font-headline">
              POWERING GROWTH AND SUCCESS FOR BUSINESSES IN EVERY INDUSTRY.
           </h2>
        </div>

        {/* Industry Grid Mesh */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 md:gap-10">
          {INDUSTRY_VERTICALS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-10 h-full flex flex-col items-center text-center gap-8 rounded-[3.5rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl">
                {/* 🌀 Icon Node */}
                <div className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center bg-primary/5 border border-primary/10 group-hover:scale-110 transition-all duration-500 shadow-inner">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>

                {/* 📝 Narrative Node */}
                <div className="space-y-4 flex-1">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-foreground leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[160px] mx-auto">
                    {item.desc}
                  </p>
                </div>

                {/* 🔘 Interactive Gateway Node */}
                <div className="w-12 h-12 rounded-full bg-secondary/30 border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:border-primary transition-all duration-500 shadow-lg">
                   <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
