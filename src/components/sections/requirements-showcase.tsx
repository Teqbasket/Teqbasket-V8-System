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
 * Matches the 9-node horizontal grid from the provided design.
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
        <div className="text-center space-y-6 mb-20 animate-fade-in-up">
           <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white uppercase leading-none">
              WHAT WE NEED TO GET STARTED
           </h2>
           <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] text-white/60">
              PROVIDE THESE <span className="text-apn-lime">TECHNICAL NODES</span> TO INITIALIZE PROJECT DEPLOYMENT.
           </p>
        </div>

        {/* 9-Node Horizontal Mesh */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-4">
          {REQUIREMENTS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.5 }}
              viewport={{ once: true }}
              className="relative"
            >
              <GlassCard className="group p-5 h-full flex flex-col items-center justify-between text-center gap-6 rounded-3xl bg-[#051124]/60 border-white/5 hover:border-apn-lime/30 hover:bg-apn-lime/5 transition-all duration-500 shadow-xl min-h-[160px]">
                
                {/* ID Node */}
                <span className="absolute top-4 left-4 text-[9px] font-black text-white/20 uppercase select-none">
                  {item.id}
                </span>

                {/* Circular Icon Node */}
                <div className="relative mt-2">
                  <div className="w-12 h-12 rounded-full border-2 border-apn-lime/40 flex items-center justify-center bg-apn-lime/5 shadow-[0_0_15px_rgba(166,212,32,0.1)] group-hover:scale-110 group-hover:border-apn-lime group-hover:shadow-[0_0_20px_rgba(166,212,32,0.3)] transition-all duration-500">
                    <item.icon className="w-5 h-5 text-apn-lime" />
                  </div>
                  
                  {/* Target Overlay for Node 02 */}
                  {item.hasTarget && (
                    <div className="absolute -top-2 -left-2 w-16 h-16 pointer-events-none scale-125">
                       {/* Corner Brackets */}
                       <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-apn-lime" />
                       <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-apn-lime" />
                       <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-apn-lime" />
                       <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-apn-lime" />
                       
                       {/* Center Crosshair */}
                       <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-apn-lime rounded-full shadow-[0_0_10px_#A6D420] animate-pulse" />
                       </div>
                    </div>
                  )}
                </div>

                {/* Label Node */}
                <h3 className="text-[9px] md:text-[10px] font-black italic uppercase tracking-wider text-apn-lime leading-tight">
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
