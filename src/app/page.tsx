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
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import images from './lib/placeholder-images.json';
import { useQueryMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';
import { GlassCard, GlassNav, GlassSurface, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/types/domain';

const ICON_MAP: Record<string, any> = {
  Zap, Shield, PieChart, Layout, Globe, Smartphone, Code
};

export default function Home() {
  // Synchronize Services from Firestore Mesh
  const { data: services, loading: loadingServices } = useQueryMesh<any>(
    'services',
    [orderBy('displayOrder', 'asc')]
  );

  // Synchronize Packages from Firestore Mesh
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>(
    'packages',
    [
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // Synchronize APPROVED Reviews for Testimonials Mesh
  const { data: reviews, loading: loadingReviews } = useQueryMesh<any>(
    'reviews',
    [
      where('status', '==', 'APPROVED'),
      where('consentToPublish', '==', true)
    ]
  );

  // Synchronize PUBLISHED projects for the Partner Showcase
  // Forensic Filtering: Status must be PUBLISHED and Approval node must be Stabilized
  const { data: allProjects, loading: loadingPortfolio } = useQueryMesh<Project>(
    'projects',
    [where('isDeleted', '==', false)]
  );

  const portfolio = useMemo(() => {
    return allProjects
      .filter(p => p.status === 'PUBLISHED' && p.showcaseMetadata?.isEnabled && p.showcaseMetadata?.isApproved)
      .sort((a, b) => (a.showcaseMetadata?.displayOrder || 0) - (b.showcaseMetadata?.displayOrder || 0))
      .slice(0, 6);
  }, [allProjects]);

  // Clone portfolio for seamless continuous marquee loop
  const marqueeItems = useMemo(() => [...portfolio, ...portfolio], [portfolio]);

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary selection:text-primary-foreground relative">
      {/* Background Mesh Propagation */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* Liquid Navigation */}
      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-10">
            <Link href="/industries" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Industries</Link>
            <Link href="/systems" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Systems</Link>
            <Link href="/pricing" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Pricing</Link>
            <Link href="/team" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Team</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link 
              href="/auth/login" 
              className="hidden sm:inline-flex items-center justify-center rounded-2xl bg-secondary/50 backdrop-blur-xl border border-border/50 px-6 py-2.5 text-xs font-black uppercase tracking-widest hover:bg-secondary/80 transition-all"
            >
              Portal Entry
            </Link>
            <Link href="/bookings/new">
              <GlassButton className="px-6 py-2.5 gap-2 bg-primary text-primary-foreground border-primary shadow-primary/20">
                Launch Hub
                <ChevronRight className="w-4 h-4" />
              </GlassButton>
            </Link>
          </div>
        </div>
      </GlassNav>

      {/* Hero Mesh */}
      <section className="relative pt-48 pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.2em] text-primary animate-fade-in-up">
            <span className="relative flex h-2 w-2 mr-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Operational Intelligence Mesh V8.0
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter max-w-6xl mx-auto leading-[0.85] text-gradient">
            Accelerate Scale.<br/>Command Success.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-medium">
            APN WebWorks Business OS is the definitive integrated ecosystem for global enterprise management and mission-critical production.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <Link href="/dashboard">
              <GlassButton className="px-12 py-5 bg-primary text-primary-foreground border-primary shadow-primary/40 text-sm">
                Start Transformation
              </GlassButton>
            </Link>
            <Link href="/team">
              <GlassButton className="px-12 py-5 bg-white/10 text-foreground border-white/20 text-sm gap-3">
                The Neural Collective <Users className="w-5 h-5" />
              </GlassButton>
            </Link>
          </div>

          <div className="pt-24 max-w-6xl mx-auto px-4 relative group animate-fade-in-up">
            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-[3rem] blur-2xl opacity-50 group-hover:opacity-70 transition duration-1000"></div>
            <GlassSurface className="relative rounded-[2.5rem] p-4 bg-background/30 backdrop-blur-3xl overflow-hidden shadow-2xl">
              <Image 
                src={images["dashboard-preview"].url} 
                alt="APN OS Hub Preview" 
                width={1200} 
                height={800}
                className="w-full h-auto object-cover rounded-[2rem] scale-[1.01] group-hover:scale-110 transition-transform duration-1000"
                data-ai-hint="business analytics dashboard"
              />
            </GlassSurface>
          </div>
        </div>
      </section>

      {/* Partners Continuous Marquee */}
      {portfolio.length > 0 && (
        <section className="py-20 bg-secondary/5 border-y border-border/30 overflow-hidden relative">
          <div className="max-w-7xl mx-auto px-6 mb-12 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">
              Trusted by Global Identity Nodes
            </p>
          </div>
          
          <div className="flex relative">
            <div className="flex animate-marquee whitespace-nowrap gap-12 py-4">
              {marqueeItems.map((prj, idx) => (
                <div key={`${prj.id}-${idx}`} className="inline-block">
                  {prj.showcaseMetadata?.portfolioLink || prj.productionUrl ? (
                    <Link 
                      href={prj.showcaseMetadata?.portfolioLink || prj.productionUrl || '#'} 
                      target="_blank"
                      className="group flex items-center gap-4 px-8 py-4 bg-background/40 backdrop-blur-xl border border-border/40 rounded-2xl hover:border-primary/40 hover:bg-background/60 transition-all duration-500 shadow-lg"
                    >
                      {prj.showcaseMetadata?.clientLogo ? (
                        <div className="w-10 h-10 relative grayscale group-hover:grayscale-0 transition-all">
                          <Image 
                            src={prj.showcaseMetadata.clientLogo} 
                            alt="" 
                            width={40} 
                            height={40} 
                            className="object-contain w-full h-full"
                          />
                        </div>
                      ) : (
                        <Building2 className="w-6 h-6 text-muted-foreground/40" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase tracking-widest text-foreground/80 group-hover:text-primary transition-colors">
                          {prj.showcaseMetadata?.publicDisplayName || prj.clientName || 'Partner'}
                        </span>
                        <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                          View Node <ExternalLink className="w-2.5 h-2.5" />
                        </div>
                      </div>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-4 px-8 py-4 bg-background/20 backdrop-blur-md border border-border/20 rounded-2xl opacity-60">
                       {prj.showcaseMetadata?.clientLogo ? (
                        <Image src={prj.showcaseMetadata.clientLogo} alt="" width={32} height={32} className="grayscale object-contain" />
                      ) : (
                        <Building2 className="w-5 h-5 text-muted-foreground/20" />
                      )}
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {prj.showcaseMetadata?.publicDisplayName || prj.clientName || 'Partner'}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Gradient Overlays for smooth entry/exit */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                  <ul className="space-y-3 mb-10 flex-1">
                    {service.features?.slice(0, 3).map((feature: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-muted-foreground/80">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/services/${service.slug}`} className="pt-8 border-t border-border/10 w-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary opacity-0 group-hover:opacity-100 transition-all">
                    Deep Dive Node <ArrowRight className="w-3" />
                  </Link>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dynamic Partner Showcase Mesh */}
      {portfolio.length > 0 && (
        <section className="py-32 bg-secondary/5 border-y border-border/30 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center space-y-6 mb-24">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Global Reputation Mesh</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">High-Fidelity Portfolio</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {portfolio.map((prj) => (
                <GlassCard key={prj.id} className="group p-0 overflow-hidden border-border/40 hover:border-primary/20">
                  <div className="relative h-64 bg-secondary/20 overflow-hidden">
                    {prj.image ? (
                      <Image 
                        src={prj.image} 
                        alt={prj.title} 
                        fill 
                        className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" 
                        data-ai-hint="project showcase"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-20">
                         <Briefcase className="w-16 h-16" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                    <div className="absolute top-6 left-8 flex items-center gap-3">
                       {prj.showcaseMetadata?.clientLogo && (
                         <div className="w-12 h-12 bg-white rounded-xl p-1.5 shadow-xl border border-white/20 overflow-hidden">
                           <Image src={prj.showcaseMetadata.clientLogo} alt="" width={40} height={40} className="object-contain w-full h-full" />
                         </div>
                       )}
                    </div>
                    <div className="absolute bottom-6 left-8">
                       <Badge variant="outline" className="bg-background/80 backdrop-blur-md border-primary/20 text-primary font-black uppercase text-[8px] tracking-widest px-3">
                          Node Stabilized: {prj.displayId}
                       </Badge>
                    </div>
                  </div>
                  
                  <div className="p-10 space-y-4">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-primary/60">{prj.showcaseMetadata?.publicDisplayName || prj.clientName || 'Enterprise Partner'}</p>
                      <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{prj.title}</h3>
                    </div>
                    
                    <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-2">
                       {prj.showcaseMetadata?.tagline || prj.description}
                    </p>

                    <div className="pt-8 border-t border-border/10 flex items-center justify-between">
                       <div className="flex gap-2">
                          {prj.showcaseMetadata?.technologies?.slice(0, 2).map((tech, i) => (
                            <Badge key={i} variant="secondary" className="text-[7px] font-black uppercase px-2">{tech}</Badge>
                          ))}
                       </div>
                       {(prj.showcaseMetadata?.portfolioLink || prj.productionUrl) && (
                         <Link href={prj.showcaseMetadata?.portfolioLink || prj.productionUrl || '#'} target="_blank" className="p-2 rounded-xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all">
                            <ExternalLink className="w-4 h-4" />
                         </Link>
                       )}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>

            <div className="mt-20 text-center">
               <div className="inline-flex items-center gap-8 py-6 px-12 bg-background/50 backdrop-blur-xl rounded-[2rem] border border-border/50">
                  <div className="flex items-center gap-3">
                     <Shield className="w-5 h-5 text-green-500" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Verified Implementations</span>
                  </div>
                  <div className="w-[1px] h-4 bg-border" />
                  <div className="flex items-center gap-3">
                     <Users className="w-5 h-5 text-primary" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Global Identity Mesh</span>
                  </div>
               </div>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Reputation Mesh */}
      {reviews.length > 0 && (
        <section className="py-32 relative overflow-hidden" id="reviews">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center space-y-6 mb-24">
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">Reputation Ledger</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Forensic Validation</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.map((review: any) => (
                <GlassCard key={review.id} className="p-10 border-border/40 relative group hover:bg-primary/[0.03]">
                  <Quote className="absolute top-10 right-10 w-12 h-12 text-primary/5 group-hover:text-primary/10 transition-colors" />
                  
                  <div className="flex gap-1.5 mb-8">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("w-4 h-4", i < review.rating ? "fill-primary text-primary" : "text-muted-foreground/20")} />
                    ))}
                  </div>

                  <p className="text-lg font-medium leading-relaxed italic text-muted-foreground mb-10 line-clamp-4">
                    "{review.content}"
                  </p>

                  <div className="flex items-center gap-4 pt-8 border-t border-border/10">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary border border-primary/20 shadow-inner">
                      {review.displayName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-black text-sm">{review.displayName}</p>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-0.5">{review.companyName || 'Corporate Partner'}</p>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer Mesh */}
      <footer className="py-24 border-t border-border/30 bg-background/50 backdrop-blur-3xl relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black tracking-tighter leading-none text-xl">APN WebWorks</span>
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.4em] mt-1">Ecosystem Hub</span>
            </div>
          </div>
          
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">&copy; {new Date().getFullYear()} APN GLOBAL • FORENSIC BUSINESS OS</p>
          
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <Link href="/legal/privacy-policy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/legal/terms-and-conditions" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="/dashboard/security" className="hover:text-primary transition-colors">Security</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}