'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  ClipboardList, 
  Users, 
  Rocket, 
  Code, 
  FlaskConical, 
  Search, 
  Layers, 
  FileText, 
  Briefcase, 
  MessageSquare, 
  Infinity as InfinityIcon, 
  Settings,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  Target,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

/**
 * APN Project Workflow Mesh - SERPENTINE ARCHITECTURE v3.0
 * 
 * Orchestrates a 13-node technical discovery and production cycle.
 * Features a kinetic path marker and high-density grid layout.
 * Exactly 13 stages in a continuous serpentine loop (01-07 -> 08-13).
 */

const WORKFLOW_STAGES = [
  { id: '01', title: 'Planning', icon: Calendar },
  { id: '02', title: 'Approval', icon: ClipboardList },
  { id: '03', title: 'Team Readiness', icon: Users },
  { id: '04', title: 'Activation', icon: Rocket },
  { id: '05', title: 'Development', icon: Code },
  { id: '06', title: 'Testing', icon: FlaskConical },
  { id: '07', title: 'Review', icon: Search },
  { id: '08', title: 'Completion', icon: Layers },
  { id: '09', title: 'Documents', icon: FileText },
  { id: '10', title: 'Portfolio', icon: Briefcase },
  { id: '11', title: 'Feedback', icon: MessageSquare },
  { id: '12', title: 'DevOps', icon: InfinityIcon },
  { id: '13', title: 'Maintenance', icon: Settings },
];

