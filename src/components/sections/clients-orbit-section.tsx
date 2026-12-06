'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  Building2
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

/**
 * APN Clients Section - ARCHITECTURAL ORBIT v9.0
 * 
 * Forensicially synchronized with the "THE TOOLS WE COMMAND" aesthetic.
 * Features: Left-aligned kinetic mesh, right-aligned narrative, and circular cycle logic.
 */

export function ClientsOrbitSection() {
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

  // 2. Registry Handshake: Branding & Config
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');
  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  // 3. Orbital Mesh Geometry
  const radius = useMemo(() => {
     if (windowWidth < 400) return 100;
     if (windowWidth < 768) return 140;
     if (windowWidth < 1024) return 180;
     return 220; 
  }, [windowWidth]);

  const maxVisibleNodes = 12;

  // Technical Cycle Logic (Unlimited Node Handling)
  useEffect(() => {
    if (clients.length <= maxVisibleNodes || isPaused || shouldReduceMotion) return;
    const interval = setInterval(() => {
      setCycleIndex(prev => (prev + 1) % clients.length);
    }, 5000); 
    return () => clearInterval(interval);
  }, [clients.length, isPaused, shouldReduceMotion]);

  const displayItems = useMemo(() => {
    if (clients.length === 0) return [];
    if (clients.length <= maxVisibleNodes) return clients;
    const items = [];
    for (let i = 0; i < maxVisibleNodes; i++) {
      items.push(clients[(cycleIndex + i) % clients.length]);
    }
    return items;
  }, [clients, cycleIndex]);

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-32 flex flex-col items-center gap-4 opacity-40">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Client Registry...</span>
      </div>
    );
  }

  if (clients.length === 0) return null;

  return (
    <section className="py-24 relative overflow-hidden bg-background" id="clients">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* LEFT COLUMN: KINETIC ORBIT MESH (Order 2 on Mobile, Order 1 on Desktop) */}
        <div className="lg:col-span-7 relative w-full aspect-square flex items-center justify-center order-2 lg:order-1 transition-all duration-700">
           
           {/* Center Node: Fixed Identity */}
           <div className="relative z-30 w-32 md:w-48 h-16 md:h-20 flex items-center justify-center bg-background p-2 select-none pointer-events-none rounded-3xl border-2 border-primary/10 shadow-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-primary/[0.02] group-hover:bg-primary/5 transition-colors" />
              {brandLogoUrl ? (
                <div className="relative w-full h-full p-2">
                   <Image src={brandLogoUrl} alt="APN" fill className="object-contain" unoptimized />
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
           <motion.div 
             className="absolute inset-0 flex items-center justify-center"
             animate={{ rotate: isPaused ? 0 : 360 }}
             transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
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
                      transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                    >
                       <div className="w-14 h-14 md:w-16 md:h-16 p-3 bg-card rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-center border border-border/40 hover:border-primary/40 transition-all duration-500 hover:scale-110 pointer-events-auto cursor-help">
                          {itemImg ? (
                            <div className="relative w-full h-full">
                               <Image src={itemImg} alt={item.title} fill className="object-contain" unoptimized />
                            </div>
                          ) : (
                            <div className="h-full w-full bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-center">
                               <Building2 className="w-6 h-6 text-primary/40" />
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
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                <span className="text-[10px] font-black uppercase tracking-widest">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
           </div>
        </div>

        {/* RIGHT COLUMN: STRATEGIC NARRATIVE (Order 1 on Mobile, Order 2 on Desktop) */}
        <div className="lg:col-span-5 space-y-8 order-1 lg:order-2 text-center lg:text-left animate-fade-in-up">
           <div className="space-y-4">
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 mb-6">
                 {/* 🏷️ SIDE IDENTITY NODE */}
                 <div className="w-20 h-10 relative shrink-0 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                    {brandLogoUrl && <Image src={brandLogoUrl} alt="APN" fill className="object-contain object-left" unoptimized />}
                 </div>
                 <div className="w-16 h-1.5 bg-[#A5BE12] rounded-full shadow-sm mt-4 lg:mt-5" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase font-headline leading-[0.95] text-foreground">
                 OUR CLIENTS
              </h2>
              <p className="text-lg md:text-xl font-bold text-apn-cyan/80 uppercase tracking-tight">
                 Partnerships built around your goals
              </p>
           </div>

           <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium max-xl mx-auto lg:mx-0">
              Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget. From the first discussion through launch and ongoing support, we aim to make technology useful, dependable, and ready to grow with them.
           </p>

           <div className="pt-6 hidden lg:flex items-center gap-6">
              <div className="flex items-center gap-4 opacity-40 select-none grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
                 <ShieldCheck className="w-6 h-6 text-primary" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em]">Corporate Reputation Mesh</span>
              </div>
              <div className="h-px w-24 bg-border/40" />
           </div>
        </div>
      </div>
    </section>
  );
}
