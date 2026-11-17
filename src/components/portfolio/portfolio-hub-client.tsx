'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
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
  Database,
  Terminal,
  Loader2,
  Plus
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
  MessageSquare, FileText, Layout, Box, Terminal,
  React: () => <Code className="w-3.5 h-3.5" />,
  Nodejs: () => <Database className="w-3.5 h-3.5" />,
  Firebase: () => <Cloud className="w-3.5 h-3.5" />,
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
  const [displayLimit, setDisplayLimit] = useState(6);
  const [isMoreLoading, setIsMoreLoading] = useState(false);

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

  const filteredPortfolio = useMemo(() => {
    return portfolioNodes.filter(node => {
      const project = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
      const matchesSearch = `${node.title} ${node.description} ${project?.title || ''}`.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || node.metadata?.portfolioCategory === activeCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [portfolioNodes, dbProjects, searchQuery, activeCategory]);

  const visiblePortfolio = useMemo(() => {
    return filteredPortfolio.slice(0, displayLimit);
  }, [filteredPortfolio, displayLimit]);

  const handleLoadMore = () => {
    setIsMoreLoading(true);
    // Simulate registry sync delay
    setTimeout(() => {
      setDisplayLimit(prev => prev + 6);
      setIsMoreLoading(false);
    }, 800);
  };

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

      {/* PHASE 2: FILTERS */}
      <section className="py-8 bg-background border-b border-border/30 sticky top-20 z-40 backdrop-blur-md">
         <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
               {CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id); setDisplayLimit(6); }}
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

      {/* PHASE 3: COMPACT 2-COLUMN GRID (MATCHING REFERENCE) */}
      <section className="py-16 px-6">
         <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
               {visiblePortfolio.length === 0 ? (
                 <div className="col-span-full py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                    <Box className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest">No showcase nodes resolved</p>
                 </div>
               ) : visiblePortfolio.map((node: any, idx) => {
                 const baseProject = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
                 const displayImage = node.image || baseProject?.image;
                 const displayTitle = node.title || baseProject?.title || 'Mission Node';
                 const displayDesc = node.description || baseProject?.description;
                 const meta = node.metadata || {};
                 const sequenceNumber = (idx + 1).toString().padStart(2, '0');

                 return (
                   <motion.div 
                     key={node.id} 
                     initial={{ opacity: 0, y: 20 }} 
                     whileInView={{ opacity: 1, y: 0 }} 
                     viewport={{ once: true }}
                     className="relative"
                   >
                     <Card className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/40 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl group relative">
                        
                        {/* 🖼️ Left Side: Image Visual */}
                        <div className="relative w-full sm:w-[45%] aspect-[16/10] sm:aspect-auto h-full overflow-hidden bg-secondary/10 shrink-0">
                           <div className="relative w-full h-full transition-transform duration-1000 group-hover:scale-105">
                              {displayImage ? (
                                <Image src={displayImage} alt={displayTitle} fill className="object-cover" unoptimized />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                   <Briefcase className="w-12 h-12" />
                                </div>
                              )}
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                        </div>

                        {/* 📝 Right Side: Information Mesh */}
                        <div className="flex-1 p-8 md:p-10 flex flex-col justify-between bg-card relative">
                           {/* Sequence Number Indicator */}
                           <div className="absolute top-8 left-8 opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity duration-500">
                              <span className="text-6xl font-black font-headline">{sequenceNumber}</span>
                           </div>

                           <div className="space-y-6">
                              <div className="flex justify-between items-start">
                                 <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 h-auto rounded-full">
                                    TECHNICAL PROTOCOL
                                 </Badge>
                              </div>

                              <h3 className="text-3xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-[0.95] font-headline">
                                {displayTitle}
                              </h3>

                              <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-2">
                                {displayDesc}
                              </p>

                              <div className="h-px w-full bg-border/20" />

                              {/* Technology Mesh */}
                              <div className="flex flex-wrap gap-2 pt-2">
                                 {meta.customTools?.map((tool: string, i: number) => tool && (
                                    <div key={`tool-${i}`} className="flex items-center gap-2.5 px-4 py-2 bg-secondary/10 border border-border/50 rounded-full group-hover:border-primary/20 transition-all">
                                       <Terminal className="w-3.5 h-3.5 text-primary/60" />
                                       <span className="text-[10px] font-black uppercase tracking-widest">{tool}</span>
                                    </div>
                                 ))}
                                 {(!meta.customTools || meta.customTools.length === 0) && meta.tools?.map((toolId: string) => {
                                    const tech = initialNodes.find(n => n.id === toolId);
                                    if (!tech) return null;
                                    const IconComp = ICON_MAP[tech.icon] || Cpu;
                                    return (
                                      <div key={toolId} className="flex items-center gap-2.5 px-4 py-2 bg-secondary/10 border border-border/50 rounded-full">
                                         <IconComp className="w-3.5 h-3.5 text-primary/60" />
                                         <span className="text-[10px] font-black uppercase tracking-widest">{tech.title}</span>
                                      </div>
                                    );
                                 })}
                              </div>
                           </div>

                           <div className="pt-10 mt-auto">
                              <a 
                                href={meta.liveUrl || baseProject?.productionUrl || '#'} 
                                target="_blank"
                                className="inline-flex items-center justify-center gap-3 px-8 h-12 rounded-2xl border-2 border-primary/40 text-primary hover:bg-primary hover:text-white transition-all font-black uppercase text-[11px] tracking-widest group/btn shadow-xl hover:shadow-primary/20"
                              >
                                 View Project <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                              </a>
                           </div>
                        </div>
                     </Card>
                   </motion.div>
                 );
               })}
            </div>

            {/* Infinity Discovery Control */}
            {filteredPortfolio.length > visiblePortfolio.length && (
              <div className="mt-20 flex justify-center">
                 <Button 
                   onClick={handleLoadMore} 
                   disabled={isMoreLoading}
                   variant="outline"
                   className="h-16 px-16 rounded-[2rem] border-border/50 bg-secondary/5 font-black uppercase text-xs tracking-[0.2em] gap-4 group shadow-xl"
                 >
                    {isMoreLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    ) : (
                      <>
                        Load More Projects <Plus className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                      </>
                    )}
                 </Button>
              </div>
            )}
         </div>
      </section>

      <div className="py-20 text-center opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-6" />
         <p className="text-[10px] font-black uppercase tracking-[0.6em]">APN-PORTFOLIO-STABILIZED • INFINITE DISCOVERY MESH</p>
      </div>
    </main>
  );
}