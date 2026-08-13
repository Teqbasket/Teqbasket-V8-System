'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ChevronRight, 
  Shield, 
  Globe, 
  Zap, 
  Cpu, 
  ArrowRight, 
  Layout, 
  PieChart, 
  Users,
  Smartphone,
  Code,
  Loader2,
  CheckCircle2,
  Star,
  Quote,
  Briefcase,
  Building2,
  ExternalLink,
  Binary,
  Database,
  Cloud,
  Layers,
  Wrench,
  Boxes
} from 'lucide-react';
import { cn } from '@/lib/utils';
import images from './lib/placeholder-images.json';
import { useQueryMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { GlassCard, GlassNav, GlassSurface, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { Project, ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Zap, Shield, PieChart, Layout, Globe, Smartphone, Code, Binary, Database, Cloud, Layers, Wrench
};

export default function Home() {
  // 1. Synchronize Services Mesh
  const { data: services, loading: loadingServices } = useQueryMesh<any>(
    'services',
    [orderBy('displayOrder', 'asc')]
  );

  // 2. Synchronize Partner Portfolio
  const { data: allProjects, loading: loadingPortfolio } = useQueryMesh<Project>(
    'projects',
    [where('isDeleted', '==', false)]
  );

  // 3. Synchronize Technology Stack Mesh
  const { data: techStack, loading: loadingTech } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isPublic', '==', true),
      orderBy('displayOrder', 'asc')
    ]
  );

  // --- MARQUEE ORCHESTRATION KERNEL ---
  
  // Partner Marquee Logic
  const partnerMarquee = useMemo(() => {
    const portfolio = allProjects
      .filter(p => 
        p.status === 'PUBLISHED' && 
        p.showcaseMetadata?.isEnabled === true && 
        p.showcaseMetadata?.isApproved === true &&
        !!p.showcaseMetadata?.clientLogo
      )
      .sort((a, b) => (a.showcaseMetadata?.displayOrder || 0) - (b.showcaseMetadata?.displayOrder || 0));

    if (portfolio.length === 0) return { pRow1: [], pRow2: [] };
    const midpoint = Math.ceil(portfolio.length / 2);
    const s1 = portfolio.length < 4 ? portfolio : portfolio.slice(0, midpoint);
    const s2 = portfolio.length < 4 ? portfolio : portfolio.slice(midpoint);
    return {
      pRow1: [...s1, ...s1, ...s1, ...s1],
      pRow2: [...s2, ...s2, ...s2, ...s2]
    };
  }, [allProjects]);

  // Technology Marquee Logic
  const techMarquee = useMemo(() => {
    if (techStack.length === 0) return { tRow1: [], tRow2: [] };
    const midpoint = Math.ceil(techStack.length / 2);
    const s1 = techStack.length < 6 ? techStack : techStack.slice(0, midpoint);
    const s2 = techStack.length < 6 ? techStack : techStack.slice(midpoint);
    return {
      tRow1: [...s1, ...s1, ...s1, ...s1],
      tRow2: [...s2, ...s2, ...s2, ...s2]
    };
  }, [techStack]);

  const getPortfolioLink = (prj: Project) => {
    if (!prj.showcaseMetadata) return prj.productionUrl || '#';
    switch (prj.showcaseMetadata.linkType) {
      case 'PRODUCTION_URL': return prj.productionUrl || '#';
      case 'COMPLETION_REPORT': return `/dashboard/projects/${prj.id}/report`;
      case 'CUSTOM': return prj.showcaseMetadata.portfolioLink || '#';
      default: return prj.showcaseMetadata.portfolioLink || prj.productionUrl || '#';
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary selection:text-primary-foreground relative">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            <Link href="/industries" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Industries</Link>
            <Link href="/systems" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Systems</Link>
            <Link href="/pricing" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
            <Link href="/team" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Team</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary shadow-primary/20 text-xs">
                Launch Hub
                <ChevronRight className="w-4 h-4 ml-2" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </GlassNav>

      <section className="relative pt-48 pb-12 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.2em] text-primary animate-fade-in-up">
            Operational Intelligence Mesh V8.0
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter max-w-6xl mx-auto leading-[0.85] text-gradient">
            Accelerate Scale.<br/>Command Success.
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-medium">
            The definitive integrated ecosystem for global enterprise management and mission-critical production.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <Link href="/dashboard">
              <GlassButton className="px-12 py-5 bg-primary text-primary-foreground border-primary shadow-primary/40 text-sm">
                Initialize Protocol
              </GlassButton>
            </Link>
            <Link href="/team">
              <GlassButton className="px-12 py-5 bg-white/5 text-foreground border-white/10 text-sm gap-3">
                The Collective <Users className="w-5 h-5" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </section>

      {/* 1. Technology Stack Propagation Mesh */}
      {techMarquee.tRow1.length > 0 && (
        <section className="py-24 space-y-10 overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-2">Technical Discovery Mesh</p>
            <h2 className="text-3xl font-black tracking-tight">Our Core Tech Stack</h2>
          </div>

          <div className="flex flex-col gap-6 relative">
            <div className="flex relative overflow-hidden h-24">
              <div className="flex animate-marquee whitespace-nowrap gap-6 py-2 px-6 w-max items-center">
                {techMarquee.tRow1.map((tech, idx) => (
                  <div key={`${tech.id}-t1-${idx}`} className="inline-block shrink-0">
                    <Link 
                      href={tech.websiteUrl || '#'} 
                      target="_blank"
                      className="group flex items-center gap-4 px-8 py-4 bg-background/40 backdrop-blur-xl border border-border/40 rounded-2xl hover:border-primary/40 transition-all duration-500 shadow-xl"
                    >
                      <div className="w-10 h-10 relative grayscale group-hover:grayscale-0 transition-all duration-700 p-1">
                        {tech.image ? (
                          <Image src={tech.image} alt="" width={40} height={40} className="object-contain" />
                        ) : (
                          <Binary className="w-full h-full text-primary/40" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest">{tech.title}</span>
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] text-primary/60">{tech.toolCategory}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex relative overflow-hidden h-24">
              <div className="flex animate-marquee-reverse whitespace-nowrap gap-6 py-2 px-6 w-max items-center">
                {techMarquee.tRow2.map((tech, idx) => (
                  <div key={`${tech.id}-t2-${idx}`} className="inline-block shrink-0">
                    <Link 
                      href={tech.websiteUrl || '#'} 
                      target="_blank"
                      className="group flex items-center gap-4 px-8 py-4 bg-background/40 backdrop-blur-xl border border-border/40 rounded-2xl hover:border-primary/40 transition-all duration-500 shadow-xl"
                    >
                      <div className="w-10 h-10 relative grayscale group-hover:grayscale-0 transition-all duration-700 p-1">
                        {tech.image ? (
                          <Image src={tech.image} alt="" width={40} height={40} className="object-contain" />
                        ) : (
                          <Binary className="w-full h-full text-primary/40" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest">{tech.title}</span>
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] text-primary/60">{tech.toolCategory}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Partner Reputation Marquee Mesh */}
      {partnerMarquee.pRow1.length > 0 && (
        <section className="py-24 bg-secondary/5 border-y border-border/30 overflow-hidden relative space-y-12">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
              Trusted by Permitted Global Identity Nodes
            </p>
          </div>
          
          <div className="flex flex-col gap-8">
            <div className="flex relative overflow-hidden">
              <div className="flex animate-marquee whitespace-nowrap gap-10 py-2 px-6 w-max">
                {partnerMarquee.pRow1.map((prj, idx) => (
                  <div key={`${prj.id}-p1-${idx}`} className="inline-block shrink-0">
                    <Link 
                      href={getPortfolioLink(prj)} 
                      target={prj.showcaseMetadata?.linkType === 'COMPLETION_REPORT' ? '_self' : '_blank'}
                      className="group flex items-center gap-6 px-10 py-6 bg-background/40 backdrop-blur-xl border border-border/40 rounded-3xl hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-lg"
                    >
                      <div className="w-12 h-12 relative grayscale group-hover:grayscale-0 transition-all duration-700">
                        {prj.showcaseMetadata?.clientLogo && (
                          <Image src={prj.showcaseMetadata.clientLogo} alt="" width={48} height={48} className="object-contain w-full h-full" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">
                          {prj.showcaseMetadata?.publicDisplayName || prj.clientName}
                        </span>
                        <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                          View Study <ExternalLink className="w-2.5 h-2.5" />
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex relative overflow-hidden">
              <div className="flex animate-marquee-reverse whitespace-nowrap gap-10 py-2 px-6 w-max">
                {partnerMarquee.pRow2.map((prj, idx) => (
                  <div key={`${prj.id}-p2-${idx}`} className="inline-block shrink-0">
                    <Link 
                      href={getPortfolioLink(prj)} 
                      target={prj.showcaseMetadata?.linkType === 'COMPLETION_REPORT' ? '_self' : '_blank'}
                      className="group flex items-center gap-6 px-10 py-6 bg-background/40 backdrop-blur-xl border border-border/40 rounded-3xl hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-lg"
                    >
                      <div className="w-12 h-12 relative grayscale group-hover:grayscale-0 transition-all duration-700">
                        {prj.showcaseMetadata?.clientLogo && (
                          <Image src={prj.showcaseMetadata.clientLogo} alt="" width={48} height={48} className="object-contain w-full h-full" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">
                          {prj.showcaseMetadata?.publicDisplayName || prj.clientName}
                        </span>
                        <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                          View Study <ExternalLink className="w-2.5 h-2.5" />
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Feature Mesh Grid */}
      <section className="py-32 relative" id="solutions">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div className="space-y-4">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Core Infrastructure</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">The Liquid Registry</p>
            </div>
            <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
              Every module is a forensicially synchronized node in your corporate digital nervous system.
            </p>
          </div>

          {loadingServices ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {services.map((service: any) => (
                <GlassCard key={service.id} className="group p-10 flex flex-col items-start border-primary/5 hover:border-primary/20">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-10 bg-primary/5 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    {(() => {
                      const IconComp = ICON_MAP[service.icon] || Zap;
                      return <IconComp className="w-8 h-8 text-primary" />;
                    })()}
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight">{service.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium mb-8 line-clamp-3">{service.description}</p>
                  <Link href={`/services/${service.slug}`} className="pt-8 border-t border-border/10 w-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-0 group-hover:opacity-100 transition-all">
                    Deep Dive Node <ArrowRight className="w-3" />
                  </Link>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="py-24 border-t border-border/30 bg-background/50 backdrop-blur-3xl relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black tracking-tighter leading-none text-xl">APN WebWorks</span>
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.4em] mt-1">Ecosystem Hub</span>
            </div>
          </Link>
          
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">&copy; {new Date().getFullYear()} APN GLOBAL • FORENSIC BUSINESS OS</p>
          
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <Link href="/legal/privacy-policy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/legal/terms-and-conditions" className="hover:text-primary transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
