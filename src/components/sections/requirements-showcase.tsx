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
 * APN Readiness Mesh - High Fidelity Reconstruction
 * Refined spacing for high-density 9-node horizontal grid.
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
    <section className="py-24 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-[1440px] mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-6 mb-24 animate-fade-in-up">
           <h2 className="text-4xl sm:text-5xl md:text-6xl font-black italic tracking-tighter text-foreground uppercase leading-none font-headline">
              WHAT WE NEED TO GET STARTED
           </h2>
           <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-muted-foreground opacity-80">
              PROVIDE THESE <span className="text-primary font-black underline underline-offset-8">TECHNICAL NODES</span> TO INITIALIZE PROJECT DEPLOYMENT.
           </p>
        </div>

        {/* 9-Node Horizontal Mesh */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-6 md:gap-4">
          {REQUIREMENTS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05, duration: 0.5 }}
              viewport={{ once: true }}
              className="relative"
            >
              <GlassCard className="group p-8 h-full flex flex-col items-center justify-between text-center gap-10 rounded-[3rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl min-h-[200px]">
                
                {/* ID Node */}
                <span className="absolute top-6 left-8 text-[11px] font-black text-primary/30 uppercase select-none group-hover:text-primary transition-colors">
                  {item.id}
                </span>

                {/* Circular Icon Node */}
                <div className="relative mt-6">
                  <div className="w-16 h-16 rounded-full border-2 border-primary/20 flex items-center justify-center bg-primary/5 group-hover:scale-110 group-hover:border-primary transition-all duration-500 shadow-inner">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  
                  {item.hasTarget && (
                    <div className="absolute -top-3 -left-3 w-22 h-22 pointer-events-none scale-125">
                       <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-primary" />
                       <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-primary" />
                       <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-primary" />
                       <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-primary" />
                       <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                       </div>
                    </div>
                  )}
                </div>

                {/* Label Node */}
                <h3 className="text-[10px] font-black italic uppercase tracking-wider text-foreground leading-tight px-1">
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