export function RequirementsShowcase() {
  // Logic: Map stages to grid positions to satisfy serpentine requirement
  // Row 1 (Top): 01 -> 07 (Cols 1-7)
  // Row 2 (Bottom): 13 <- 08 (Cols 2-7)
  
  const gridMap = [
    { pos: 1, item: WORKFLOW_STAGES[0] }, // 01
    { pos: 2, item: WORKFLOW_STAGES[1] }, // 02
    { pos: 3, item: WORKFLOW_STAGES[2] }, // 03
    { pos: 4, item: WORKFLOW_STAGES[3] }, // 04
    { pos: 5, item: WORKFLOW_STAGES[4] }, // 05
    { pos: 6, item: WORKFLOW_STAGES[5] }, // 06
    { pos: 7, item: WORKFLOW_STAGES[6] }, // 07
    { pos: 14, item: WORKFLOW_STAGES[7] }, // 08 (Col 7, Row 2)
    { pos: 13, item: WORKFLOW_STAGES[8] }, // 09 (Col 6, Row 2)
    { pos: 12, item: WORKFLOW_STAGES[9] }, // 10 (Col 5, Row 2)
    { pos: 11, item: WORKFLOW_STAGES[10] }, // 11 (Col 4, Row 2)
    { pos: 10, item: WORKFLOW_STAGES[11] }, // 12 (Col 3, Row 2)
    { pos: 9, item: WORKFLOW_STAGES[12] }, // 13 (Col 2, Row 2)
  ];

  return (
    <section className="py-12 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-20 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
              <Target className="w-4 h-4" /> Operational Discovery Path
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              WHAT WE NEED TO GET STARTED
           </h2>
        </div>

        {/* 13-Node Serpentine Mesh */}
        <div className="relative">
          {/* Desktop/Tablet Path Mesh */}
          <div className="hidden md:grid grid-cols-7 gap-y-16 gap-x-4 relative z-10">
             {gridMap.map((cell, idx) => {
               const Icon = cell.item.icon;
               const isRow1 = cell.pos <= 7;
               const col = isRow1 ? cell.pos : cell.pos - 7;
               const row = isRow1 ? 1 : 2;
               
               return (
                 <motion.div
                   key={cell.item.id}
                   initial={{ opacity: 0, scale: 0.9 }}
                   whileInView={{ opacity: 1, scale: 1 }}
                   viewport={{ once: true }}
                   className="relative flex flex-col items-center"
                   style={{ 
                     gridColumnStart: col,
                     gridRowStart: row
                   }}
                 >
                    {/* Node Visual Hub */}
                    <div className="relative group w-full max-w-[140px]">
                       <div className="p-6 rounded-[2rem] bg-[#051426] border-2 border-white/10 flex flex-col items-center gap-4 shadow-2xl transition-all duration-500 hover:border-apn-cyan/40 hover:-translate-y-1 aspect-square justify-center">
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-apn-cyan text-white text-[10px] font-black px-4 py-1 rounded-full shadow-xl z-20">
                             {cell.item.id}
                          </span>
                          
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary transition-all duration-500">
                             <Icon className="w-5 h-5 text-white" />
                          </div>
                          
                          <p className="text-[10px] font-black uppercase text-center text-white/90 tracking-widest leading-tight">
                            {cell.item.title}
                          </p>
                       </div>

                       {/* Inter-Node Connectors (Arrows) */}
                       <div className="absolute top-1/2 -translate-y-1/2 -right-6 hidden lg:flex items-center text-apn-cyan/40 pointer-events-none">
                          {idx === 6 ? (
                            <div className="absolute top-12 left-[-10px] flex flex-col items-center">
                               <ArrowDown className="w-5 h-5 animate-pulse" />
                            </div>
                          ) : idx < 6 ? (
                            <ArrowRight className="w-5 h-5" />
                          ) : idx > 6 && idx < 12 ? (
                            <div className="absolute top-0 right-[152px]">
                               <ArrowLeft className="w-5 h-5" />
                            </div>
                          ) : null}
                       </div>
                    </div>
                 </motion.div>
               );
             })}
          </div>

          {/* Path Animation Overlay (Subtle kinetic marker) */}
          <div className="absolute inset-0 pointer-events-none z-0 hidden lg:block opacity-20">
             <svg className="w-full h-full" viewBox="0 0 1000 400" preserveAspectRatio="none">
                <defs>
                   <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="transparent" />
                      <stop offset="50%" stopColor="#0dafbe" />
                      <stop offset="100%" stopColor="transparent" />
                   </linearGradient>
                </defs>
                
                {/* Serpentine Path Blueprint */}
                <path 
                  id="serpentinePath"
                  d="M 70,110 H 930 V 290 H 210" 
                  fill="none" 
                  stroke="url(#pathGrad)" 
                  strokeWidth="2" 
                  strokeDasharray="10 10"
                />

                {/* Moving Arrow Marker */}
                <motion.path
                  d="M -10,-5 L 0,0 L -10,5"
                  fill="none"
                  stroke="#0dafbe"
                  strokeWidth="3"
                  animate={{ offsetDistance: ["0%", "100%"] }}
                  transition={{ 
                    duration: 20, 
                    repeat: Infinity, 
                    ease: "linear" 
                  }}
                  style={{ 
                    offsetPath: "path('M 70,110 H 930 V 290 H 210')",
                    opacity: 0.8
                  }}
                />
             </svg>
          </div>

          {/* Mobile Fallback Mesh (Stacked) */}
          <div className="grid md:hidden grid-cols-2 gap-4">
             {WORKFLOW_STAGES.map((item) => (
               <div key={item.id} className="p-5 rounded-[1.5rem] bg-[#051426] border border-white/10 flex flex-col items-center text-center gap-4">
                  <Badge variant="outline" className="text-apn-cyan border-apn-cyan/40 bg-apn-cyan/5 text-[8px] font-black">{item.id}</Badge>
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    {React.createElement(item.icon, { className: "w-4 h-4 text-white" })}
                  </div>
                  <p className="text-[9px] font-black uppercase text-white/80">{item.title}</p>
               </div>
             ))}
          </div>
        </div>

        <div className="mt-20 text-center opacity-30 select-none">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[9px] font-black uppercase tracking-[0.6em] text-foreground">APN-WORKFLOW-REGISTRY • MISSION CONTROL V8.5</p>
        </div>
      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
