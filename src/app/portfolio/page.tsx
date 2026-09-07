'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  Code, 
  ShoppingCart, 
  Layout, 
  GraduationCap, 
  Globe, 
  ExternalLink,
  ChevronRight,
  Loader2,
  ShieldCheck,
  Zap,
  Target,
  LayoutGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/types/domain';

/**
 * APN Public Portfolio Hub - REGISTRY SYNCHRONIZED v1.0
 * 
 * High-fidelity showcase of stabilized production nodes.
 * Forensicially pulls from the PUBLISHED projects registry.
 */

const ICON_MAP: Record<string, any> = {
  'WEB DEVELOPMENT': Code,
  'E-COMMERCE': ShoppingCart,
  'BUSINESS PORTAL': Layout,
  'LMS PLATFORM': GraduationCap,
  'DEFAULT': Briefcase
};

export default function PortfolioPage() {
  // --- REGISTRY HANDSHAKE ---
  const { data: projects, loading } = useQueryMesh<Project>(
    'projects',
    [
      where('status', '==', 'PUBLISHED'),
      orderBy('updatedAt', 'desc')
    ]
  );

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        
        {/* PHASE 1: STRATEGIC OVERVIEW */}
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
            <Target className="w-4 h-4" /> Production Showcase
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
            Stabilized<br/>Missions.
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed tracking-tight">
            A forensic registry of technical discovery missions successfully propagated to the global production mesh.
          </p>
        </section>

        {/* PHASE 2: PRODUCTION GRID */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Syncing Registry...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-32 text-center border-2 border-dashed border-border/30 rounded-[3rem] space-y-6 opacity-40">
             <Briefcase className="w-16 h-16 text-muted-foreground/20 mx-auto" />
             <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest">Portfolio Mesh Quiescent</p>
                <p className="text-xs font-medium max-w-xs mx-auto">Missions are currently being stabilized for public discovery.</p>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {projects.map((project, idx) => {
              const Icon = ICON_MAP[project.priority] || ICON_MAP.DEFAULT;
              
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.8 }}
                >
                  <GlassCard className="group p-0 overflow-hidden flex flex-col bg-card/60 border-border/40 shadow-2xl hover:shadow-primary/5 hover:-translate-y-2 transition-all duration-700 rounded-[3rem]">
                    
                    {/* 🖼️ Visual Area */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary/50">
                      {project.image ? (
                        <Image 
                          src={project.image} 
                          alt={project.title} 
                          fill 
                          className="object-cover transition-transform duration-1000 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center opacity-20 bg-primary/5">
                           <Layout className="w-24 h-24 text-primary" />
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                      
                      <div className="absolute top-6 left-6">
                        <Badge className="bg-primary text-white border-none px-4 py-1.5 rounded-full font-black text-[9px] uppercase tracking-widest shadow-2xl">
                          {project.displayId}
                        </Badge>
                      </div>

                      {project.showcaseMetadata?.clientLogo && (
                        <div className="absolute bottom-6 left-8 h-12 w-32 bg-white/10 backdrop-blur-xl rounded-xl p-2 border border-white/20">
                           <div className="relative w-full h-full">
                             <Image src={project.showcaseMetadata.clientLogo} alt="" fill className="object-contain" />
                           </div>
                        </div>
                      )}
                    </div>

                    {/* 📝 Content Mesh */}
                    <div className="p-10 md:p-12 space-y-8 flex-1 flex flex-col">
                      <div className="space-y-4">
                        <h3 className="text-3xl md:text-4xl font-black tracking-tighter text-foreground group-hover:text-primary transition-colors leading-none font-headline uppercase">
                          {project.title}
                        </h3>
                        <p className="text-sm md:text-base font-medium text-muted-foreground leading-relaxed">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(project.showcaseMetadata?.technologies || []).map((t) => (
                          <Badge 
                            key={t} 
                            variant="secondary" 
                            className="bg-primary/5 text-primary text-[8px] font-black uppercase tracking-widest border-primary/10 px-3 py-1 rounded-lg"
                          >
                            {t}
                          </Badge>
                        ))}
                      </div>

                      <div className="pt-8 mt-auto border-t border-border/10 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                           {project.productionUrl && (
                             <a 
                               href={project.productionUrl} 
                               target="_blank" 
                               rel="noopener noreferrer"
                               className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest hover:opacity-70 transition-all"
                             >
                               <Globe className="w-4 h-4" />
                               Live Node
                             </a>
                           )}
                           <Link 
                            href={`/dashboard/projects/${project.id}`}
                            className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-[10px] font-black uppercase tracking-widest transition-all"
                           >
                              <FileText className="w-4 h-4" />
                              Specifications
                           </Link>
                        </div>
                        <div className="flex items-center gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                           <ShieldCheck className="w-5 h-5 text-primary" />
                           <span className="text-[8px] font-black uppercase tracking-widest">Verified Hub</span>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* PHASE 3: DISCOVERY CALL */}
        <section className="pt-24">
           <GlassCard className="p-16 text-center space-y-10 bg-primary/5 border-primary/10 shadow-3xl">
              <div className="space-y-4">
                 <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase font-headline">Initialize Your Mission</h2>
                 <p className="text-lg font-medium text-muted-foreground max-w-2xl mx-auto">
                    Join the ranks of high-performance entities stabilized within the APN Business OS mesh.
                 </p>
              </div>
              <div className="flex justify-center">
                 <Link href="/bookings/new">
                    <GlassButton className="px-12 h-16 bg-primary text-primary-foreground border-primary font-black uppercase text-xs tracking-widest shadow-2xl">
                       Get a Custom Quote
                       <ChevronRight className="w-4 h-4 ml-4" />
                    </GlassButton>
                 </Link>
              </div>
           </GlassCard>
        </section>
      </main>
    </PublicLayoutShell>
  );
}
