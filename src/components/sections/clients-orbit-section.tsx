'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Loader2, 
  ArrowRight,
  Target,
  Rocket,
  Zap,
  Globe,
  Building2,
  Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { Badge } from '@/components/ui/badge';

/**
 * APN Clients Orbit Section - ARCHITECTURAL PROJECTION v1.0
 * 
 * Orchestrates a high-fidelity discovery mesh exactly matching the 
 * requested circular/rectangular orbit design.
 */

export function ClientsOrbitSection() {
  const { theme } = useTheme();

  // 1. Registry Handshake: Client Logos (Real-time Mesh)
  const { data: clients, loading: loadingClients } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Section Configuration
  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'clients-configuration');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  const content = config?.metadata || {
    heading: 'OUR CLIENTS',
    subtitle: 'Partnerships built around your goals',
    description: 'Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget.'
  };

  // Node Positions for the Orbit Mesh (6 nodes)
  const nodePositions = [
    { x: -100, y: -140 }, // C1: Top Left-ish
    { x: 100, y: -140 },  // C2: Top Right-ish
    { x: 160, y: 0 },     // C3: Right Center
    { x: 100, y: 140 },   // C4: Bottom Right-ish
    { x: -100, y: 140 },  // C5: Bottom Left-ish
    { x: -160, y: 0 },    // C6: Left Center
  ];

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center gap-4 opacity-40">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Reputation Mesh...</span>
      </div>
    );
  }

  if (clients.length === 0 && !loadingConfig) return null;

  return (
    <section className="py-24 relative overflow-hidden bg-background" id="clients-mesh">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* LEFT COLUMN: STRATEGIC NARRATIVE */}
        <div className="lg:col-span-6 space-y-8 animate-fade-in-up">
           <div className="space-y-4">
              <div className="w-16 h-1.5 bg-gradient-to-r from-apn-lime to-apn-cyan rounded-full" />
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline leading-none text-foreground">
                 {content.heading}
              </h2>
              <p className="text-2xl md:text-3xl font-bold text-muted-foreground/80 tracking-tight">
                 {content.subtitle}
              </p>
           </div>

           <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium max-w-xl">
              {content.description}
           </p>

           <div className="pt-4 flex flex-wrap gap-4">
              <div className="flex items-center gap-3 px-5 py-2.5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                 <ShieldCheck className="w-4 h-4 text-primary opacity-40 group-hover:text-primary transition-all" />
                 <span className="text-[10px] font-black uppercase tracking-[0.1em] text-foreground/80">Corporate Alignment</span>
              </div>
              <div className="flex items-center gap-3 px-5 py-2.5 bg-secondary/5 rounded-2xl border border-border/50 group hover:border-primary/20 transition-all">
                 <Target className="w-4 h-4 text-primary opacity-40 group-hover:text-primary transition-all" />
                 <span className="text-[10px] font-black uppercase tracking-[0.1em] text-foreground/80">Goal Driven</span>
              </div>
           </div>
        </div>

        {/* RIGHT COLUMN: KINETIC ORBIT MESH */}
        <div className="lg:col-span-6 relative w-full aspect-square flex items-center justify-center">
           
           {/* Center Node: APN Identity */}
           <div className="relative z-30 w-48 md:w-64 h-24 md:h-32 flex items-center justify-center bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border-2 border-border/30 shadow-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-primary/[0.02] group-hover:bg-primary/5 transition-colors" />
              <div className="relative w-full h-full">
                 {brandLogoUrl ? (
                    <Image src={brandLogoUrl} alt="APN WebWorks" fill className="object-contain" unoptimized />
                 ) : (
                    <div className="flex items-center gap-3">
                       <Cpu className="w-8 h-8 text-primary" />
                       <span className="text-xl font-black uppercase tracking-tighter">APN HUB</span>
                    </div>
                 )}
              </div>
           </div>

           {/* Path Visualizer (Rounded Rectangle Path) */}
           <div className="absolute w-[360px] h-[360px] rounded-[4rem] border-2 border-border/20 z-0" />

           {/* Orbiting Client Nodes */}
           <div className="absolute inset-0 flex items-center justify-center">
             {nodePositions.map((pos, idx) => {
               const client = clients[idx];
               if (!client) return null;
               
               const logoUrl = normalizeStorageUrl(client.image);
               
               return (
                 <motion.div 
                   key={client.id}
                   className="absolute z-20"
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: idx * 0.1, duration: 0.8 }}
                   style={{ 
                     x: pos.x, 
                     y: pos.y 
                   }}
                 >
                    <div className="group relative flex flex-col items-center gap-3">
                       {/* Arrow Indicator Mesh */}
                       <ArrowPointer index={idx} />

                       <Link href={client.websiteUrl || '#'} target="_blank" className={cn(!client.websiteUrl && "pointer-events-none")}>
                          <div className="w-16 h-16 md:w-20 md:h-20 p-4 bg-white dark:bg-slate-800 rounded-[1.5rem] md:rounded-[2rem] shadow-xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-500 hover:scale-110">
                             {logoUrl ? (
                               <div className="relative w-full h-full">
                                  <Image src={logoUrl} alt={client.title} fill className="object-contain" unoptimized />
                               </div>
                             ) : (
                               <Building2 className="w-8 h-8 text-muted-foreground/20" />
                             )}
                          </div>
                       </Link>
                       <Badge variant="secondary" className="absolute -bottom-10 opacity-0 group-hover:opacity-100 transition-all duration-500 bg-background/90 backdrop-blur-md px-3 py-1 rounded-full border border-border/40 text-[9px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                          {client.title}
                       </Badge>
                    </div>
                 </motion.div>
               );
             })}
           </div>

           {/* Background Atmospheric Glow */}
           <div className="absolute inset-0 bg-primary/5 rounded-full blur-[120px] scale-75 opacity-40 -z-10" />
        </div>
      </div>

      <div className="mt-20 flex items-center justify-center gap-3 opacity-30 select-none">
         <ShieldCheck className="w-4 h-4 text-primary" />
         <span className="text-[8px] font-black uppercase tracking-[0.5em]">Corporate Reputation Mesh • APN OS-V8</span>
      </div>
    </section>
  );
}

