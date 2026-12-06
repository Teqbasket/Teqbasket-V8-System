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
  ArrowRight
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
 * APN Clients Section - EXACT DESIGN v5.0
 * 
 * Orchestrates a high-fidelity two-column layout matching the provided specification.
 * Features:
 * - Strategic narrative on the left with green accent node.
 * - Kinetic rounded-square orbit on the right.
 * - Dynamic registry synchronization for logos.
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
    6 // Design specifically calls for 6 nodes (C1-C6)
  );

  // 2. Registry Handshake: Branding
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');
  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  // Geometric Calibration
  const orbitRadius = windowWidth < 768 ? 120 : 180;
  const duration = 40;

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center gap-4 opacity-40">
        <LucideLoader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Synchronizing Client Mesh...</span>
      </div>
    );
  }

  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background" id="clients">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
        
        {/* LEFT COLUMN: STRATEGIC NARRATIVE */}
        <div className="lg:col-span-6 space-y-8 text-center lg:text-left animate-fade-in-up">
           <div className="space-y-6">
              <div className="w-16 h-1.5 bg-[#A5BE12] rounded-full mx-auto lg:mx-0 shadow-sm" />
              <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-[#082A52] dark:text-white uppercase leading-[0.95] font-headline">
                 OUR CLIENTS
              </h2>
              <p className="text-xl md:text-2xl font-bold text-[#0C92A1] tracking-tight">
                 Partnerships built around your goals
              </p>
           </div>

           <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-medium max-w-xl mx-auto lg:mx-0">
              Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget. From the first discussion through launch and ongoing support, we aim to make technology useful, dependable, and ready to grow with them.
           </p>

           <div className="pt-6 hidden lg:flex items-center gap-4 opacity-30 select-none">
              <LucideShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Corporate Reputation Mesh</span>
           </div>
        </div>

        {/* RIGHT COLUMN: KINETIC ORBIT MESH */}
        <div className="lg:col-span-6 relative w-full aspect-square flex items-center justify-center transition-all duration-700">
           
           {/* 🛡️ CENTER HUB (FIXED IDENTITY) */}
           <div className="relative z-30 w-56 md:w-72 h-32 md:h-40 flex items-center justify-center bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border-2 border-primary/5 shadow-[0_20px_50px_rgba(0,0,0,0.05)] group transition-all duration-700 hover:scale-105 overflow-hidden">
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
                    <div className="flex flex-col items-center">
                       <LucideCpu className="w-10 h-10 text-primary mb-2" />
                       <span className="text-xl font-black uppercase tracking-tighter">APN WEBWORKS</span>
                       <span className="text-[8px] font-bold text-primary uppercase tracking-[0.4em] mt-1">IT SOLUTIONS</span>
                    </div>
                 )}
              </div>
           </div>

           {/* PATH VISUALIZER WITH FLOW ARROWS */}
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <svg 
                 width={orbitRadius * 2 + 100} 
                 height={orbitRadius * 2 + 100} 
                 viewBox={`0 0 ${orbitRadius * 2 + 100} ${orbitRadius * 2 + 100}`}
                 fill="none" 
                 xmlns="http://www.w3.org/2000/svg"
                 className="animate-spin-slow"
                 style={{ animationDuration: '60s' }}
              >
                 <rect 
                    x="50" y="50" 
                    width={orbitRadius * 2} 
                    height={orbitRadius * 2} 
                    rx="60" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    className="text-primary/20"
                    strokeDasharray="10 10"
                 />
                 {/* Decorative Flow Indicators */}
                 {[0, 90, 180, 270].map((angle) => (
                    <g key={angle} transform={`rotate(${angle}, ${orbitRadius + 50}, ${orbitRadius + 50})`}>
                       <path 
                          d={`M ${orbitRadius + 50},50 l -10,-5 l 0,10 Z`} 
                          fill="currentColor" 
                          className="text-[#0dafbe]" 
                       />
                    </g>
                 ))}
              </svg>
           </div>

           {/* ORBITING CLIENT NODES (C1-C6) */}
           {clients.map((client: any, idx: number) => {
             const offset = (idx / Math.max(1, clients.length));
             const startDistance = `${offset * 100}%`;
             const endDistance = `${(offset + 1) * 100}%`;
             const logoUrl = normalizeStorageUrl(client.image);
             
             return (
               <motion.div
                 key={client.id}
                 className="absolute z-20"
                 animate={{
                   offsetDistance: [startDistance, endDistance]
                 }}
                 transition={{
                   duration,
                   repeat: Infinity,
                   ease: "linear"
                 }}
                 style={{
                   width: windowWidth < 768 ? 64 : 88,
                   height: windowWidth < 768 ? 64 : 88,
                   offsetPath: `path('M ${-orbitRadius},${-orbitRadius} L ${orbitRadius},${-orbitRadius} L ${orbitRadius},${orbitRadius} L ${-orbitRadius},${orbitRadius} Z')`,
                   offsetRotate: "0deg", 
                   offsetDistance: startDistance
                 }}
               >
                 <div className="w-full h-full p-4 bg-white dark:bg-slate-800 rounded-[1.5rem] shadow-[0_15px_35px_rgba(0,0,0,0.1)] flex flex-col items-center justify-center border border-border/40 hover:border-primary/40 transition-all duration-500 hover:shadow-2xl">
                    <div className="relative w-full h-full">
                       {logoUrl ? (
                         <Image 
                           src={logoUrl} 
                           alt={client.title} 
                           fill 
                           className="object-contain" 
                           unoptimized 
                         />
                       ) : (
                         <LucideBuilding2 className="w-8 h-8 text-primary/20" />
                       )}
                    </div>
                    {/* Design requirement: Label Node (e.g. C1) */}
                    <span className="absolute -bottom-2 bg-background border border-border/50 text-[7px] font-black px-2 py-0.5 rounded-full shadow-sm text-muted-foreground uppercase">
                       {client.displayId?.includes('CL-') ? `NODE-${idx+1}` : client.title?.slice(0, 8)}
                    </span>
                 </div>
               </motion.div>
             );
           })}
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow linear infinite;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
}
