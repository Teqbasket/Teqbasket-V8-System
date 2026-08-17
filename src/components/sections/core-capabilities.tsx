'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Smartphone, 
  BarChart3, 
  Monitor, 
  LayoutGrid, 
  Cloud, 
  ShoppingCart, 
  Palette, 
  Search, 
  RefreshCcw, 
  ShieldCheck, 
  Megaphone 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';

/**
 * APN Core Capabilities Mesh
 * High-fidelity 12-node grid with optimized spacing and narrative density.
 */

const CAPABILITIES = [
  { 
    title: 'WEB DEVELOPMENT', 
    desc: 'Modern, responsive & high-performance websites', 
    icon: Globe 
  },
  { 
    title: 'MOBILE APP DEVELOPMENT', 
    desc: 'Android & iOS apps that users love', 
    icon: Smartphone 
  },
  { 
    title: 'ERP SOLUTIONS', 
    desc: 'Powerful ERP systems to streamline your operations', 
    icon: BarChart3 
  },
  { 
    title: 'CRM SOLUTIONS', 
    desc: 'Build strong customer relationships at scale', 
    icon: Monitor 
  },
  { 
    title: 'AI & AUTOMATION', 
    desc: 'Intelligent automation for better business outcomes', 
    icon: LayoutGrid 
  },
  { 
    title: 'CLOUD SOLUTIONS', 
    desc: 'Scalable, secure & reliable cloud infrastructure', 
    icon: Cloud 
  },
  { 
    title: 'E-COMMERCE', 
    desc: 'Online stores that convert and scale globally', 
    icon: ShoppingCart 
  },
  { 
    title: 'UI/UX DESIGN', 
    desc: 'Beautiful designs with high-fidelity experience', 
    icon: Palette 
  },
  { 
    title: 'SEO OPTIMIZATION', 
    desc: 'Rank higher & grow your organic registry', 
    icon: Search 
  },
  { 
    title: 'DEVOPS SERVICES', 
    desc: 'CI/CD, automation & infrastructure hardening', 
    icon: RefreshCcw 
  },
  { 
    title: 'CYBERSECURITY', 
    desc: 'Protect your data & corporate business identity', 
    icon: ShieldCheck 
  },
  { 
    title: 'DIGITAL MARKETING', 
    desc: 'Grow your brand online with clinical precision', 
    icon: Megaphone 
  },
];

export function CoreCapabilities() {
  return (
    <section className="py-24 relative overflow-hidden" id="capabilities">
      <div className="max-w-[1440px] mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-6 mb-24 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
              INNOVATION HUB
           </div>
           <h2 className="text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tighter text-foreground uppercase leading-none font-headline">
              CORE CAPABILITIES
           </h2>
        </div>

        {/* Capabilities Grid Mesh */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 md:gap-10">
          {CAPABILITIES.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.6 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-10 h-full flex flex-col items-center text-center gap-8 rounded-[3.5rem] bg-card/60 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl">
                {/* 🌀 Icon Node */}
                <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary transition-all duration-500 shadow-inner">
                  <item.icon className="w-7 h-7 text-primary group-hover:text-white transition-colors" />
                </div>

                {/* 📝 Narrative Node */}
                <div className="space-y-4">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-foreground leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[140px] mx-auto">
                    {item.desc}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
