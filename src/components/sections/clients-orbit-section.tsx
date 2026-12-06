
'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck as LucideShieldCheck, 
  Loader2 as LucideLoader2, 
  Building2 as LucideBuilding2,
  Cpu as LucideCpu,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { Badge } from '@/components/ui/badge';

/**
 * APN Clients Section - UNLIMITED MESH v8.0
 * 
 * Orchestrates a high-fidelity "Technical Tile" mesh with unlimited scaling.
 * Features: Compact tiles, multi-track orbit, and design-synchronized aesthetics.
 */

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

  const isMobile = windowWidth < 768;

  // 1. Registry Handshake: Resolve ALL published client logos for UNLIMITED support
  const { data: clients, loading: loadingClients } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Branding
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');
  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  // --- MULTI-TRACK ORBIT LOGIC (UNLIMITED ADAPTATION) ---
  const tracks = useMemo(() => {
    const t1 = clients.slice(0, 8); // Inner Track
    const t2 = clients.slice(8, 20); // Middle Track
    const t3 = clients.slice(20, 40); // Outer Track (Uncapped up to 40 nodes)
    
    return [
      { id: 't1', items: t1, r: isMobile ? 110 : 160, duration: 35 },
      { id: 't2', items: t2, r: isMobile ? 160 : 250, duration: 55 },
      { id: 't3', items: t3, r: isMobile ? 210 : 340, duration: 75 }
    ].filter(t => t.items.length > 0);
  }, [clients, isMobile]);

  // Geometric path builder for rounded square
  const getRoundedSquarePath = (r: number) => {
    const cr = r * 0.35; // corner radius
    return `M ${-r+cr},${-r} L ${r-cr},${-r} Q ${r},${-r} ${r},${-r+cr} L ${r},${r-cr} Q ${r},${r} ${r-cr},${r} L ${-r+cr},${r} Q ${-r},${r} ${-r},${r-cr} L ${-r},${-r+cr} Q ${-r},${-r} ${-r+cr},${-r} Z`;
  };

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-32 flex flex-col items-center gap-4 opacity-40">
        <LucideLoader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Client Mesh...</span>
      </div>
    );
  }

  return (
    <section className="pt-0 pb-24 md:pb-32 relative overflow-hidden bg-background" id="clients">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-center">
        
        {/* LEFT COLUMN: STRATEGIC NARRATIVE */}
        <div className="lg:col-span-5 space-y-8 text-center lg:text-left animate-fade-in-up">
           <div className="space-y-6">
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 mb-6">
                 {/* 🏷️ SIDE IDENTITY NODE */}
                 <div className="w-20 h-10 relative shrink-0 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                    {brandLogoUrl && <Image src={brandLogoUrl} alt="APN" fill className="object-contain object-left" unoptimized />}
                 </div>
                 <div className="w-16 h-1.5 bg-[#A5BE12] rounded-full shadow-sm mt-4 lg:mt-5" />
              </div>
              
              <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-[#082A52] dark:text-white uppercase leading-[0.95] font-headline">
                 OUR CLIENTS
              </h2>
              <p className="text-xl md:text-2xl font-bold text-[#0C92A1] tracking-tight">
                 Partnerships built around your goals
              </p>
           </div>

           <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-medium max-xl mx-auto lg:mx-0">
              Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget. From the first discussion through launch and ongoing support, we aim to make technology useful, dependable, and ready to grow with them.
           </p>

           <div className="pt-8 flex flex-col sm:flex-row items-center gap-6 lg:justify-start">
              <div className="flex items-center gap-4 opacity-40 select-none grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
                 <LucideShieldCheck className="w-6 h-6 text-primary" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em]">Corporate Reputation Mesh</span>
              </div>
           </div>
        </div>

        {/* RIGHT COLUMN: KINETIC ORBIT MESH */}
        <div className="lg:col-span-7 relative w-full aspect-square flex items-center justify-center transition-all duration-700 max-w-[600px] mx-auto">
           
           {/* 🛡️ CENTER HUB (FIXED IDENTITY - HIGH Z-INDEX) */}
           <div className="relative z-[50] w-48 md:w-72 h-20 md:h-28 flex items-center justify-center bg-white dark:bg-slate-900/90 backdrop-blur-xl p-6 rounded-[2.5rem] border-2 border-primary/10 shadow-[0_40px_80px_rgba(0,0,0,0.1)] group transition-all duration-700 hover:scale-105 overflow-hidden">
              <div className="absolute inset-0 bg-primary/[0.02] group-hover:bg-primary/5 transition-colors" />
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
                    <div className="flex flex-col items-center">
                       <LucideCpu className="w-8 h-8 text-primary mb-1" />
                       <span className="text-lg font-black uppercase tracking-tighter">APN</span>
                    </div>
                 )}
              </div>
           </div>

           {/* ORBITAL TRACKS */}
           {tracks.map((track) => (
              <div key={track.id} className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                 
                 {/* Path Visualizer with Directional Arrows */}
                 <svg 
                    width="100%" 
                    height="100%" 
                    viewBox="-500 -500 1000 1000"
                    className="absolute opacity-[0.08] dark:opacity-[0.15]"
                 >
                    <path 
                      d={getRoundedSquarePath(track.r)} 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1.5" 
                      strokeDasharray="8 8" 
                      className="text-primary"
                    />
                    {[0, 1, 2, 3].map((side) => {
                      const pos = track.r;
                      const rot = side * 90;
                      return (
                        <g key={side} transform={`rotate(${rot}) translate(0, ${-pos})`}>
                          <path d="M -6,-4 L 2,0 L -6,4" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#0dafbe]" />
                        </g>
                      );
                    })}
                 </svg>

                 {/* Orbiting Technical Tiles */}
                 {track.items.map((client, idx) => {
                   const offset = (idx / track.items.length);
                   const startDist = `${offset * 100}%`;
                   const endDist = `${(offset + 1) * 100}%`;
                   const logoUrl = normalizeStorageUrl(client.image);
                   
                   return (
                     <motion.div
                       key={client.id}
                       className="absolute z-20 pointer-events-auto"
                       animate={{ offsetDistance: [startDist, endDist] }}
                       transition={{
                         duration: track.duration,
                         repeat: Infinity,
                         ease: "linear"
                       }}
                       style={{
                         width: isMobile ? 48 : 64,
                         height: isMobile ? 48 : 64,
                         offsetPath: `path('${getRoundedSquarePath(track.r)}')`,
                         offsetRotate: "0deg",
                         offsetDistance: startDist
                       }}
                     >
                       <div className="w-full h-full p-2 bg-white dark:bg-slate-800 rounded-2xl shadow-xl flex flex-col items-center justify-center border border-border/40 hover:border-primary/40 transition-all duration-500 hover:scale-110 hover:shadow-2xl cursor-pointer overflow-hidden group/tile">
                          <div className="relative w-full h-[60%]">
                             {logoUrl ? (
                               <Image 
                                 src={logoUrl} 
                                 alt={client.title} 
                                 fill 
                                 className="object-contain p-1" 
                                 unoptimized 
                               />
                             ) : (
                               <LucideBuilding2 className="w-full h-full text-primary/20 p-2" />
                             )}
                          </div>
                          <span className="text-[7px] md:text-[8px] font-black uppercase text-[#082A52] dark:text-white mt-1 tracking-tighter truncate w-full text-center">
                             {client.title}
                          </span>
                       </div>
                     </motion.div>
                   );
                 })}
              </div>
           ))}
        </div>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}
