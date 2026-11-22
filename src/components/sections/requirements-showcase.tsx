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
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

/**
 * APN Project Workflow Mesh - SERPENTINE ARCHITECTURE v4.0
 * 
 * Orchestrates a 13-node technical discovery and production cycle.
 * Features a kinetic path marker and high-density grid layout.
 * Rows: 01-07 (LTR) -> 08-13 (RTL).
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
  // Row 1: 01-07 (Cols 1-7)
  // Row 2: 13-08 (Cols 2-7) - Note: 08 is under 07, 13 is under 02
  
  const gridMap = [
    { col: 1, row: 1, item: WORKFLOW_STAGES[0] },  // 01
    { col: 2, row: 1, item: WORKFLOW_STAGES[1] },  // 02
    { col: 3, row: 1, item: WORKFLOW_STAGES[2] },  // 03
    { col: 4, row: 1, item: WORKFLOW_STAGES[3] },  // 04
    { col: 5, row: 1, item: WORKFLOW_STAGES[4] },  // 05
    { col: 6, row: 1, item: WORKFLOW_STAGES[5] },  // 06
    { col: 7, row: 1, item: WORKFLOW_STAGES[6] },  // 07
    { col: 7, row: 2, item: WORKFLOW_STAGES[7] },  // 08
    { col: 6, row: 2, item: WORKFLOW_STAGES[8] },  // 09
    { col: 5, row: 2, item: WORKFLOW_STAGES[9] },  // 10
    { col: 4, row: 2, item: WORKFLOW_STAGES[10] }, // 11
    { col: 3, row: 2, item: WORKFLOW_STAGES[11] }, // 12
    { col: 2, row: 2, item: WORKFLOW_STAGES[12] }, // 13
  ];

  return (
    <section className="py-12 relative overflow-hidden" id="onboarding-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-4 mb-16 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary dark:text-apn-cyan uppercase tracking-[0.4em]">
              <Target className="w-4 h-4" /> Operational Discovery Path
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground dark:text-white uppercase leading-none font-headline">
              WHAT WE NEED TO GET STARTED
           </h2>
        </div>

        {/* 13-Node Serpentine Mesh */}
        <div className="relative">
          {/* Desktop/Tablet Path Mesh */}
          <div className="hidden md:grid grid-cols-7 gap-y-12 gap-x-4 relative z-10">
             {gridMap.map((cell, idx) => {
               const Icon = cell.item.icon;
               
               return (
                 <motion.div
                   key={cell.item.id}
                   initial={{ opacity: 0, scale: 0.9 }}
                   whileInView={{ opacity: 1, scale: 1 }}
                   viewport={{ once: true }}
                   className="relative flex flex-col items-center"
                   style={{ 
                     gridColumnStart: cell.col,
                     gridRowStart: cell.row
                   }}
                 >
                    {/* Node Visual Hub */}
                    <div className="relative group w-full max-w-[130px]">
                       <div className="p-5 rounded-[2rem] bg-card dark:bg-[#051426] border-2 border-border dark:border-white/10 flex flex-col items-center gap-3 shadow-xl transition-all duration-500 hover:border-primary/40 dark:hover:border-apn-cyan/40 hover:-translate-y-1 aspect-square justify-center">
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary dark:bg-apn-cyan text-white text-[9px] font-black px-3 py-0.5 rounded-full shadow-lg z-20">
                             {cell.item.id}
                          </span>
                          
                          <div className="w-9 h-9 rounded-xl bg-secondary/50 dark:bg-white/5 flex items-center justify-center border border-border dark:border-white/10 group-hover:bg-primary transition-all duration-500">
                             <Icon className="w-4 h-4 text-primary dark:text-white group-hover:text-white" />
                          </div>
                          
                          <p className="text-[10px] font-black uppercase text-center text-foreground dark:text-white/90 tracking-widest leading-tight">
                            {cell.item.title}
                          </p>
                       </div>
                    </div>
                 </motion.div>
               );
             })}
          </div>

          {/* Path Animation Overlay */}
          <div className="absolute inset-0 pointer-events-none z-0 hidden lg:block opacity-30">
             <svg className="w-full h-full" viewBox="0 0 1000 360" preserveAspectRatio="none">
                <defs>
                   <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="transparent" />
                      <stop offset="50%" stopColor="currentColor" className="text-primary dark:text-apn-cyan" />
                      <stop offset="100%" stopColor="transparent" />
                   </linearGradient>
                </defs>
                
                {/* Serpentine Path Blueprint: Optimized for 7 columns */}
                <path 
                  id="serpentinePath"
                  d="M 71,90 H 928 V 270 H 214 L 71,90" 
                  fill="none" 
                  stroke="url(#pathGrad)" 
                  strokeWidth="2" 
                  strokeDasharray="12 12"
                  className="text-primary/20 dark:text-apn-cyan/20"
                />

                {/* Moving Arrow Marker */}
                <motion.path
                  d="M -8,-4 L 0,0 L -8,4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-primary dark:text-apn-cyan motion-safe:block hidden"
                  animate={{ offsetDistance: ["0%", "100%"] }}
                  transition={{ 
                    duration: 18, 
                    repeat: Infinity, 
                    ease: "linear" 
                  }}
                  style={{ 
                    offsetPath: "path('M 71,90 H 928 V 270 H 214 L 71,90')",
                    opacity: 0.9
                  }}
                />
             </svg>
          </div>

          {/* Mobile Fallback Mesh (Stacked) */}
          <div className="grid md:hidden grid-cols-2 gap-4">
             {WORKFLOW_STAGES.map((item) => (
               <div key={item.id} className="p-4 rounded-[1.5rem] bg-card dark:bg-[#051426] border border-border dark:border-white/10 flex flex-col items-center text-center gap-3">
                  <Badge variant="outline" className="text-primary dark:text-apn-cyan border-primary/20 dark:border-apn-cyan/40 bg-primary/5 dark:bg-apn-cyan/5 text-[8px] font-black">{item.id}</Badge>
                  <div className="w-8 h-8 rounded-lg bg-secondary/50 dark:bg-white/5 flex items-center justify-center">
                    {React.createElement(item.icon, { className: "w-4 h-4 text-primary dark:text-white" })}
                  </div>
                  <p className="text-[9px] font-black uppercase text-foreground dark:text-white/80">{item.title}</p>
               </div>
             ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          .motion-safe\:block { display: none !important; }
        }
      `}</style>
    </section>
  );
}
