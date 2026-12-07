'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  ShieldCheck, 
  Loader2, 
  Cpu, 
  Box, 
  Pause, 
  Play,
  CheckCircle2,
  Layers,
  ArrowRight,
  ExternalLink,
  Shield,
  Target,
  Info,
  X
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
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
 * APN Tools Section - ARCHITECTURAL ORBIT v6.5
 * 
 * Orchestrates a high-fidelity discovery mesh with portal-based interactive tool popups.
 */

interface ToolsSectionProps {
  configOverride?: any;
  techOverride?: any[];
}

export function ToolsSection({ configOverride, techOverride }: ToolsSectionProps) {
  const { theme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  
  const [isPaused, setIsPaused] = useState(false);
  const [cycleIndex, setCycleIndex] = useState(0);
  const [windowWidth, setWindowWidth] = useState(1200);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Registry Handshake: Tech Stack (Real-time Mesh)
  const { data: technologies, loading: loadingTech } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Section Configuration (Real-time Mesh)
  const { data: toolsConfig } = useDocMesh<any>('managed_content', 'tools-configuration');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  // RESOLUTION MESH: Prioritize overrides for live architect previews
  const activeConfig = configOverride || toolsConfig;
  const activeTech = techOverride || technologies;

  const orbitSpeed = activeConfig?.orbitSpeed || 50; 
  const customCenterLogo = normalizeStorageUrl(activeConfig?.centerLogoUrl);
  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));
  const centerLogo = customCenterLogo || brandLogoUrl;

  // 3. Orbital Mesh Geometry
  const radius = useMemo(() => {
     if (windowWidth < 400) return 100;
     if (windowWidth < 768) return 140;
     if (windowWidth < 1024) return 180;
     return 220; 
  }, [windowWidth]);

  const maxVisibleNodes = 12;

  // Technical Cycle Logic
  useEffect(() => {
    if (activeTech.length <= maxVisibleNodes || isPaused || shouldReduceMotion) return;
    const interval = setInterval(() => {
      setCycleIndex(prev => (prev + 1) % activeTech.length);
    }, 5000); 
    return () => clearInterval(interval);
  }, [activeTech.length, isPaused, shouldReduceMotion]);

  const displayItems = useMemo(() => {
    if (activeTech.length === 0) return [];
    if (activeTech.length <= maxVisibleNodes) return activeTech;
    const items = [];
    for (let i = 0; i < maxVisibleNodes; i++) {
      items.push(activeTech[(cycleIndex + i) % activeTech.length]);
    }
    return items;
  }, [activeTech, cycleIndex]);

  if (loadingTech && activeTech.length === 0) {
    return (
      <div className="py-32 flex flex-col items-center gap-4 opacity-40">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Tools Registry...</span>
      </div>
    );
  }

  if (activeTech.length === 0) return null;

  return (
    <section className="py-24 relative overflow-hidden bg-background" id="tools-mesh">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* LEFT COLUMN: KINETIC ORBIT MESH */}
        <div className="lg:col-span-7 relative w-full aspect-square flex items-center justify-center order-2 lg:order-1 transition-all duration-700">
           
           {/* Center Node: Fixed Identity */}
           <div className="relative z-30 w-32 md:w-48 h-16 md:h-20 flex items-center justify-center bg-background p-2 select-none pointer-events-none rounded-3xl border-2 border-primary/10 shadow-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-primary/[0.02] group-hover:bg-primary/5 transition-colors" />
              {centerLogo ? (
                <div className="relative w-full h-full p-2">
                   <Image src={centerLogo} alt="APN" fill className="object-contain" unoptimized />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                   <Cpu className="w-8 h-8 text-primary" />
                   <span className="text-xl font-black uppercase tracking-tighter text-primary">CORE</span>
                </div>
              )}
           </div>

           {/* Orbit Path Visualizer */}
           <div className="absolute border-2 border-dashed border-primary/10 rounded-full" style={{ width: radius * 2, height: radius * 2 }} />

           {/* Orbiting Tech Nodes */}
           <TooltipProvider delayDuration={200}>
             <motion.div 
               className="absolute inset-0 flex items-center justify-center"
               animate={{ rotate: isPaused ? 0 : 360 }}
               transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
             >
               {displayItems.map((item: any, idx: number) => {
                 const angle = (idx / displayItems.length) * Math.PI * 2;
                 const x = Math.cos(angle) * radius;
                 const y = Math.sin(angle) * radius;
                 const itemImg = normalizeStorageUrl(item.image);
                 
                 return (
                   <div 
                     key={`${item.id}-${idx}`}
                     className="absolute pointer-events-none select-none"
                     style={{ 
                       left: `calc(50% + ${x}px)`, 
                       top: `calc(50% + ${y}px)`,
                       transform: 'translate(-50%, -50%)'
                     }}
                   >
                      <motion.div 
                        className="flex flex-col items-center text-center gap-3"
                        animate={{ rotate: isPaused ? 0 : -360 }}
                        transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
                      >
                         <Tooltip>
                           <TooltipTrigger asChild>
                             <div 
                               className="w-14 h-14 md:w-16 md:h-16 p-3 bg-card rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-500 hover:scale-110 pointer-events-auto cursor-help focus:ring-2 focus:ring-primary outline-none"
                               onClick={(e) => {
                                 // Toggle pause on tap to allow reading the tooltip
                                 if (windowWidth < 1024) setIsPaused(!isPaused);
                               }}
                             >
                                {itemImg ? (
                                  <div className="relative w-full h-full">
                                     <Image src={itemImg} alt={item.title} fill className="object-contain" unoptimized />
                                  </div>
                                ) : (
                                  <div className="h-full w-full bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center">
                                     <Box className="w-6 h-6 text-primary/40" />
                                  </div>
                                )}
                             </div>
                           </TooltipTrigger>
                           
                           <TooltipPortal>
                              <TooltipContent 
                                side="top" 
                                sideOffset={10} 
                                className="z-[250] w-72 p-6 glass-card bg-popover text-popover-foreground rounded-[2rem] border-primary/20 shadow-[0_30px_70px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300"
                              >
                                 <div className="space-y-5">
                                    <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                       <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-center p-1.5">
                                             {itemImg ? <img src={itemImg} className="w-full h-full object-contain" /> : <Box className="w-4 h-4 text-primary" />}
                                          </div>
                                          <p className="text-xs font-black uppercase tracking-tight">{item.title}</p>
                                       </div>
                                       {item.websiteUrl && (
                                         <a href={item.websiteUrl} target="_blank" className="p-1.5 rounded-lg hover:bg-secondary/80 transition-all">
                                            <ExternalLink className="w-3.5 h-3.5 text-primary opacity-40" />
                                         </a>
                                       )}
                                    </div>

                                    <div className="space-y-4">
                                       <div className="space-y-2">
                                          <div className="flex items-center gap-2">
                                             <Info className="w-3 h-3 text-primary opacity-40" />
                                             <span className="text-[8px] font-black uppercase tracking-widest text-primary/60">Node Capabilities</span>
                                          </div>
                                          <p className="text-[11px] font-medium leading-relaxed opacity-80">
                                             {item.description || "A professional-grade technical resource utilized within the APN global mesh."}
                                          </p>
                                       </div>

                                       <div className="space-y-2 bg-primary/5 p-4 rounded-2xl border border-primary/10">
                                          <div className="flex items-center gap-2">
                                             <Zap className="w-3 h-3 text-primary" />
                                             <span className="text-[8px] font-black uppercase tracking-widest text-primary">APN Orchestration</span>
                                          </div>
                                          <p className="text-[10px] font-bold leading-relaxed italic opacity-90">
                                             {item.metadata?.apnUsage || "This tool is forensicially integrated into our production lifecycle to ensure zero-latency delivery."}
                                          </p>
                                       </div>
                                    </div>

                                    <div className="pt-2 flex items-center justify-between">
                                       <Badge variant="outline" className="text-[7px] h-4 px-1.5 border-primary/10 bg-primary/5 text-primary font-black uppercase">{item.displayId}</Badge>
                                       <div className="flex items-center gap-1 opacity-20">
                                          <ShieldCheck className="w-2.5 h-2.5" />
                                          <span className="text-[6px] font-black uppercase tracking-widest">Mesh Verified</span>
                                       </div>
                                    </div>
                                 </div>
                              </TooltipContent>
                           </TooltipPortal>
                         </Tooltip>
                      </motion.div>
                   </div>
                 );
               })}
             </motion.div>
           </TooltipProvider>

           {/* Control Node: Pause/Resume */}
           <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 z-40 lg:hidden">
              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-secondary/80 backdrop-blur-xl hover:bg-primary hover:text-white transition-all border border-border/50 shadow-2xl group pointer-events-auto"
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                <span className="text-[10px] font-black uppercase tracking-widest">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
           </div>
        </div>

        {/* RIGHT COLUMN: STRATEGIC NARRATIVE */}
        <div className="lg:col-span-5 space-y-8 order-1 lg:order-2 text-center lg:text-left animate-fade-in-up">
           <div className="space-y-4">
              <div className="w-12 h-1.5 bg-gradient-to-r from-apn-navy to-apn-lime rounded-full mx-auto lg:mx-0" />
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase font-headline leading-[0.95] text-foreground">
                 {activeConfig?.heading || 'THE TOOLS WE COMMAND'}
              </h2>
              <p className="text-lg md:text-xl font-bold text-apn-cyan/80 uppercase tracking-tight">
                 {activeConfig?.subtitle || 'The technology behind dependable digital solutions'}
              </p>
           </div>

           <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium max-xl mx-auto lg:mx-0">
              {activeConfig?.description || 'We choose reliable tools for every stage of delivery. From frontend and backend development to cloud hosting, databases, security, and deployment, our technology stack helps us build responsive, scalable, and maintainable websites and business systems.'}
           </p>

           {activeConfig?.features?.length > 0 && (
              <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-4">
                 {activeConfig.features.map((feature: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-2.5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                       <CheckCircle2 className="w-4 h-4 text-primary opacity-40 group-hover:text-primary group-hover:opacity-100 transition-all" />
                       <span className="text-[10px] font-black uppercase tracking-[0.1em] text-foreground/80">{feature}</span>
                    </div>
                 ))}
              </div>
           )}

           <div className="pt-6 hidden lg:flex items-center gap-6">
              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="flex items-center gap-3 px-6 h-11 rounded-full bg-secondary/30 hover:bg-primary hover:text-white transition-all border border-border/50 group"
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                <span className="text-[9px] font-black uppercase tracking-widest">{isPaused ? 'Resume Orbit' : 'Pause Orbit'}</span>
              </button>
              <div className="h-px w-24 bg-border/40" />
           </div>
        </div>
      </div>
    </section>
  );
}