function ArrowPointer({ index }: { index: number }) {
  // Positions and rotations for arrows based on the 6-node rectangular orbit
  const arrowConfigs = [
    { x: 100, y: 0, rotate: 0 },    // Arrow between C1 and C2 (Top)
    { x: 130, y: 70, rotate: 90 },  // Arrow between C2 and C3 (Right side)
    { x: 130, y: -70, rotate: 270 }, // Arrow between C3 and C4 (Right side) - wait logic
  ];

  // Simplified: Only show arrows in the flow directions shown in reference
  const showArrow = [true, true, true, true, true, true][index];
  if (!showArrow) return null;

  // We rotate based on the segment
  const rotations = [0, 0, 90, 180, 180, 270];
  const offsets = [
    { dx: 100, dy: 0 },  // C1 -> C2
    { dx: 30, dy: 70 },  // C2 -> C3
    { dx: -30, dy: 70 }, // C3 -> C4
    { dx: -100, dy: 0 }, // C4 -> C5
    { dx: -30, dy: -70 },// C5 -> C6
    { dx: 30, dy: -70 }, // C6 -> C1
  ];

  return (
    <div 
      className="absolute z-0 pointer-events-none opacity-40"
      style={{ 
        transform: `translate(${offsets[index].dx}px, ${offsets[index].dy}px) rotate(${rotations[index]}deg)` 
      }}
    >
       <motion.div
         animate={{ x: [0, 10, 0] }}
         transition={{ duration: 2, repeat: Infinity }}
       >
          <ArrowRight className="w-4 h-4 text-apn-lime" strokeWidth={3} />
       </motion.div>
    </div>
  );
}
