'use client';

import React, { useMemo, useState } from 'react';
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
  ArrowUpRight,
  Loader2,
  ShieldCheck,
  Zap,
  Target,
  LayoutGrid,
  FileText,
  Users,
  Star,
  Monitor,
  Smartphone,
  Search,
  List,
  CheckCircle2,
  Cpu,
  MousePointer2,
  TrendingUp,
  MessageSquare,
  Quote,
  Box,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import type { Project, ManagedContentNode } from '@/types/domain';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Portfolio Registry - DYNAMIC REGISTRY SYNC v16.0
 * 
 * Clinical viewport synchronized with 'portfolio-configuration' and 'PORTFOLIO' nodes.
 * Orchestrates public showcase of curated production missions.
 */

const ICON_MAP: Record<string, any> = {
  Briefcase, Users, Star, Globe, Zap, Target, ShieldCheck
};

const CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'WEBSITE', label: 'Websites' },
  { id: 'ECOMMERCE', label: 'E-Commerce' },
  { id: 'ERP', label: 'ERP Systems' },
  { id: 'CRM', label: 'CRM' },
  { id: 'MOBILE', label: 'Mobile Apps' },
  { id: 'AI', label: 'AI & Automation' },
  { id: 'CUSTOM', label: 'Custom Systems' }
];

