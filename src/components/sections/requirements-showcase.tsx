'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  FileText, 
  ImageIcon, 
  ListTodo, 
  Palette, 
  Mail, 
  Globe, 
  ShoppingCart, 
  Copy
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';

/**
 * APN Readiness Mesh - ULTRA-COMPACT RECALIBRATION
 * 
 * Optimized for minimal vertical length and high-density sequential discovery.
 * Features a deliberate one-by-one staggered animation mesh from node 01 to 09.
 */

const REQUIREMENTS = [
  { id: '01', title: 'BUSINESS INFO', icon: Building2 },
  { id: '02', title: 'WEBSITE CONTENT', icon: FileText, hasTarget: true },
  { id: '03', title: 'IMAGES & MEDIA', icon: ImageIcon },
  { id: '04', title: 'PAGES & FEATURES', icon: ListTodo },
  { id: '05', title: 'DESIGN STYLE', icon: Palette },
  { id: '06', title: 'CONTACT DETAILS', icon: Mail },
  { id: '07', title: 'DOMAIN & HOSTING', icon: Globe },
  { id: '08', title: 'E-COMMERCE DATA', icon: ShoppingCart },
  { id: '09', title: 'REFERENCE SITES', icon: Copy },
];

export function RequirementsShowcase() {
  return (
    <section className="py-6 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node: High-Density Spacing */}
        <div className="text-center space-y-2 mb-10 animate-fade-in-up">
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              WHAT WE NEED TO GET STARTED
           </h2>
           <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-80">
              STABILIZE THESE <span className="text-primary font-black">9 TECHNICAL NODES</span> TO INITIALIZE DEPLOYMENT.
           </p>
        </div>

        {/* 9-Node Horizontal Mesh: "One-by-One" Staggered Propagation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3">
          {REQUIREMENTS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.85, y: 15 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ 
                delay: idx * 0.15, // Deliberate sequential lag for "one-by-one" effect
                duration: 0.5, 
                ease: "easeOut" 
              }}
              viewport={{ once: true, margin: "-20px" }}
              className="relative"
            >
              <GlassCard className="group p-4 h-full flex flex-col items-center justify-between text-center gap-6 rounded-[2rem] bg-card/30 border-border/30 hover:border-primary/40 transition-all duration-500 shadow-lg min-h-[140px]">
                
                {/* ID Node: Registry Tracking */}
                <span className="absolute top-3 left-4 text-[8px] font-black text-primary/30 uppercase select-none group-hover:text-primary transition-colors">
                  {item.id}
                </span>

                {/* Circular Icon Node: Compact Version */}
                <div className="relative mt-2">
                  <div className="w-12 h-12 rounded-full border border-primary/20 flex items-center justify-center bg-primary/5 group-hover:scale-110 group-hover:border-primary transition-all duration-500 shadow-inner">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  
                  {item.hasTarget && (
                    <div className="absolute -inset-1 pointer-events-none scale-110">
                       <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-primary/60" />
                       <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-primary/60" />
                       <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-primary/60" />
                       <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-primary/60" />
                    </div>
                  )}
                </div>

                {/* Label Node: Registry Attribute */}
                <h3 className="text-[8px] font-black uppercase tracking-wider text-foreground leading-tight px-0.5">
                  {item.title}
                </h3>
              </GlassCard>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
