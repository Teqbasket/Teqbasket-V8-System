'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck as LucideShieldCheck, 
  Loader2 as LucideLoader2, 
  Target as LucideTarget,
  Building2 as LucideBuilding2,
  Cpu as LucideCpu,
  Layers as LucideLayers,
  ChevronRight as LucideChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

/**
 * APN Clients Kinetic Mesh - SQUARE ORBIT v3.0
 * 
 * Orchestrates a high-fidelity rounded-square orbit animation.
 * Center Node: APN Corporate Hub (Fixed).
 * Orbiting Nodes: Client Identity Tiles (Upright).
 * Multi-Track: Automatically adds outer tracks as nodes increase.
 */

// --- TECHNICAL HELPER: Square Path Logic ---
// Calculates the [x, y] coordinates on a square perimeter based on normalized progress (0 to 1)
const getSquarePosition = (progress: number, radius: number) => {
  const p = progress % 1;
  const side = radius * 2;
  const perimeter = side * 4;
  const d = p * perimeter;

  let x, y;
  if (d < side) {
    // Top Edge: Left to Right
    x = d - radius;
    y = -radius;
  } else if (d < side * 2) {
    // Right Edge: Top to Bottom
    x = radius;
    y = (d - side) - radius;
  } else if (d < side * 3) {
    // Bottom Edge: Right to Left
    x = radius - (d - side * 2);
    y = radius;
  } else {
    // Left Edge: Bottom to Top
    x = -radius;
    y = radius - (d - side * 3);
  }
  return { x, y };
};

