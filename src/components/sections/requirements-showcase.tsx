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
  Target,
  Zap,
  ShieldCheck,
  Info,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";

/**
 * APN Project Workflow Mesh - SERPENTINE ARCHITECTURE v5.0
 * 
 * Orchestrates a 13-node technical discovery and production cycle.
 * UPDATED: Injected high-fidelity discovery popovers with node-specific narratives.
 */

const WORKFLOW_STAGES = [
  { 
    id: '01', 
    title: 'Planning', 
    icon: Calendar,
    definition: 'Defining the project roadmap, scope, and technical objectives.',
    apnAction: 'Our team aligns with your business goals to establish a clinical production schedule.'
  },
  { 
    id: '02', 
    title: 'Approval', 
    icon: ClipboardList,
    definition: 'Formal confirmation of the strategic mission blueprint.',
    apnAction: 'We verify all architectural parameters and investment nodes before initialization.'
  },
  { 
    id: '03', 
    title: 'Team Readiness', 
    icon: Users,
    definition: 'Allocation of specialized personnel to the mission mesh.',
    apnAction: 'We assign lead technical orchestrators based on your specific solution complexity.'
  },
  { 
    id: '04', 
    title: 'Activation', 
    icon: Rocket,
    definition: 'Initializing the production environment and technical bridge.',
    apnAction: 'We stabilize the core repository and configure the initial development environment.'
  },
  { 
    id: '05', 
    title: 'Development', 
    icon: Code,
    definition: 'High-fidelity architectural construction and coding cycle.',
    apnAction: 'Our engineers execute precise logic implementation and system integration.'
  },
  { 
    id: '06', 
    title: 'Testing', 
    icon: FlaskConical,
    definition: 'Forensic verification of technical integrity and performance.',
    apnAction: 'We perform edge-case validation and security audits across the entire mesh.'
  },
  { 
    id: '07', 
    title: 'Review', 
    icon: Search,
    definition: 'Periodic discovery cycles and client validation.',
    apnAction: 'We project the build in a secure staging environment for your detailed inspection.'
  },
  { 
    id: '08', 
    title: 'Completion', 
    icon: Layers,
    definition: 'Finalization and stabilization of all project deliverables.',
    apnAction: 'We verify the technical mesh is fully optimized for public propagation.'
  },
  { 
    id: '09', 
    title: 'Documents', 
    icon: FileText,
    definition: 'Generation of binary artifacts and technical manuals.',
    apnAction: 'We compile and synchronize all strategic reports and handover documents.'
  },
  { 
    id: '10', 
    title: 'Portfolio', 
    icon: Briefcase,
    definition: 'Preparation for the corporate reputation showcase.',
    apnAction: 'We architect a high-fidelity case study highlight for your successful mission.'
  },
  { 
    id: '11', 
    title: 'Feedback', 
    icon: MessageSquare,
    definition: 'Post-production analysis and reputation node capture.',
    apnAction: 'We record your operational insights to calibrate our future delivery mesh.'
  },
  { 
    id: '12', 
    title: 'DevOps', 
    icon: InfinityIcon,
    definition: 'Live propagation and infrastructure monitoring initialization.',
    apnAction: 'We handle the domain handshake and monitor real-time connectivity telemetry.'
  },
  { 
    id: '13', 
    title: 'Maintenance', 
    icon: Settings,
    definition: 'Long-term operational stability and support cycles.',
    apnAction: 'Our team provides persistent monitoring and technical refinements post-launch.'
  },
];

