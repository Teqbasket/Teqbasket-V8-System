'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck as LucideShieldCheck, 
  Loader2 as LucideLoader2, 
  Target as LucideTarget,
  Building2 as LucideBuilding2,
  Cpu as LucideCpu,
  Layers as LucideLayers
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
 * APN Clients Kinetic Mesh - RESPONSIVE SQUARE ORBIT v4.0
 * 
 * Orchestrates a high-fidelity rounded-square orbit animation.
 * RESOLVED: Fixed overlap stack by calibrating individualized offset animations.
 * STABILIZED: Desktop is static; Mobile/Tablet is animated.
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

  const isDesktop = windowWidth >= 1024;

  // 1. Registry Handshake: Client Logos
  const { data: clients, loading: loadingClients } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ],
    100 // Scale to support large registries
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
    const itemsPerTrack = [8, 12, 16, 20]; 
    let processed = 0;
    
    for (let i = 0; i < itemsPerTrack.length && processed < clients.length; i++) {
      const count = itemsPerTrack[i];
      result.push(clients.slice(processed, processed + count));
      processed += count;
    }
    return result;
  }, [clients]);

  const baseRadius = windowWidth < 768 ? 120 : 200;
  const trackGap = windowWidth < 768 ? 70 : 120;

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
      <div className="absolute inset-0 z-0">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-[120px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-6 space-y-20 relative z-10">
        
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

        <div className="relative flex items-center justify-center py-20 min-h-[500px] md:min-h-[700px]">
           
           {/* 🛡️ CENTER HUB (FIXED) */}
           <div className="relative z-30 w-64 md:w-80 h-32 md:h-40 flex items-center justify-center bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border-4 border-primary/10 shadow-3xl group transition-all duration-700 hover:border-primary/40 overflow-hidden">
              <div className="absolute inset-0 bg-primary/[0.01] group-hover:bg-primary/5 transition-colors" />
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
             const duration = 45 + (trackIdx * 15); // Outer tracks move slower
             
             return (
               <React.Fragment key={`track-${trackIdx}`}>
                  {/* Visual Path Guide (Rounded Square) */}
                  <div 
                    className="absolute border border-primary/5 rounded-[3rem] md:rounded-[5rem] z-0 pointer-events-none"
                    style={{ 
                      width: currentRadius * 2, 
                      height: currentRadius * 2,
                    }} 
                  />

                  {trackItems.map((client: any, itemIdx: number) => {
                    const logoUrl = normalizeStorageUrl(client.image);
                    const offset = itemIdx / trackItems.length;
                    const startDistance = `${offset * 100}%`;
                    const endDistance = `${(offset + 1) * 100}%`;
                    
                    return (
                      <motion.div
                        key={client.id}
                        className="absolute z-20"
                        animate={isDesktop ? {} : {
                          offsetDistance: [startDistance, endDistance]
                        }}
                        transition={isDesktop ? {} : {
                          duration,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        style={{
                          width: windowWidth < 768 ? 56 : 80,
                          height: windowWidth < 768 ? 56 : 80,
                          offsetPath: `path('M ${-currentRadius},${-currentRadius} L ${currentRadius},${-currentRadius} L ${currentRadius},${currentRadius} L ${-currentRadius},${currentRadius} Z')`,
                          offsetRotate: "0deg", 
                          offsetDistance: startDistance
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
                          <div className="w-full h-full p-3 md:p-5 bg-white dark:bg-slate-800 rounded-xl md:rounded-[1.5rem] shadow-xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-700 bg-opacity-95 backdrop-blur-xl">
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
                               <LucideBuilding2 className="w-6 h-6 text-muted-foreground/20" />
                             )}

                             {/* Dynamic Tooltip Label */}
                             <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none">
                                <Badge variant="secondary" className="bg-background/95 backdrop-blur-md px-3 py-0.5 rounded-full border border-primary/20 text-[7px] font-black uppercase tracking-widest shadow-2xl whitespace-nowrap">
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