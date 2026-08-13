'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Shield, 
  Globe, 
  Zap, 
  ArrowRight, 
  Layout, 
  PieChart, 
  Users,
  Smartphone,
  Code,
  Loader2,
  ExternalLink,
  Binary,
  Database,
  Cloud,
  Layers,
  Wrench,
  Cpu,
  Target,
  Briefcase
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { HeroSection } from '@/components/sections/hero';
import { FoundersSection } from '@/components/sections/founders';
import { SystemsShowcase } from '@/components/sections/systems-showcase';
import { IndustriesShowcase } from '@/components/sections/industries-showcase';
import { RequirementsShowcase } from '@/components/sections/requirements-showcase';
import type { Project, ManagedContentNode } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Zap, Shield, PieChart, Layout, Globe, Smartphone, Code, Binary, Database, Cloud, Layers, Wrench
};

/**
 * APN WebWorks - Home Page Entry Node
 * 
 * Orchestrates the public-facing reputation mesh and technical discovery gateway.
 */
export default function Home() {
  // 1. Synchronize Systems Mesh
  const { data: systems, loading: loadingSystems } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'SYSTEM'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Synchronize Industries Mesh
  const { data: industries, loading: loadingIndustries } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'INDUSTRY'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 3. Synchronize Services Mesh
  const { data: services, loading: loadingServices } = useQueryMesh<any>(
    'services',
    [orderBy('displayOrder', 'asc')]
  );

  // 4. Synchronize Onboarding Requirements Mesh
  const { data: requirements, loading: loadingRequirements } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'REQUIREMENT'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 5. Synchronize Partner Portfolio
  const { data: allProjects } = useQueryMesh<Project>(
    'projects',
    [where('isDeleted', '==', false)]
  );

  // 6. Synchronize Technology Stack Mesh
  const { data: techStack } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'TECHNOLOGY'),
      where('status', '==', 'published'),
      where('isPublic', '==', true),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 7. Synchronize Leadership Mesh
  const { data: leadership, loading: loadingLeadership } = useQueryMesh<any>(
    'staff_members',
    [
      where('category', '==', 'leadership'),
      where('isPublic', '==', true),
      where('status', '==', 'active'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 8. Synchronize Hero Node
  const { data: heroData, loading: loadingHero } = useDocMesh<any>('managed_content', 'hero-configuration');

  // --- MARQUEE ORCHESTRATION KERNEL ---
  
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

  const techMarquee = useMemo(() => {
    if (techStack.length === 0) return { tRow1: [], tRow2: [] };
    const midpoint = Math.ceil(techStack.length / 2);
    const s1 = techStack.slice(0, midpoint);
    const s2 = techStack.slice(midpoint);
    return {
      tRow1: [...s1, ...s1, ...s1],
      tRow2: [...s2, ...s2, ...s2]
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
    <PublicLayoutShell>
      {loadingHero ? (
        <section className="h-[90vh] flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </section>
      ) : (
        <HeroSection data={heroData as any} />
      )}

      {techStack.length > 0 && (
        <section className="py-24 space-y-10 overflow-hidden relative">
          <div className="absolute inset-0 -z-10 bg-primary/[0.02]" />
          <div className="max-w-7xl mx-auto px-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.3em] mb-4">
               <Binary className="w-3 h-3" /> Technical Discovery Mesh
            </div>
            <h2 className="text-4xl font-black tracking-tighter">Engineered for Scale.</h2>
            <p className="text-muted-foreground font-medium mt-2 max-w-xl">Our forensic technology selection is designed for planetary operational stability.</p>
          </div>

          <div className="flex flex-col gap-8 relative">
            <div className="flex relative overflow-hidden h-28 group">
              <div className="flex animate-marquee whitespace-nowrap gap-8 py-2 px-8 w-max items-center group-hover:[animation-play-state:paused] transition-all">
                {techMarquee.tRow1.map((tech, idx) => (
                  <div key={`${tech.id}-t1-${idx}`} className="inline-block shrink-0">
                    <Link href={tech.websiteUrl || '#'} target="_blank" className="group/tech flex items-center gap-5 px-10 py-5 bg-background/40 backdrop-blur-xl border border-border/40 rounded-[1.5rem] hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-2xl shadow-primary/5">
                      <div className="w-10 h-10 relative grayscale group-hover/tech:grayscale-0 transition-all duration-700 p-1 flex items-center justify-center">
                        {tech.image ? (
                          <Image src={tech.image} alt="" width={40} height={40} className="object-contain max-h-full" />
                        ) : (
                          <Binary className="w-full h-full text-primary/40" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest leading-none mb-1">{tech.title}</span>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary/60">{tech.toolCategory}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex relative overflow-hidden h-28 group">
              <div className="flex animate-marquee-reverse whitespace-nowrap gap-8 py-2 px-8 w-max items-center group-hover:[animation-play-state:paused] transition-all">
                {techMarquee.tRow2.map((tech, idx) => (
                  <div key={`${tech.id}-t2-${idx}`} className="inline-block shrink-0">
                    <Link href={tech.websiteUrl || '#'} target="_blank" className="group/tech flex items-center gap-5 px-10 py-5 bg-background/40 backdrop-blur-xl border border-border/40 rounded-[1.5rem] hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-2xl shadow-primary/5">
                      <div className="w-10 h-10 relative grayscale group-hover/tech:grayscale-0 transition-all duration-700 p-1 flex items-center justify-center">
                        {tech.image ? (
                          <Image src={tech.image} alt="" width={40} height={40} className="object-contain max-h-full" />
                        ) : (
                          <Binary className="w-full h-full text-primary/40" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest leading-none mb-1">{tech.title}</span>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary/60">{tech.toolCategory}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-48 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          </div>
        </section>
      )}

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
                    <Link href={getPortfolioLink(prj)} target={prj.showcaseMetadata?.linkType === 'COMPLETION_REPORT' ? '_self' : '_blank'} className="group flex items-center gap-6 px-10 py-6 bg-background/40 backdrop-blur-xl border border-border/40 rounded-3xl hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-lg">
                      <div className="w-12 h-12 relative grayscale group-hover:grayscale-0 transition-all duration-700">
                        {prj.showcaseMetadata?.clientLogo && (
                          <Image src={prj.showcaseMetadata.clientLogo} alt="" width={48} height={48} className="object-contain w-full h-full" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">{prj.showcaseMetadata?.publicDisplayName || prj.clientName}</span>
                        <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover:opacity-100 transition-opacity">View Study <ExternalLink className="w-2.5 h-2.5" /></div>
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
                    <Link href={getPortfolioLink(prj)} target={prj.showcaseMetadata?.linkType === 'COMPLETION_REPORT' ? '_self' : '_blank'} className="group flex items-center gap-6 px-10 py-6 bg-background/40 backdrop-blur-xl border border-border/40 rounded-3xl hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-lg">
                      <div className="w-12 h-12 relative grayscale group-hover:grayscale-0 transition-all duration-700">
                        {prj.showcaseMetadata?.clientLogo && (
                          <Image src={prj.showcaseMetadata.clientLogo} alt="" width={48} height={48} className="object-contain w-full h-full" />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">{prj.showcaseMetadata?.publicDisplayName || prj.clientName}</span>
                        <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover:opacity-100 transition-opacity">View Study <ExternalLink className="w-2.5 h-2.5" /></div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {loadingSystems ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <SystemsShowcase systems={systems} />
      )}

      {loadingIndustries ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <IndustriesShowcase industries={industries} />
      )}

      {loadingRequirements ? (
        <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : (
        <RequirementsShowcase requirements={requirements} />
      )}

      <section className="py-32 relative" id="solutions">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div className="space-y-4">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Core Infrastructure</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">The Liquid Registry</p>
            </div>
            <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">Every module is a forensicially synchronized node in your corporate digital nervous system.</p>
          </div>
          {loadingServices ? (
            <div className="flex items-center justify-center py-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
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
                  <Link href={`/services/${service.slug}`} className="pt-8 border-t border-border/10 w-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-0 group-hover:opacity-100 transition-all">Deep Dive Node <ArrowRight className="w-3" /></Link>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </section>

      <FoundersSection founders={leadership} loading={loadingLeadership} />
    </PublicLayoutShell>
  );
}
