'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck, Loader2, Cpu, Box } from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

/**
 * APN Tools Section - COMPACT ORBIT v2.0
 * 
 * Orchestrates a centered compact orbit mesh for the technical stack.
 * Central node: Synchronized branding or custom identity logo.
 * Orbiting nodes: Registry technical icons (24-32px).
 * Counter-rotation mesh ensures icons and labels remain upright.
 */
export function ToolsSection() {
  const { theme } = useTheme();
  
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

  // 2. Registry Handshake: Section Configuration (Speed & Center Logo)
  const { data: toolsConfig } = useDocMesh<any>('managed_content', 'tools-configuration');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const orbitSpeed = toolsConfig?.orbitSpeed || 50; // seconds per full rotation
  const customCenterLogo = normalizeStorageUrl(toolsConfig?.centerLogoUrl);
  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));
  
  const centerLogo = customCenterLogo || brandLogoUrl;

  // 3. Orbital Mesh Logic
  const orbitItems = useMemo(() => technologies, [technologies]);
  const radius = 110; 

  return (
    <section className="py-16 relative overflow-hidden bg-background" id="tools-mesh">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Node */}
        <div className="text-center space-y-3 mb-12 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.4em]">
              <Zap className="w-3.5 h-3.5" /> Technical Stack Mesh
           </div>
           <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-foreground uppercase leading-none font-headline">
              Tools We Use
           </h2>
        </div>

        {/* --- COMPACT ORBIT MESH --- */}
        <div className="relative w-full max-w-[320px] mx-auto aspect-square flex items-center justify-center pointer-events-none select-none">
           {loadingTech ? (
             <div className="flex flex-col items-center gap-4 opacity-40">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="text-[8px] font-black uppercase tracking-widest">Resolving Registry</span>
             </div>
           ) : (
             <>
               {/* Center Node: Fixed Identity Logo */}
               <div className="relative z-20 w-24 h-12 flex items-center justify-center bg-background p-1">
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

               {/* Slow Rotating Orbit Grid */}
               <motion.div 
                 className="absolute inset-0 flex items-center justify-center"
                 animate={{ rotate: 360 }}
                 transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
               >
                 {orbitItems.map((item: any, idx: number) => {
                   const angle = (idx / orbitItems.length) * Math.PI * 2;
                   const x = Math.cos(angle) * radius;
                   const y = Math.sin(angle) * radius;
                   
                   return (
                     <div 
                       key={item.id}
                       className="absolute"
                       style={{ 
                         left: `calc(50% + ${x}px)`, 
                         top: `calc(50% + ${y}px)`,
                         transform: 'translate(-50%, -50%)'
                       }}
                     >
                        {/* Counter-rotation to keep icons/text upright */}
                        <motion.div 
                          className="flex flex-col items-center text-center gap-1.5"
                          animate={{ rotate: -360 }}
                          transition={{ duration: orbitSpeed, repeat: Infinity, ease: "linear" }}
                        >
                           <div className="p-0.5 bg-background overflow-hidden flex items-center justify-center">
                              {item.image ? (
                                <Image 
                                  src={normalizeStorageUrl(item.image)} 
                                  alt={item.title} 
                                  width={28} 
                                  height={28} 
                                  className="object-contain opacity-70 hover:opacity-100 transition-opacity"
                                  unoptimized
                                />
                              ) : (
                                <div className="h-7 w-7 bg-primary/5 rounded border border-primary/10 flex items-center justify-center">
                                   <Box className="w-4 h-4 text-primary/40" />
                                </div>
                              )}
                           </div>
                           <span className="text-[7px] font-black uppercase text-muted-foreground/60 tracking-tighter whitespace-nowrap">
                              {item.title}
                           </span>
                        </motion.div>
                     </div>
                   );
                 })}
               </motion.div>
             </>
           )}
        </div>

        {/* Security Terminus */}
        <div className="mt-16 flex items-center justify-center gap-2 opacity-20 select-none">
           <ShieldCheck className="w-3.5 h-3.5 text-primary" />
           <span className="text-[8px] font-black uppercase tracking-[0.5em]">APN-TECH-REGISTRY-V8</span>
        </div>
      </div>
    </section>
  );
}
