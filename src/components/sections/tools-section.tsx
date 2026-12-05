'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Zap, ShieldCheck, Loader2, Cpu, Box, Pause, Play } from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

/**
 * APN Tools Section - ARCHITECTURAL ORBIT v5.0 (SCALE OPTIMIZED)
 * 
 * Orchestrates a high-fidelity, large-scale orbit mesh for technical discovery.
 * RECALIBRATED: Increased radius and node size for a cinematic "Big" presence.
 * STABILIZED: Enforced real-time synchronization with clinical registry nodes.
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

  // 3. Orbital Mesh Geometry - RECALIBRATED FOR SCALE
  const radius = useMemo(() => {
     if (windowWidth < 400) return 110; // Compact for 320px
     if (windowWidth < 768) return 160;
     if (windowWidth < 1024) return 200;
     return 240; // High-Fidelity Large scale for Desktop
  }, [windowWidth]);

  const maxVisibleNodes = 12; // Increased visibility window

  // Technical Cycle Logic: Shift data window if registry > capacity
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

  // --- REDUCED MOTION VIEWPORT ---
  if (shouldReduceMotion) {
    return (
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <header className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-tight font-headline">Technical Stack</h2>
          </header>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
            {activeTech.map((item: any) => {
              const itemImg = normalizeStorageUrl(item.image);
              return (
                <div key={item.id} className="p-6 bg-secondary/10 rounded-[2rem] flex flex-col items-center gap-4 border border-border/50 shadow-lg">
                  <div className="relative w-12 h-12">
                    {itemImg ? (
                      <Image src={itemImg} alt={item.title} fill className="object-contain" unoptimized />
                    ) : <Box className="w-full h-full opacity-20" />}
                  </div>
                  <span className="text-[10px] font-black uppercase text-center tracking-widest">{item.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 relative overflow-hidden bg-background" id="tools-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Ribbon */}
        <div className="text-center space-y-4 mb-20 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
              <Zap className="w-4 h-4 fill-current" /> Technical Stack Mesh
           </div>
           <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
              The Tools We Command
           </h2>
           <p className="text-sm font-medium text-muted-foreground max-xl mx-auto uppercase tracking-widest opacity-60">
              Orchestrating production with planetary scale technologies.
           </p>
        </div>

        <div className={cn(
          "relative w-full mx-auto aspect-square flex items-center justify-center transition-all duration-700",
          windowWidth < 400 ? "max-w-[280px]" : windowWidth < 768 ? "max-w-[450px]" : "max-w-[650px]"
        )}>
           
           {/* Center Node: Fixed Identity (PROPORTIONALLY LARGER) */}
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

           {/* --- KINETIC ORBIT MESH --- */}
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
                    {/* Counter-rotation Node: Keeps Labels Upright */}
                    <motion.div 
                      className="flex flex-col items-center text-center gap-3"
                      animate={{ rotate: isPaused ? 0 : -360 }}
                      transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
                    >
                       <div className="w-14 h-14 md:w-16 md:h-16 p-3 bg-card rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-500 hover:scale-110 pointer-events-auto cursor-help">
                          {itemImg ? (
                            <div className="relative w-full h-full">
                               <Image 
                                 src={itemImg} 
                                 alt={item.title} 
                                 fill
                                 className="object-contain"
                                 unoptimized
                               />
                            </div>
                          ) : (
                            <div className="h-full w-full bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center">
                               <Box className="w-6 h-6 text-primary/40" />
                            </div>
                          )}
                       </div>
                       <Badge variant="secondary" className="bg-background/80 backdrop-blur-md px-3 py-1 rounded-full border border-border/40 text-[9px] font-black uppercase tracking-widest shadow-xl text-foreground">
                          {item.title}
                       </Badge>
                    </motion.div>
                 </div>
               );
             })}
           </motion.div>

           {/* Control Node: Pause/Resume */}
           <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 z-40">
              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-secondary/80 backdrop-blur-xl hover:bg-primary hover:text-white transition-all border border-border/50 shadow-2xl group pointer-events-auto"
                aria-label={isPaused ? "Resume Orbit" : "Pause Orbit"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                <span className="text-[10px] font-black uppercase tracking-widest">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
           </div>
        </div>

        {/* Security Terminus */}
        <div className="mt-32 flex flex-col items-center justify-center gap-6 opacity-30 select-none">
           <div className="flex items-center gap-8">
              <div className="h-px w-24 bg-border" />
              <ShieldCheck className="w-6 h-6 text-primary" />
              <div className="h-px w-24 bg-border" />
           </div>
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-center max-w-sm leading-relaxed">
              APN-TECH-REGISTRY-V8 • GLOBAL SCALE INFRASTRUCTURE • STABILIZED MESH
           </p>
        </div>
      </div>
    </section>
  );
}
