'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  Star, 
  Globe, 
  ChevronRight, 
  ArrowUpRight,
  Search,
  LayoutGrid,
  ShieldCheck,
  Cpu,
  Box,
  Target,
  Zap,
  Layout,
  MessageSquare,
  Smartphone,
  BarChart3,
  Monitor,
  Cloud,
  ShoppingCart,
  Palette,
  RefreshCcw,
  Megaphone,
  Layers,
  FileText,
  Code,
  Binary,
  Settings,
  Settings2,
  Database
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import images from '@/app/lib/placeholder-images.json';

const ICON_MAP: Record<string, any> = {
  Briefcase, Users: Star, Star, Globe, Zap, Target, ShieldCheck, 
  Web: Globe, Dashboard: LayoutGrid, Management: Settings2,
  Code, Binary, Cpu, Layers, Database, Monitor, Smartphone,
  BarChart3, Cloud, ShoppingCart, Palette, RefreshCcw, Megaphone,
  MessageSquare, FileText, Layout, Box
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

interface PortfolioHubClientProps {
  initialConfig: any;
  initialNodes: any[];
  initialProjects: any[];
}

export function PortfolioHubClient({ initialConfig, initialNodes, initialProjects }: PortfolioHubClientProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const config = initialConfig || {};
  const portfolioNodes = initialNodes || [];
  const dbProjects = initialProjects || [];

  const hero = config.portfolioHero || {
    badge: "OUR PORTFOLIO",
    title: "Finished Projects.<br/><span className=\"text-apn-cyan\">Real Impact.</span>",
    subtitle: "A gallery of successful projects and digital solutions built for our partners.",
    handwritten: "From Concept to Reality",
    bgImage: images['dashboard-preview'].url
  };

  const stats = config.portfolioStats || [
    { label: 'Projects Completed', value: '100+', icon: 'Briefcase', color: 'text-blue-600' },
    { label: 'Happy Clients', value: '50+', icon: 'Star', color: 'text-primary' },
    { label: 'Industries Served', value: '15+', icon: 'Star', color: 'text-green-500' },
    { label: 'Client Satisfaction', value: '98%', icon: 'Globe', color: 'text-apn-cyan' },
  ];

  const caseStudy = config.featuredCaseStudy || {
    title: 'Transforming Business Tiers',
    subtitle: 'See how we project technical solutions for global brands.',
    image: images['partner-ganesha'].url,
    stats: [
      { label: 'Growth', value: '+280%' },
      { label: 'Traffic', value: '3.5x' },
      { label: 'Retention', value: '60%' }
    ],
    testimonial: {
      quote: "The technical mesh established by APN WebWorks changed our business trajectory.",
      name: 'Executive Partner',
      role: 'Founder',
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

  return (
    <main className="flex flex-col bg-background">
      {/* PHASE 1: HERO */}
      <section className="relative pt-32 pb-12 overflow-hidden bg-[#051426] dark:bg-black">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-black text-apn-lime uppercase tracking-[0.4em]">
               {hero.badge}
            </div>
            <div className="space-y-4">
               <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-[0.95]" dangerouslySetInnerHTML={{ __html: hero.title }} />
               <p className="text-lg text-white/60 font-medium max-xl leading-relaxed">{hero.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-4">
               <Link href="/bookings/new">
                 <button className="px-8 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-full flex items-center justify-center gap-4 shadow-2xl hover:-translate-y-1 transition-all">
                    Start Your Project <ArrowRight className="w-4 h-4" />
                 </button>
               </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative hidden lg:flex flex-col items-end">
             <div className="relative w-full aspect-[4/3] bg-gray-900 rounded-[2rem] border-4 border-gray-800 shadow-3xl overflow-hidden">
                <Image src={hero.bgImage} alt="" fill className="object-cover opacity-60" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                <div className="absolute bottom-4 right-4"><Cpu className="w-6 h-6 text-apn-cyan" /></div>
             </div>
          </div>
        </div>
      </section>

      {/* PHASE 2: STATS */}
      <section className="bg-background py-8 border-b border-border/40 relative z-20">
         <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat: any, i: number) => {
              const Icon = ICON_MAP[stat.icon] || Briefcase;
              return (
                <div key={i} className="flex items-center gap-4 group justify-center lg:justify-start">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/5 border border-border/50 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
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

      {/* PHASE 3: FILTERS */}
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
            <div className="relative w-full lg:max-w-md">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
               <Input placeholder="Search showcase..." className="pl-10 h-11 rounded-xl bg-background border-border/50 text-[11px] font-bold" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
         </div>
      </section>

      {/* PHASE 4: HIGH-FIDELITY PROJECT GRID */}
      <section className="py-12 px-6">
         <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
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
              const meta = node.metadata || {};

              return (
                <motion.div key={node.id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <GlassCard className="p-0 overflow-hidden flex flex-col h-full border-border/40 hover:border-primary/40 transition-all duration-700 rounded-[3rem] bg-card/60 shadow-xl group">
                     
                     <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
                        {/* 🖼️ Visual Node: Item Focus */}
                        <div className="relative w-full aspect-video lg:aspect-auto h-full overflow-hidden bg-secondary/10 flex items-center justify-center p-8 lg:p-12">
                           <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 to-transparent" />
                           <div className="relative w-full h-full shadow-2xl transition-transform duration-700 group-hover:scale-105 rounded-xl overflow-hidden border border-border/30">
                              {displayImage ? (
                                <Image src={displayImage} alt={displayTitle} fill className="object-cover" unoptimized />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                   <Briefcase className="w-20 h-20" />
                                </div>
                              )}
                           </div>
                        </div>

                        {/* 📝 Information Mesh */}
                        <div className="p-8 lg:p-12 flex flex-col h-full bg-background/40 backdrop-blur-xl border-l border-border/10">
                           <div className="flex-1 space-y-6">
                              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1 h-7">
                                {meta.tagline || 'TECHNICAL PROTOCOL'}
                              </Badge>

                              <h3 className="text-3xl lg:text-4xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-[0.9] font-headline">
                                {displayTitle}
                              </h3>

                              <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-3 opacity-90">
                                {displayDesc}
                              </p>

                              {/* PROJECT DETAILS TABLE */}
                              <div className="pt-6 border-t border-border/10 space-y-4">
                                 <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 mb-4">Project Details</h4>
                                 
                                 <div className="space-y-3">
                                    <div className="flex items-center gap-6">
                                       <span className="text-[10px] font-black uppercase text-muted-foreground w-16 bg-secondary/20 px-2 py-1 rounded-md text-center">Type</span>
                                       <span className="text-xs font-bold text-foreground/80">{meta.projectType || 'Software Mesh'}</span>
                                    </div>
                                    <div className="flex items-center gap-6">
                                       <span className="text-[10px] font-black uppercase text-muted-foreground w-16 bg-secondary/20 px-2 py-1 rounded-md text-center">Focus</span>
                                       <span className="text-xs font-bold text-foreground/80">{meta.projectFocus || 'Enterprise OS'}</span>
                                    </div>
                                 </div>
                              </div>

                              {/* TAG RIBBON with Icons */}
                              <div className="pt-6 flex flex-wrap gap-2">
                                 {(meta.tags || []).map((tag: string) => (
                                    <Badge key={tag} variant="secondary" className="bg-secondary/10 text-foreground border border-border/40 text-[8px] font-black uppercase tracking-widest gap-2 h-7 px-3">
                                       {ICON_MAP[tag] && React.createElement(ICON_MAP[tag], { className: "w-3 h-3 text-primary/60" })}
                                       {tag}
                                    </Badge>
                                 ))}
                              </div>
                           </div>

                           <div className="pt-10 mt-auto">
                              {(meta.liveUrl || baseProject?.productionUrl) && (
                                <a href={meta.liveUrl || baseProject?.productionUrl} target="_blank" className="block w-full">
                                  <Button className="w-full h-14 rounded-2xl gap-3 font-black uppercase text-[10px] tracking-[0.2em] shadow-xl bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all group/btn">
                                     View Project <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                                  </Button>
                                </a>
                              )}
                           </div>
                        </div>
                     </div>
                  </GlassCard>
                </motion.div>
              );
            })}
         </div>
      </section>

      {/* PHASE 5: FEATURED CASE STUDY */}
      <section className="py-8 px-6">
         <div className="max-w-7xl mx-auto">
            <Card className="bg-[#051426] border-none rounded-[2.5rem] overflow-hidden shadow-3xl relative">
               <div className="grid grid-cols-1 lg:grid-cols-2 items-center relative z-10">
                  <div className="p-8 md:p-16 space-y-8">
                     <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-apn-lime">FEATURED CASE STUDY</p>
                        <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase leading-none font-headline">{caseStudy.title}</h2>
                        <p className="text-white/60 font-medium text-lg leading-relaxed max-w-lg">{caseStudy.subtitle}</p>
                     </div>
                     <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
                        {caseStudy.stats.map((s: any, i: number) => (
                          <div key={i}>
                             <p className="text-3xl font-black text-apn-lime tracking-tighter">{s.value}</p>
                             <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mt-1 leading-tight">{s.label}</p>
                          </div>
                        ))}
                     </div>
                  </div>
                  <div className="relative h-full min-h-[400px] overflow-hidden hidden lg:block">
                     {caseStudy.image && <Image src={caseStudy.image} alt="" fill className="object-cover opacity-80" unoptimized />}
                     <div className="absolute bottom-12 right-12 p-8 glass-card border-white/20 rounded-[2.5rem] max-w-sm backdrop-blur-3xl shadow-3xl">
                        <CaseStudyQuote className="w-10 h-10 text-apn-lime mb-4 opacity-50" />
                        <p className="text-white font-bold italic leading-relaxed text-sm">"{caseStudy.testimonial.quote}"</p>
                        <p className="text-[10px] font-black text-white uppercase tracking-widest mt-4">{caseStudy.testimonial.name}</p>
                     </div>
                  </div>
               </div>
            </Card>
         </div>
      </section>

      <div className="py-20 text-center opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
         <p className="text-[10px] font-black uppercase tracking-[0.6em]">APN-PORTFOLIO-STABILIZED • GLOBAL DELIVERY MESH</p>
      </div>
    </main>
  );
}

function CaseStudyQuote({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 5-2 8-5 8" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 5-2 8-5 8" />
    </svg>
  );
}
