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
 * High-fidelity 12-node grid based on the provided technical discovery design.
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
    desc: 'Powerful ERP systems to streamline...', 
    icon: BarChart3 
  },
  { 
    title: 'CRM SOLUTIONS', 
    desc: 'Build strong customer relationships', 
    icon: Monitor 
  },
  { 
    title: 'AI & AUTOMATION', 
    desc: 'Intelligent automation for better outcomes', 
    icon: LayoutGrid 
  },
  { 
    title: 'CLOUD SOLUTIONS', 
    desc: 'Scalable, secure & reliable cloud services', 
    icon: Cloud 
  },
  { 
    title: 'E-COMMERCE', 
    desc: 'Online stores that convert and scale', 
    icon: ShoppingCart 
  },
  { 
    title: 'UI/UX DESIGN', 
    desc: 'Beautiful designs with great user experience', 
    icon: Palette 
  },
  { 
    title: 'SEO OPTIMIZATION', 
    desc: 'Rank higher & grow organically', 
    icon: Search 
  },
  { 
    title: 'DEVOPS SERVICES', 
    desc: 'CI/CD, automation & infrastructure', 
    icon: RefreshCcw 
  },
  { 
    title: 'CYBERSECURITY', 
    desc: 'Protect your data & business identity', 
    icon: ShieldCheck 
  },
  { 
    title: 'DIGITAL MARKETING', 
    desc: 'Grow your brand online effectively', 
    icon: Megaphone 
  },
];

export function CoreCapabilities() {
  return (
    <section className="pt-10 pb-24 relative overflow-hidden" id="capabilities">
      <div className="max-w-[1440px] mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-20 animate-fade-in-up">
           <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">
              INNOVATION HUB
           </p>
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black italic tracking-tighter text-foreground uppercase leading-none font-headline">
              CORE CAPABILITIES
           </h2>
        </div>

        {/* Capabilities Grid Mesh */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
          {CAPABILITIES.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.5 }}
              viewport={{ once: true }}
            >
              <GlassCard className="group p-6 md:p-8 h-full flex flex-col items-center text-center gap-6 rounded-[2rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl">
                {/* 🌀 Icon Node */}
                <div className="w-12 h-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:scale-110 group-hover:border-primary/20 transition-all duration-500 shadow-inner">
                  <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>

                {/* 📝 Narrative Node */}
                <div className="space-y-2">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-foreground leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed max-w-[160px] mx-auto">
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