export function ClientsOrbitSection() {
  const { theme } = useTheme();
  const [windowWidth, setWindowWidth] = useState(1200);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Registry Handshake: Client Logos
  const { data: clients, loading: loadingClients } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ],
    40
  );

  // 2. Registry Handshake: Branding
  const { data: config } = useDocMesh<any>('managed_content', 'clients-configuration');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  const content = config?.metadata || {
    heading: 'OUR CLIENTS',
    subtitle: 'Partnerships built around your goals',
    description: 'Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget.'
  };

  // 3. Multi-Track Resolution
  const tracks = useMemo(() => {
    if (clients.length === 0) return [];
    const result = [];
    const itemsPerTrack = [8, 12, 20]; // 8 on inner, 12 on middle, etc.
    let processed = 0;
    
    for (let i = 0; i < itemsPerTrack.length && processed < clients.length; i++) {
      const count = itemsPerTrack[i];
      result.push(clients.slice(processed, processed + count));
      processed += count;
    }
    return result;
  }, [clients]);

  const baseRadius = windowWidth < 768 ? 130 : 240;
  const trackGap = windowWidth < 768 ? 80 : 140;

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center gap-4 opacity-40">
        <LucideLoader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Synchronizing Orbit...</span>
      </div>
    );
  }

  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background" id="clients-mesh">
      {/* Atmosphere Layer */}
      <div className="absolute inset-0 z-0">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-[120px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-6 space-y-20 relative z-10">
        
        {/* PHASE 1: STRATEGIC NARRATIVE */}
        <div className="text-center space-y-6 max-w-4xl mx-auto animate-fade-in-up">
           <div className="flex flex-col items-center gap-4">
              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 px-6 py-2 font-black uppercase tracking-[0.4em] text-[10px] shadow-sm">
                 <LucideLayers className="w-3.5 h-3.5 mr-2" /> Global Partner Network
              </Badge>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline leading-tight">
                 {content.heading}
              </h2>
           </div>
           <p className="text-xl md:text-2xl font-bold text-muted-foreground/80 tracking-tight max-w-2xl mx-auto leading-relaxed">
              {content.subtitle}
           </p>
           <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-medium max-w-3xl mx-auto">
              {content.description}
           </p>
        </div>

        {/* PHASE 2: KINETIC ORBIT MESH */}
        <div className="relative flex items-center justify-center py-20 min-h-[500px] md:min-h-[700px]">
           
           {/* 🛡️ CENTER HUB (FIXED) */}
           <div className="relative z-30 w-64 md:w-80 h-32 md:h-40 flex items-center justify-center bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border-4 border-primary/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] group transition-all duration-700 hover:border-primary/40 overflow-hidden">
              <div className="absolute inset-0 bg-primary/[0.01] group-hover:bg-primary/[0.03] transition-colors" />
              <div className="relative w-full h-full">
                 {brandLogoUrl ? (
                    <Image 
                      src={brandLogoUrl} 
                      alt="APN WebWorks" 
                      fill 
                      className="object-contain" 
                      unoptimized 
                    />
                 ) : (
                    <div className="flex items-center gap-4">
                       <LucideCpu className="w-10 h-10 text-primary" />
                       <span className="text-2xl font-black uppercase tracking-tighter">APN HUB</span>
                    </div>
                 )}
              </div>
           </div>

           {/* 🛰️ ORBITING TRACKS */}
           {tracks.map((trackItems, trackIdx) => {
             const currentRadius = baseRadius + (trackIdx * trackGap);
             const duration = 40 + (trackIdx * 20); // Outer tracks move slower
             
             return (
               <React.Fragment key={`track-${trackIdx}`}>
                  {/* Visual Path Guide */}
                  <div 
                    className="absolute border border-primary/5 rounded-[4rem] z-0 pointer-events-none"
                    style={{ 
                      width: currentRadius * 2, 
                      height: currentRadius * 2,
                    }} 
                  />

                  {trackItems.map((client: any, itemIdx: number) => {
                    const logoUrl = normalizeStorageUrl(client.image);
                    const offset = itemIdx / trackItems.length;
                    
                    return (
                      <motion.div
                        key={client.id}
                        className="absolute z-20"
                        animate={{
                          offsetDistance: ["0%", "100%"]
                        }}
                        transition={{
                          duration,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        style={{
                          width: windowWidth < 768 ? 72 : 112,
                          height: windowWidth < 768 ? 72 : 112,
                          offsetPath: `path('M ${-currentRadius},${-currentRadius} L ${currentRadius},${-currentRadius} L ${currentRadius},${currentRadius} L ${-currentRadius},${currentRadius} Z')`,
                          offsetRotate: "0deg", // ENFORCEMENT: Strictly upright
                          offsetDistance: `${offset * 100}%`
                        }}
                      >
                        <Link 
                          href={client.websiteUrl || '#'} 
                          target="_blank"
                          className={cn(
                            "block w-full h-full group transition-all duration-500",
                            !client.websiteUrl && "pointer-events-none"
                          )}
                        >
                          <div className="w-full h-full p-4 md:p-6 bg-white dark:bg-slate-800 rounded-2xl md:rounded-[2rem] shadow-xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-700 bg-opacity-80 backdrop-blur-xl">
                             {logoUrl ? (
                               <div className="relative w-full h-full transition-transform duration-700 group-hover:scale-110">
                                  <Image 
                                    src={logoUrl} 
                                    alt={client.title} 
                                    fill 
                                    className="object-contain" 
                                    unoptimized 
                                  />
                               </div>
                             ) : (
                               <LucideBuilding2 className="w-8 h-8 text-muted-foreground/20" />
                             )}

                             {/* Dynamic Tooltip Label */}
                             <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
                                <Badge variant="secondary" className="bg-background/95 backdrop-blur-md px-3 py-1 rounded-full border border-primary/20 text-[8px] font-black uppercase tracking-widest shadow-2xl whitespace-nowrap">
                                   {client.title}
                                </Badge>
                             </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
               </React.Fragment>
             );
           })}
        </div>

        {/* Phase 3: Verification Mesh */}
        <div className="pt-20 flex flex-wrap items-center justify-center gap-10 opacity-30 select-none">
           <div className="flex items-center gap-3">
              <LucideShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Corporate Reputation Mesh</span>
           </div>
           <div className="hidden sm:block h-px w-24 bg-border/40" />
           <div className="flex items-center gap-3">
              <LucideTarget className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Goal Aligned Partnerships</span>
           </div>
        </div>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}