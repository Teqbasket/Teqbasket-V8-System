'use client';

import React, { useMemo } from 'react';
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
 * APN Clients Technical Mesh - STABILIZED v2.0
 * 
 * Orchestrates a high-fidelity, static discovery mesh for any number of partners.
 * Center Node: APN Corporate Hub.
 * Surrounding Mesh: Responsive rows of client identity nodes.
 * ENFORCEMENT: No rotation, increased scale, and automatic expansion.
 */

export function ClientsOrbitSection() {
  const { theme } = useTheme();

  // 1. Registry Handshake: Client Logos (Real-time Mesh)
  // Fetches all published clients without the legacy 6-node limit
  const { data: clients, loading: loadingClients } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'CLIENT_LOGOS'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ],
    100 // Scale support for up to 100 partners
  );

  // 2. Registry Handshake: Section Configuration
  const { data: config } = useDocMesh<any>('managed_content', 'clients-configuration');
  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const brandLogoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  const content = config?.metadata || {
    heading: 'OUR CLIENTS',
    subtitle: 'Partnerships built around your goals',
    description: 'Every business has its own customers, challenges, and plans for growth. We work closely with our clients to understand what they need, then design and deliver digital solutions that fit their workflows and budget.'
  };

  if (loadingClients && clients.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center gap-4 opacity-40">
        <LucideLoader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest">Syncing Reputation Mesh...</span>
      </div>
    );
  }

  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background" id="clients-mesh">
      {/* Background Atmospheric Glow - Static Mesh */}
      <div className="absolute inset-0 z-0">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-[120px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-6 space-y-20 relative z-10">
        
        {/* PHASE 1: STRATEGIC NARRATIVE - Centered for Impact */}
        <div className="text-center space-y-6 max-w-4xl mx-auto animate-fade-in-up">
           <div className="flex flex-col items-center gap-4">
              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 px-6 py-2 font-black uppercase tracking-[0.4em] text-[10px] shadow-sm">
                 <LucideLayers className="w-3.5 h-3.5 mr-2" /> Global Partner Network
              </Badge>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline leading-tight text-foreground">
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

        {/* PHASE 2: TECHNICAL IDENTITY MESH */}
        <div className="space-y-12 flex flex-col items-center">
           
           {/* Center Anchor: APN Hub */}
           <div className="w-full flex justify-center animate-fade-in-up">
              <div className="w-72 md:w-80 lg:w-96 h-32 md:h-40 flex items-center justify-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] border-4 border-primary/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] group transition-all duration-700 hover:border-primary/40 relative overflow-hidden">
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
                          <span className="text-2xl font-black uppercase tracking-tighter">APN CORE</span>
                       </div>
                    )}
                 </div>
              </div>
           </div>

           {/* Partners Mesh: Flexible Rows */}
           <div className="w-full flex flex-wrap justify-center items-center gap-6 md:gap-10 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              {clients.map((client: any, idx: number) => {
                const logoUrl = normalizeStorageUrl(client.image);
                return (
                  <Link 
                    key={client.id} 
                    href={client.websiteUrl || '#'} 
                    target="_blank" 
                    className={cn(
                      "block transition-all duration-500 hover:-translate-y-2",
                      !client.websiteUrl && "pointer-events-none"
                    )}
                  >
                    <div className="group relative flex flex-col items-center">
                       <div className="w-24 h-24 md:w-32 md:h-32 p-6 md:p-8 bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] shadow-xl flex items-center justify-center border border-border/50 hover:border-primary/40 transition-all duration-700 bg-opacity-80 backdrop-blur-xl">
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
                            <LucideBuilding2 className="w-10 h-10 text-muted-foreground/20" />
                          )}
                       </div>
                       
                       {/* Identity Floating Label */}
                       <div className="absolute -bottom-10 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none z-20">
                          <Badge variant="secondary" className="bg-background/95 backdrop-blur-md px-4 py-1.5 rounded-full border border-primary/20 text-[9px] font-black uppercase tracking-widest shadow-2xl whitespace-nowrap">
                             {client.title}
                          </Badge>
                       </div>
                    </div>
                  </Link>
                );
              })}
           </div>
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
    </section>
  );
}
