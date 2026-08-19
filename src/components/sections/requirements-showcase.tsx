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
 * Refined spacing for high-density 9-node horizontal grid with standardized max-w-7xl alignment.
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
    <section className="py-12 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-16 animate-fade-in-up">
           <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              WHAT WE NEED TO GET STARTED
           </h2>
           <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-muted-foreground opacity-80">
              PROVIDE THESE <span className="text-primary font-black underline underline-offset-8">TECHNICAL NODES</span> TO INITIALIZE PROJECT DEPLOYMENT.
           </p>
        </div>

        {/* 9-Node Horizontal Mesh with Staggered Animation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-4 md:gap-3">
          {REQUIREMENTS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5, ease: "easeOut" }}
              viewport={{ once: true, margin: "-50px" }}
              className="relative"
            >
              <GlassCard className="group p-6 h-full flex flex-col items-center justify-between text-center gap-8 rounded-[2.5rem] bg-card/40 border-border/40 hover:border-primary/30 transition-all duration-500 shadow-xl min-h-[180px]">
                
                {/* ID Node */}
                <span className="absolute top-4 left-6 text-[10px] font-black text-primary/30 uppercase select-none group-hover:text-primary transition-colors">
                  {item.id}
                </span>

                {/* Circular Icon Node */}
                <div className="relative mt-4">
                  <div className="w-14 h-14 rounded-full border-2 border-primary/20 flex items-center justify-center bg-primary/5 group-hover:scale-110 group-hover:border-primary transition-all duration-500 shadow-inner">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  
                  {item.hasTarget && (
                    <div className="absolute -top-2 -left-2 w-18 h-18 pointer-events-none scale-125">
                       <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary" />
                       <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary" />
                       <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary" />
                       <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary" />
                       <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                       </div>
                    </div>
                  )}
                </div>

                {/* Label Node */}
                <h3 className="text-[9px] font-black uppercase tracking-wider text-foreground leading-tight px-1">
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