export function RequirementsShowcase() {
  // Logic: Map stages to grid positions for desktop serpentine flow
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

        <TooltipProvider delayDuration={200}>
          {/* 13-Node Mesh Grid */}
          <div className="relative">
            {/* 1. DESKTOP/TABLET MESH */}
            <div className="hidden md:grid grid-cols-7 gap-y-12 gap-x-4 relative z-10">
              {gridMap.map((cell) => {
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
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="relative group w-full max-w-[130px] outline-none cursor-help">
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
                      </TooltipTrigger>
                      
                      <TooltipPortal>
                        <TooltipContent 
                          side="top" 
                          sideOffset={15} 
                          className="z-[250] w-72 p-6 bg-popover/95 text-popover-foreground rounded-[2rem] border border-primary/20 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 backdrop-blur-xl"
                        >
                           <div className="space-y-5">
                              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                 <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center">
                                       <Icon className="w-4 h-4 text-primary" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Stage 0{cell.item.id}: {cell.item.title}</span>
                                 </div>
                              </div>
                              <div className="space-y-4">
                                 <div className="space-y-2">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">Node Definition</p>
                                    <p className="text-[11px] font-medium leading-relaxed">
                                       {cell.item.definition}
                                    </p>
                                 </div>
                                 <div className="space-y-2 bg-primary/5 p-4 rounded-2xl border border-primary/10">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-primary">APN Orchestration</p>
                                    <p className="text-[10px] font-bold leading-relaxed italic opacity-90">
                                       {cell.item.apnAction}
                                    </p>
                                 </div>
                              </div>
                              <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-3.5 h-3.5 text-primary opacity-40" />
                                    <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Verified Lifecycle</span>
                                 </div>
                              </div>
                           </div>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </motion.div>
                );
              })}
            </div>

            {/* Desktop Path Animation Overlay */}
            <div className="absolute inset-0 pointer-events-none z-0 hidden lg:block opacity-30">
               <svg className="w-full h-full" viewBox="0 0 1000 360" preserveAspectRatio="none">
                  <defs>
                     <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="transparent" />
                        <stop offset="50%" stopColor="currentColor" className="text-primary dark:text-apn-cyan" />
                        <stop offset="100%" stopColor="transparent" />
                     </linearGradient>
                  </defs>
                  
                  <path 
                    id="serpentinePath"
                    d="M 71,90 H 928 V 270 H 214 L 71,90" 
                    fill="none" 
                    stroke="url(#pathGrad)" 
                    strokeWidth="2" 
                    strokeDasharray="12 12"
                    className="text-primary/20 dark:text-apn-cyan/20"
                  />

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

            {/* 2. MOBILE MESH */}
            <div className="md:hidden relative flex flex-col gap-3">
               {/* Animated Connector Line for Mobile */}
               <div className="absolute left-[34px] top-6 bottom-6 w-[2px] z-0">
                 <svg className="h-full overflow-visible" style={{ width: '40px' }} viewBox="0 0 40 1000" preserveAspectRatio="none">
                    <path 
                      d="M 2,0 V 1000" 
                      fill="none" 
                      stroke="currentColor" 
                      className="text-primary/20 dark:text-apn-cyan/20" 
                      strokeWidth="2"
                    />
                    <motion.path
                      d="M -4,-6 L 2,0 L -4,6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="text-primary dark:text-apn-cyan"
                      animate={{ offsetDistance: ["0%", "100%"] }}
                      transition={{ 
                        duration: 10, 
                        repeat: Infinity, 
                        ease: "linear" 
                      }}
                      style={{ 
                        offsetPath: "path('M 2,0 V 1000')",
                      }}
                    />
                 </svg>
               </div>

               {WORKFLOW_STAGES.map((item, idx) => {
                 const Icon = item.icon;
                 return (
                   <motion.div
                     key={item.id}
                     initial={{ opacity: 0, x: -10 }}
                     whileInView={{ opacity: 1, x: 0 }}
                     transition={{ delay: idx * 0.05 }}
                     viewport={{ once: true }}
                     className="relative z-10"
                   >
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <div className="relative z-10 flex items-center bg-card dark:bg-[#051426] border border-border dark:border-white/10 rounded-[1.2rem] h-16 px-4 gap-4 shadow-sm group hover:border-primary/40 transition-all cursor-help outline-none">
                              {/* Number Node */}
                              <div className="w-10 h-10 rounded-full bg-primary/5 dark:bg-apn-cyan/10 flex items-center justify-center shrink-0 border border-primary/10 dark:border-apn-cyan/20">
                                 <span className="text-xs font-black text-primary dark:text-apn-cyan">{item.id}</span>
                              </div>

                              <div className="h-8 w-px bg-border/40" />

                              {/* Icon Node */}
                              <div className="w-9 h-9 rounded-full bg-secondary/20 dark:bg-white/5 flex items-center justify-center shrink-0 border border-border/50 dark:border-white/10">
                                 <Icon className="w-4 h-4 text-primary dark:text-white/60 group-hover:text-primary transition-colors" />
                              </div>

                              <div className="h-8 w-px bg-border/40" />

                              {/* Title Node */}
                              <p className="text-[11px] font-black uppercase text-foreground dark:text-white tracking-widest truncate flex-1">
                                {item.title}
                              </p>

                              {/* Mobile Info Cue */}
                              <Info className="w-4 h-4 text-primary opacity-40" />
                           </div>
                        </TooltipTrigger>
                        
                        <TooltipPortal>
                           <TooltipContent 
                             side="top" 
                             sideOffset={10} 
                             className="z-[250] w-72 p-6 bg-popover/95 text-popover-foreground rounded-[2rem] border border-primary/20 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 backdrop-blur-xl"
                           >
                              <div className="space-y-5">
                                 <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                    <div className="flex items-center gap-3">
                                       <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center">
                                          <Icon className="w-4 h-4 text-primary" />
                                       </div>
                                       <span className="text-[10px] font-black uppercase tracking-widest text-primary">Stage {item.id}: {item.title}</span>
                                    </div>
                                    <X className="w-4 h-4 text-muted-foreground opacity-40" />
                                 </div>
                                 <div className="space-y-4">
                                    <div className="space-y-2">
                                       <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">Node Definition</p>
                                       <p className="text-[11px] font-medium leading-relaxed">
                                          {item.definition}
                                       </p>
                                    </div>
                                    <div className="space-y-2 bg-primary/5 p-4 rounded-2xl border border-primary/10">
                                       <p className="text-[9px] font-black uppercase tracking-widest text-primary">APN Orchestration</p>
                                       <p className="text-[10px] font-bold leading-relaxed italic opacity-90">
                                          {item.apnAction}
                                       </p>
                                    </div>
                                 </div>
                                 <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                       <ShieldCheck className="w-3.5 h-3.5 text-primary opacity-40" />
                                       <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Verified Lifecycle</span>
                                    </div>
                                 </div>
                              </div>
                           </TooltipContent>
                        </TooltipPortal>
                     </Tooltip>
                   </motion.div>
                 );
               })}
            </div>
          </div>
        </TooltipProvider>
      </div>

      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          .motion-safe\:block { display: none !important; }
        }
      `}</style>
    </section>
  );
}
