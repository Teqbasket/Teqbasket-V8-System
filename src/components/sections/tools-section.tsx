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

/**
 * APN Tools Section - ARCHITECTURAL ORBIT v4.2
 * 
 * Orchestrates a centered compact orbit mesh for the technical stack.
 * UPDATED: Added prop support for real-time architect previews.
 * HARDENED: Minimized padding and shadow nodes for clinical aesthetic.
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

  // 1. Registry Handshake: Tech Stack
  const { data: technologies, loading: loadingTech } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Section Configuration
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
     if (windowWidth < 400) return 85; // Ultra-compact for 320px
     if (windowWidth < 768) return 100;
     return 110; // Default
  }, [windowWidth]);

  const maxVisibleNodes = 10; 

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
      <div className="py-24 flex flex-col items-center gap-4 opacity-40">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Tools Registry...</span>
      </div>
    );
  }

  if (activeTech.length === 0) return null;

  // --- REDUCED MOTION VIEWPORT ---
  if (shouldReduceMotion) {
    return (
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <header className="text-center mb-12">
            <h2 className="text-2xl font-black uppercase tracking-tight">Technical Stack</h2>
          </header>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 gap-4">
            {activeTech.map((item: any) => {
              const itemImg = normalizeStorageUrl(item.image);
              return (
                <div key={item.id} className="p-4 bg-secondary/10 rounded-2xl flex flex-col items-center gap-2 border border-border/50">
                  {itemImg ? (
                    <Image src={itemImg} alt={item.title} width={32} height={32} className="object-contain" unoptimized />
                  ) : <Box className="w-6 h-6 opacity-20" />}
                  <span className="text-[8px] font-black uppercase text-center">{item.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 relative overflow-hidden bg-background" id="tools-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Ribbon */}
        <div className="text-center space-y-3 mb-12 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
              <Zap className="w-3.5 h-3.5" /> Technical Stack Mesh
           </div>
           <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase leading-none font-headline">
              Tools We Use
           </h2>
        </div>

        <div className="relative w-full max-w-[320px] mx-auto aspect-square flex items-center justify-center">
           
           {/* Center Node: Fixed Identity */}
           <div className="relative z-30 w-24 h-12 flex items-center justify-center bg-background p-1 select-none pointer-events-none">
              {centerLogo ? (
                <div className="relative w-full h-full">
                   <Image src={centerLogo} alt="APN" fill className="object-contain" unoptimized />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <Cpu className="w-5 h-5 text-primary" />
                   <span className="text-[10px] font-black uppercase tracking-tighter">CORE</span>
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
                      className="flex flex-col items-center text-center gap-1"
                      animate={{ rotate: isPaused ? 0 : -360 }}
                      transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
                    >
                       <div className="p-0.5 bg-background overflow-hidden flex items-center justify-center border-none">
                          {itemImg ? (
                            <Image 
                              src={itemImg} 
                              alt={item.title} 
                              width={28} 
                              height={28} 
                              className="object-contain"
                              unoptimized
                            />
                          ) : (
                            <div className="h-7 w-7 bg-primary/5 rounded border border-primary/10 flex items-center justify-center">
                               <Box className="w-4 h-4 text-primary/40" />
                            </div>
                          )}
                       </div>
                       <span className="text-[7px] font-black uppercase text-foreground/80 tracking-tighter whitespace-nowrap px-1 rounded truncate max-w-[80px]">
                          {item.title}
                       </span>
                    </motion.div>
                 </div>
               );
             })}
           </motion.div>

           {/* Control Node: Pause/Resume */}
           <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 z-40">
              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="p-2 rounded-full bg-secondary/50 hover:bg-primary hover:text-white transition-all border border-border/50 shadow-lg group pointer-events-auto"
                aria-label={isPaused ? "Resume Orbit" : "Pause Orbit"}
              >
                {isPaused ? <Play className="w-2.5 h-2.5 fill-current" /> : <Pause className="w-2.5 h-2.5 fill-current" />}
              </button>
           </div>
        </div>

        {/* Security Terminus */}
        <div className="mt-20 flex items-center justify-center gap-2 opacity-20 select-none">
           <ShieldCheck className="w-3 h-3 text-primary" />
           <span className="text-[7px] font-black uppercase tracking-[0.5em]">APN-TECH-REGISTRY-V8 • STABILIZED MESH</span>
        </div>
      </div>
    </section>
  );
}