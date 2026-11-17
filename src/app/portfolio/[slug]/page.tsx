
'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Zap,
  Globe,
  Clock,
  Lock,
  Cpu,
  Share2,
  Monitor,
  Layout,
  Target,
  ArrowRight,
  ExternalLink,
  Smartphone,
  LayoutGrid,
  Settings,
  History,
  CheckCircle2,
  Lightbulb,
  FileText,
  Briefcase
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, limit, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';
import Image from 'next/image';
import { PageBackground } from '@/components/shared/page-background';

const ICON_MAP: Record<string, any> = {
  Web: Layout,
  Dashboard: LayoutGrid,
  Management: Settings,
  Technical: Zap,
  Security: ShieldCheck,
  Data: Cpu,
  Development: History,
  Zap: Zap,
  Briefcase: Briefcase,
  FileText: FileText,
  Target: Target,
  CheckCircle2: CheckCircle2,
  Lightbulb: Lightbulb,
  Globe: Globe,
  Monitor: Monitor,
  Smartphone: Smartphone
};

/**
 * APN Portfolio Detailed discovery node - STABILIZED v16.1
 * 
 * Orchestrates clinical discovery using a slug-primary resolution mesh.
 * Projects authoritative backgrounds from the metadata registry.
 */
export default function PortfolioDetailPage() {
  const { slug } = useParams();
  const router = useRouter();

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: nodes, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'PORTFOLIO'),
      limit(1)
    ]
  );

  // Fetch all for Prev/Next resolution
  const { data: allPortfolio } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [where('category', '==', 'PORTFOLIO'), where('status', '==', 'published'), orderBy('displayOrder', 'asc')]
  );

  const project = nodes[0];
  const meta = project?.metadata || {};

  const { data: techStack } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'TECHNOLOGY'), where('status', '==', 'published')],
    100,
    !!project
  );

  const { prev, next } = useMemo(() => {
    if (!project || allPortfolio.length === 0) return { prev: null, next: null };
    const idx = allPortfolio.findIndex(p => p.id === project.id);
    return {
      prev: idx > 0 ? allPortfolio[idx - 1] : null,
      next: idx < allPortfolio.length - 1 ? allPortfolio[idx + 1] : null
    };
  }, [allPortfolio, project]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <Briefcase className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Synchronizing Discovery Node...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  if (!project) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center p-12 text-center space-y-10">
          <div className="w-24 h-24 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-border/50">
            <Layout className="w-12 h-12 text-muted-foreground/30" />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-black uppercase">Node Not Resolved</h1>
            <p className="text-muted-foreground font-medium max-w-md">The requested project hub has not been clinically stabilized or is currently undergoing revision.</p>
          </div>
          <Button onClick={() => router.push('/portfolio')} className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] bg-primary shadow-2xl">Return to Portfolio</Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="min-h-screen">
        
        {/* PHASE 1: HERO SECTION WITH DYNAMIC BACKGROUND */}
        <section className="relative pt-40 pb-12 overflow-hidden bg-[#051426]">
          <PageBackground config={project.metadata?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto px-6 relative z-10">
             <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-white/40 mb-12">
                <Link href="/" className="hover:text-white transition-colors">Home</Link>
                <ChevronRight className="w-3 h-3 opacity-30" />
                <Link href="/portfolio" className="hover:text-white transition-colors">Portfolio</Link>
                <ChevronRight className="w-3 h-3 opacity-30" />
                <span className="text-apn-cyan">{project.title}</span>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                <div className="space-y-8 animate-fade-in-up">
                   <Badge variant="outline" className="text-apn-lime border-apn-lime/30 bg-apn-lime/5 px-4 py-1.5 uppercase font-black tracking-widest text-[9px] backdrop-blur-md">
                      {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                   </Badge>
                   <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-[0.95] font-headline">{project.title}</h1>
                   <p className="text-xl text-white/70 font-medium leading-relaxed max-w-xl">{meta.shortIntro || project.description}</p>
                   <div className="pt-4">
                      <a href={meta.visitUrl || '#'} target="_blank">
                         <GlassButton className="px-10 h-14 bg-primary text-white rounded-2xl gap-3 shadow-2xl">
                            Visit Project <ExternalLink className="w-4 h-4" />
                         </GlassButton>
                      </a>
                   </div>
                </div>

                <div className="relative group perspective-1000">
                   <div className="relative aspect-[16/10] w-full rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.2)] border-8 border-background z-20">
                      {typeof project.image === 'string' && project.image && (
                        <Image src={project.image} alt={project.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-105" unoptimized />
                      )}
                   </div>
                   <div className="absolute -top-10 -right-10 w-full h-full bg-primary/10 rounded-[3rem] -z-10 transform rotate-3" />
                </div>
             </div>
          </div>
        </section>

        {/* PROJECT OVERVIEW & DETAILS GRID */}
        <section className="py-24 bg-secondary/5 border-y border-border/30">
           <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-20">
              <div className="lg:col-span-2 space-y-8">
                 <h2 className="text-3xl font-black uppercase tracking-tight font-headline">Project Overview</h2>
                 <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                    {meta.overview || project.description}
                 </p>
              </div>
              <div className="space-y-12">
                 <div className="space-y-8">
                    <h3 className="text-xl font-black uppercase tracking-tight">Project Details</h3>
                    <div className="space-y-4">
                       <div className="flex justify-between items-center py-3 border-b border-border/30">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Type:</span>
                          <span className="text-xs font-bold">{meta.projectType || 'Registry Node'}</span>
                       </div>
                       <div className="flex justify-between items-center py-3 border-b border-border/30">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Focus:</span>
                          <span className="text-xs font-bold">{meta.projectFocus || 'Technical Delivery'}</span>
                       </div>
                       <div className="flex justify-between items-center py-3 border-b border-border/30">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Category:</span>
                          <span className="text-xs font-bold uppercase">{meta.portfolioCategory || 'Protocol'}</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex flex-wrap gap-2">
                    {(meta.tags || []).map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="px-5 py-2 rounded-xl text-[9px] font-black uppercase bg-background border border-border/50 shadow-sm">{tag}</Badge>
                    ))}
                 </div>
              </div>
           </div>
        </section>

        {/* CHALLENGE & SOLUTION MESH */}
        {(meta.challenge || meta.solution) && (
          <section className="py-32 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
             <GlassCard className="p-12 rounded-[3.5rem] bg-background/40 space-y-8 border-primary/10 shadow-2xl">
                <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10">
                   <Target className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-4">
                   <h3 className="text-2xl font-black uppercase tracking-tight">The Challenge</h3>
                   <p className="text-muted-foreground leading-relaxed font-medium">{meta.challenge}</p>
                </div>
             </GlassCard>
             <GlassCard className="p-12 rounded-[3.5rem] bg-background/40 space-y-8 border-apn-lime/10 shadow-2xl">
                <div className="w-14 h-14 bg-apn-lime/5 rounded-2xl flex items-center justify-center border border-apn-lime/10">
                   <Lightbulb className="w-7 h-7 text-apn-lime" />
                </div>
                <div className="space-y-4">
                   <h3 className="text-2xl font-black uppercase tracking-tight">The Solution</h3>
                   <p className="text-muted-foreground leading-relaxed font-medium">{meta.solution}</p>
                </div>
             </GlassCard>
          </section>
        )}

        {/* LIVE HTML PREVIEW MESH */}
        {meta.liveHtml && (
          <section className="py-24 bg-slate-900/5 dark:bg-black/40 border-y border-border/20">
             <div className="max-w-7xl mx-auto px-6 space-y-16">
                <div className="text-center space-y-4">
                   <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter font-headline">Live HTML Preview</h2>
                   <div className="h-1 w-24 bg-primary mx-auto rounded-full" />
                </div>
                
                <div className="bg-white rounded-[3rem] border-8 border-slate-900 shadow-[0_50px_100px_rgba(0,0,0,0.3)] overflow-hidden max-w-6xl mx-auto group">
                   <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-white/5">
                      <div className="flex gap-2">
                         <div className="w-3 h-3 rounded-full bg-red-500" />
                         <div className="w-3 h-3 rounded-full bg-yellow-500" />
                         <div className="w-3 h-3 rounded-full bg-green-500" />
                      </div>
                      <div className="flex-1 max-w-md mx-auto h-8 bg-white/10 rounded-lg flex items-center justify-center px-4 gap-3">
                         <Lock className="w-3 h-3 text-white/40" />
                         <span className="text-[10px] font-mono text-white/60 truncate">{meta.visitUrl || 'https://preview.apnwebworks.ca'}</span>
                      </div>
                      <div className="flex gap-4"><Monitor className="w-4 h-4 text-white/40" /><Smartphone className="w-4 h-4 text-white/40" /></div>
                   </div>
                   <div className="min-h-[600px] bg-white relative">
                      <iframe 
                        className="w-full h-full min-h-[600px] border-none"
                        srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:0;font-family:sans-serif;}</style></head><body>${meta.liveHtml}</body></html>`}
                        title="Live Preview"
                        sandbox="allow-scripts"
                      />
                   </div>
                </div>
             </div>
          </section>
        )}

        {/* KEY FEATURES GRID */}
        {meta.keyFeatures?.length > 0 && (
          <section className="py-32 px-6 max-w-7xl mx-auto space-y-20">
             <div className="text-center space-y-4">
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter font-headline">Key Features</h2>
                <p className="text-muted-foreground font-medium uppercase tracking-[0.4em] text-[10px]">CORE ARCHITECTURAL NODES</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {meta.keyFeatures.map((feat: any, idx: number) => {
                  const Icon = ICON_MAP[feat.icon] || Zap;
                  return (
                    <GlassCard key={idx} className="p-10 rounded-[3rem] border-primary/5 hover:border-primary/20 transition-all duration-700 bg-card/40 shadow-xl group/feat">
                       <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center mb-8 border border-primary/10 group-hover/feat:scale-110 group-hover/feat:bg-primary transition-all duration-500 shadow-inner">
                          <Icon className="w-7 h-7 text-primary group-hover/feat:text-white transition-colors" />
                       </div>
                       <div className="space-y-4">
                          <h4 className="text-xl font-black uppercase tracking-tight">{feat.title}</h4>
                          <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">{feat.desc}</p>
                       </div>
                    </GlassCard>
                  );
                })}
             </div>
          </section>
        )}

        {/* TECHNOLOGY MESH */}
        <section className="py-24 px-6 bg-secondary/10 border-y border-border/30">
           <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="space-y-3 text-center md:text-left">
                 <h2 className="text-3xl font-black uppercase font-headline">Technology Stack</h2>
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Technical Registry Mesh</p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                 {[...(meta.tools || []), ...(meta.customTools || [])].map((techIdOrName: string) => {
                   const tech = techStack.find((t: any) => t.id === techIdOrName);
                   const label = tech?.title || techIdOrName;
                   return (
                     <Badge key={techIdOrName} className="px-6 py-3 rounded-2xl bg-background border border-primary/10 text-primary text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-primary hover:text-white transition-all">
                        {label}
                     </Badge>
                   );
                 })}
              </div>
           </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto bg-primary text-white p-12 md:p-20 rounded-[4rem] shadow-[0_50px_100px_rgba(var(--primary),0.3)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12"><Cpu className="w-64 h-64" /></div>
              <div className="space-y-6 relative z-10 text-center md:text-left">
                 <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-tight font-headline">
                    {meta.ctaHeading || 'Have a similar project in mind?'}
                 </h2>
                 <p className="text-white/60 text-lg font-medium max-xl">
                    {meta.ctaDesc || "Let's discuss your requirements and build a solution tailored to your specific needs."}
                 </p>
              </div>
              <Link href={meta.ctaUrl || '/bookings/new'} className="relative z-10 shrink-0">
                 <button className="px-12 h-16 bg-white text-primary rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-3xl hover:bg-apn-lime transition-all duration-500 group">
                    {meta.ctaButtonLabel || 'Contact Us'} <ArrowRight className="w-4 h-4 ml-4 inline group-hover:translate-x-1.5 transition-transform" />
                 </button>
              </Link>
           </div>
        </section>

        {/* PREV/NEXT NAVIGATION */}
        <section className="pt-24 px-6 max-w-7xl mx-auto flex justify-between gap-12 border-t border-border/20">
           {prev ? (
             <Link href={`/portfolio/${prev.slug}`} className="flex flex-col gap-3 group">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 flex items-center gap-2 group-hover:text-primary group-hover:opacity-100 transition-all">
                   <ChevronLeft className="w-4 h-4" /> Previous Mission
                </span>
                <p className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{prev.title}</p>
             </Link>
           ) : <div />}

           {next ? (
             <Link href={`/portfolio/${next.slug}`} className="flex flex-col items-end gap-3 group text-right">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-40 flex items-center gap-2 group-hover:text-primary group-hover:opacity-100 transition-all">
                   Next Mission <ChevronRight className="w-4 h-4" />
                </span>
                <p className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{next.title}</p>
             </Link>
           ) : <div />}
        </section>

        <div className="mt-32 text-center opacity-30 select-none pb-12">
           <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground max-w-lg mx-auto leading-loose">
             APN-PROJECT-ID: {project.displayId} • FORENSIC DELIVERY ARTIFACT • GLOBAL BUSINESS OS REGISTRY
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