export default function PortfolioPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'portfolio-configuration');

  // REGISTRY HANDSHAKE: Curation layer
  const { data: portfolioNodes, loading: loadingPortfolio } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'PORTFOLIO'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // MISSION REGISTRY: Base details
  const { data: dbProjects } = useQueryMesh<Project>('projects', [where('isDeleted', '==', false)]);

  const hero = config?.portfolioHero || {
    badge: "OUR PORTFOLIO",
    title: "Finished Projects.<br/><span className=\"text-apn-cyan\">Real Impact.</span>",
    subtitle: "A gallery of successful projects and digital solutions built for our partners across various industries.",
    handwritten: "From Concept to Reality",
    bgImage: images['dashboard-preview'].url
  };

  const stats = config?.portfolioStats || [
    { label: 'Projects Completed', value: '100+', icon: 'Briefcase', color: 'text-blue-600' },
    { label: 'Happy Clients', value: '50+', icon: 'Users', color: 'text-primary' },
    { label: 'Industries Served', value: '15+', icon: 'Star', color: 'text-green-500' },
    { label: 'Client Satisfaction', value: '98%', icon: 'Globe', color: 'text-apn-cyan' },
  ];

  const caseStudy = config?.featuredCaseStudy || {
    title: 'From Local Store to Global Brand',
    subtitle: 'See how we transformed MG Jewels with a modern e-commerce platform, increasing sales and customer engagement worldwide.',
    image: images['partner-ganesha'].url,
    stats: [
      { label: 'Increased Sales', value: '+280%' },
      { label: 'More Traffic', value: '3.5x' },
      { label: 'Retention', value: '60%' }
    ],
    testimonial: {
      quote: "Professional, creative and always supportive! The technical mesh established by APN WebWorks changed our business trajectory.",
      name: 'Neeraj G.',
      role: 'Founder, MG Jewels',
      photo: 'https://picsum.photos/seed/person/200/200'
    }
  };

  const filteredPortfolio = useMemo(() => {
    return portfolioNodes.filter(node => {
      const project = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
      const matchesSearch = `${node.title} ${node.description} ${project?.title || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || node.metadata?.portfolioCategory === activeCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [portfolioNodes, dbProjects, searchQuery, activeCategory]);

  const isLoading = loadingConfig || loadingPortfolio;

  if (isLoading && portfolioNodes.length === 0) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Portfolio Mesh...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HIGH-FIDELITY HERO */}
        <section className="relative pt-32 pb-12 overflow-hidden bg-[#051426] dark:bg-black">
          <div className="absolute inset-0 -z-10 opacity-30">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-black text-apn-lime uppercase tracking-[0.4em]">
                 {hero.badge}
              </div>
              <div className="space-y-4">
                 <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-[0.95]" dangerouslySetInnerHTML={{ __html: hero.title }} />
                 <p className="text-lg text-white/60 font-medium max-xl leading-relaxed">
                   {hero.subtitle}
                 </p>
              </div>
              <div className="flex flex-wrap gap-4">
                 <Link href="/bookings/new">
                   <button className="px-8 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-full flex items-center justify-center gap-4 shadow-2xl hover:-translate-y-1 transition-all">
                      Start Your Project <ArrowRight className="w-4 h-4" />
                   </button>
                 </Link>
                 <Link href="/pricing">
                   <GlassButton className="px-8 h-14 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-full border-white/20 gap-3">
                      <Star className="w-4 h-4" /> Get a Custom Quote
                   </GlassButton>
                 </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-end">
               <div className="absolute -left-20 top-1/2 -translate-y-1/2 transform -rotate-12 z-20">
                  <p className="font-headline italic text-4xl text-white/30 whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    {hero.handwritten}
                  </p>
               </div>
               <div className="relative w-full aspect-[4/3] bg-gray-900 rounded-[2rem] border-4 border-gray-800 shadow-3xl overflow-hidden group">
                  <Image src={hero.bgImage || images['dashboard-preview'].url} alt="" fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center gap-2">
                     <p className="text-xl font-headline italic text-white/90">Your Success</p>
                     <p className="text-2xl font-black text-white uppercase tracking-tighter border-t border-white/20 pt-2">Our Priority</p>
                  </div>
                  <div className="absolute bottom-4 right-4"><Cpu className="w-6 h-6 text-apn-cyan" /></div>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: TACTICAL STATS BAR */}
        <section className="bg-background py-8 border-b border-border/40 relative z-20">
           <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat: any, i: number) => {
                const Icon = ICON_MAP[stat.icon] || Briefcase;
                return (
                  <div key={i} className="flex items-center gap-4 group justify-center lg:justify-start">
                    <div className={cn("w-12 h-12 rounded-2xl bg-secondary/5 border border-border/50 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform")}>
                        <Icon className={cn("w-6 h-6", stat.color)} />
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-2xl font-black tracking-tighter leading-none">{stat.value}</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
           </div>
        </section>

        {/* PHASE 3: FILTER MESH */}
        <section className="py-8 bg-secondary/5 border-b border-border/30 sticky top-20 z-40 backdrop-blur-md">
           <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                 {CATEGORIES.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={cn(
                        "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeCategory === cat.id ? "bg-primary text-white shadow-xl" : "bg-white/50 dark:bg-white/5 border border-border/40 text-muted-foreground hover:bg-secondary/50"
                      )}
                    >
                      {cat.label}
                    </button>
                 ))}
              </div>
              <div className="flex items-center gap-4 w-full lg:w-auto">
                 <div className="relative flex-1 lg:w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
                    <Input placeholder="Search showcase..." className="pl-10 h-11 rounded-xl bg-background border-border/50 text-[11px] font-bold" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                 </div>
              </div>
           </div>
        </section>

        {/* PHASE 4: DYNAMIC PORTFOLIO GRID */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              {filteredPortfolio.length === 0 ? (
                <div className="col-span-full py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                   <Box className="w-12 h-12 mx-auto mb-4" />
                   <p className="text-sm font-black uppercase tracking-widest">No showcase nodes resolved</p>
                </div>
              ) : filteredPortfolio.map((node: any, idx) => {
                const baseProject = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
                const displayImage = node.image || baseProject?.image;
                const displayTitle = node.title || baseProject?.title || 'Mission Node';
                const displayDesc = node.description || baseProject?.description;

                return (
                  <motion.div
                    key={node.id}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05, duration: 0.6 }}
                  >
                    <GlassCard className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/40 hover:-translate-y-1 transition-all duration-700 rounded-[2rem] bg-card/60 shadow-xl group min-h-[220px]">
                       <div className="relative w-full sm:w-[35%] h-48 sm:h-auto bg-secondary/50 overflow-hidden shrink-0 border-r border-border/10">
                          {displayImage ? <Image src={displayImage} alt={displayTitle} fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized /> : <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5"><Briefcase className="w-12 h-12" /></div>}
                          <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                       </div>

                       <div className="p-8 flex-1 flex flex-col justify-between">
                          <div className="space-y-4">
                             <div className="flex justify-between items-start">
                                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] font-black uppercase px-2.5 h-6">{node.metadata?.tagline || 'Technical Protocol'}</Badge>
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                                   <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                   <span className="text-[8px] font-black text-green-600 uppercase tracking-tighter">Live Deployment</span>
                                </div>
                             </div>
                             <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-tight font-headline">{displayTitle}</h3>
                             <p className="text-xs font-medium text-muted-foreground leading-relaxed line-clamp-3">{displayDesc}</p>
                          </div>

                          <div className="pt-6 mt-6 border-t border-border/10 flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                {(node.metadata?.technologies || baseProject?.showcaseMetadata?.technologies || []).slice(0, 4).map((tech: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-[7px] font-bold h-5 px-2 uppercase opacity-60">{tech}</Badge>
                                ))}
                             </div>
                             <div className="flex gap-3">
                                {(node.metadata?.liveUrl || baseProject?.productionUrl) && (
                                  <a href={node.metadata?.liveUrl || baseProject?.productionUrl} target="_blank" rel="noopener noreferrer">
                                    <Button variant="ghost" size="sm" className="h-10 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all shadow-sm">
                                       Live <ArrowUpRight className="w-3.5 h-3.5" />
                                    </Button>
                                  </a>
                                )}
                                <Link href={node.metadata?.caseStudyUrl || `/services`}>
                                  <Button variant="outline" size="sm" className="h-10 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest border-border/50 group-hover:border-primary/30 shadow-sm">
                                     Details <ChevronRight className="w-3.5 h-3.5" />
                                  </Button>
                                </Link>
                             </div>
                          </div>
                       </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
           </div>
        </section>

        {/* PHASE 5: DYNAMIC CASE STUDY */}
        <section className="py-8 px-6">
           <div className="max-w-7xl mx-auto">
              <Card className="bg-[#051426] border-none rounded-[2.5rem] overflow-hidden shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] relative">
                 <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-apn-cyan/20 to-transparent pointer-events-none" />
                 
                 <div className="grid grid-cols-1 lg:grid-cols-2 items-center relative z-10">
                    <div className="p-8 md:p-16 space-y-8">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-apn-lime">FEATURED CASE STUDY</p>
                          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none font-headline">
                            {caseStudy.title}
                          </h2>
                          <p className="text-white/60 font-medium text-lg leading-relaxed max-w-lg">
                            {caseStudy.subtitle}
                          </p>
                       </div>

                       <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
                          {caseStudy.stats.map((s: any, i: number) => (
                            <div key={i}>
                               <p className="text-3xl font-black text-apn-lime tracking-tighter">{s.value}</p>
                               <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mt-1 leading-tight">{s.label}</p>
                            </div>
                          ))}
                       </div>

                       <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                          <Link href="/bookings/new">
                             <button className="w-full sm:w-auto px-10 h-14 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full flex items-center justify-center gap-4 hover:bg-apn-lime transition-all duration-500 shadow-2xl">
                                View Full Narrative <ArrowRight className="w-4 h-4" />
                             </button>
                          </Link>
                          
                          <div className="flex items-center gap-4 group">
                             <Avatar className="h-12 w-12 border-2 border-white/20">
                                <AvatarImage src={caseStudy.testimonial.photo} className="object-cover" />
                                <AvatarFallback className="bg-white/10 text-white font-black text-sm">CS</AvatarFallback>
                             </Avatar>
                             <div className="text-left">
                                <p className="text-[10px] font-black text-white uppercase tracking-widest">{caseStudy.testimonial.name}</p>
                                <p className="text-[8px] font-bold text-white/40 uppercase">{caseStudy.testimonial.role}</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="relative h-full min-h-[400px] overflow-hidden hidden lg:block">
                       {caseStudy.image && <Image src={caseStudy.image} alt="" fill className="object-cover opacity-80" unoptimized />}
                       <div className="absolute inset-0 bg-gradient-to-r from-[#051426] via-transparent to-transparent" />
                       
                       <div className="absolute bottom-12 right-12 p-8 glass-card border-white/20 rounded-[2.5rem] max-w-sm backdrop-blur-3xl shadow-3xl">
                          <Quote className="w-10 h-10 text-apn-lime mb-4 opacity-50" />
                          <p className="text-white font-bold italic leading-relaxed text-sm">
                            "{caseStudy.testimonial.quote}"
                          </p>
                       </div>
                    </div>
                 </div>
              </Card>
           </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-20 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em]">
             APN-PORTFOLIO-STABILIZED • GLOBAL DELIVERY MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}

function Quote({ className }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 5-2 8-5 8" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 5-2 8-5 8" />
    </svg>
  );
}
