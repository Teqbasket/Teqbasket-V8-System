'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  ChevronRight, 
  ArrowUpRight,
  Search,
  LayoutGrid,
  ShieldCheck,
  Cpu,
  Target,
  Zap,
  Loader2,
  Layers,
  Layout,
  Settings,
  Terminal,
  Box
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import images from '@/app/lib/placeholder-images.json';

/**
 * APN Portfolio Hub - SMALL LENGTH COMPACT MESH v21.0
 * 
 * Implements a high-density landscape architecture to minimize vertical space.
 * Preserves all registry details: Title, Category, Type, Focus, Tools, and Description.
 */

const ICON_MAP: Record<string, any> = {
  Web: Layers,
  Dashboard: LayoutGrid,
  Management: Settings,
  Technical: Zap,
  Security: ShieldCheck,
  Data: Cpu,
  Development: Terminal,
  Briefcase: Briefcase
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
    setTimeout(() => {
      setDisplayLimit(prev => prev + 6);
      setIsMoreLoading(false);
    }, 800);
  };

  return (
    <main className="flex flex-col bg-background">
      {/* PHASE 1: COMPACT HERO */}
      <section className="relative pt-32 pb-12 overflow-hidden bg-[#051426] dark:bg-black">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
            <Badge variant="outline" className="text-apn-lime border-apn-lime/30 bg-apn-lime/5 text-[9px] font-black uppercase tracking-[0.4em] px-4 py-1">
               {hero.badge}
            </Badge>
            <div className="space-y-4">
               <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white uppercase leading-[0.95] font-headline" dangerouslySetInnerHTML={{ __html: hero.title }} />
               <p className="text-base text-white/60 font-medium max-xl leading-relaxed">{hero.subtitle}</p>
            </div>
            <div className="pt-2">
               <Link href="/bookings/new">
                 <button className="px-10 h-12 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl flex items-center justify-center gap-3 shadow-2xl hover:-translate-y-1 transition-all">
                    Start Your Project <ArrowRight className="w-4 h-4" />
                 </button>
               </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative hidden lg:flex justify-end">
             <div className="relative w-full max-w-sm aspect-video bg-gray-900 rounded-[2rem] border-4 border-gray-800 shadow-3xl overflow-hidden">
                <Image src={hero.bgImage} alt="" fill className="object-cover opacity-50" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                <div className="absolute bottom-4 right-4"><Cpu className="w-6 h-6 text-apn-cyan" /></div>
             </div>
          </div>
        </div>
      </section>

      {/* PHASE 2: FILTERS MESH */}
      <section className="py-6 bg-background border-b border-border/30 sticky top-20 z-40 backdrop-blur-md">
         <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5 justify-center lg:justify-start">
               {CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => { setActiveCategory(cat.id); setDisplayLimit(6); }}
                    className={cn(
                      "px-5 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                      activeCategory === cat.id ? "bg-primary text-white shadow-lg" : "bg-secondary/10 text-muted-foreground hover:bg-secondary/20"
                    )}
                  >
                    {cat.label}
                  </button>
               ))}
            </div>
            <div className="relative w-full lg:max-w-xs">
               <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50" />
               <Input placeholder="Search Registry..." className="pl-10 h-10 rounded-xl bg-background border-border/40 text-[10px] font-bold" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
         </div>
      </section>

      {/* PHASE 3: COMPACT LANDSCAPE GRID */}
      <section className="py-12 px-6">
         <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
               {visiblePortfolio.length === 0 ? (
                 <div className="col-span-full py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                    <Box className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest">No showcase nodes resolved</p>
                 </div>
               ) : visiblePortfolio.map((node: any, idx) => {
                 const baseProject = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
                 const displayImage = node.image || baseProject?.image;
                 const displayTitle = node.title || baseProject?.title || 'Mission Node';
                 const meta = node.metadata || {};
                 const sequenceNumber = (idx + 1).toString().padStart(2, '0');

                 return (
                   <motion.div 
                     key={node.id} 
                     initial={{ opacity: 0, y: 15 }} 
                     whileInView={{ opacity: 1, y: 0 }} 
                     viewport={{ once: true }}
                   >
                     <Card className="p-0 overflow-hidden flex flex-col sm:flex-row h-full border-border/40 hover:border-primary/30 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl group">
                        
                        {/* 🖼️ Left Side: Visual Node (Full Cover) */}
                        <div className="relative w-full sm:w-[35%] h-44 sm:h-auto overflow-hidden bg-secondary/10 shrink-0">
                           <div className="relative w-full h-full transition-transform duration-1000 group-hover:scale-105">
                              {displayImage ? (
                                <Image src={displayImage} alt={displayTitle} fill className="object-cover" unoptimized />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                   <Briefcase className="w-10 h-10" />
                                </div>
                              )}
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                           <div className="absolute bottom-3 left-5 z-20">
                              <span className="text-3xl font-black text-white/30 uppercase font-headline tracking-tighter select-none group-hover:text-primary transition-colors">
                                {sequenceNumber}
                              </span>
                           </div>
                        </div>

                        {/* 📝 Right Side: Information Mesh (Technical Details) */}
                        <div className="flex-1 p-5 md:p-6 flex flex-col bg-card justify-between min-h-[260px]">
                           <div className="space-y-4">
                              <div className="flex justify-start">
                                 <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 text-[7px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-full h-auto leading-none">
                                    {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                                 </Badge>
                              </div>

                              <div className="space-y-1">
                                <h3 className="text-lg md:text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-none font-headline">
                                  {displayTitle}
                                </h3>
                                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-80">
                                  {node.description}
                                </p>
                              </div>

                              {/* --- PROJECT DETAILS MESH --- */}
                              <div className="space-y-3 pt-3 border-t border-border/10">
                                <p className="text-[9px] font-black uppercase tracking-widest text-[#082A52] dark:text-primary">Project Details</p>
                                
                                <div className="space-y-1.5">
                                   {meta.projectType && (
                                     <div className="flex items-center gap-4">
                                        <span className="bg-secondary/40 text-[7px] font-black uppercase px-2 py-0.5 rounded-full w-14 text-center text-muted-foreground shrink-0">Type</span>
                                        <span className="text-[10px] font-bold text-foreground/80 truncate">{meta.projectType}</span>
                                     </div>
                                   )}
                                   {meta.projectFocus && (
                                     <div className="flex items-center gap-4">
                                        <span className="bg-secondary/40 text-[7px] font-black uppercase px-2 py-0.5 rounded-full w-14 text-center text-muted-foreground shrink-0">Focus</span>
                                        <span className="text-[10px] font-bold text-foreground/80 truncate">{meta.projectFocus}</span>
                                     </div>
                                   )}
                                </div>

                                {/* Tool Ribbon */}
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                   {[...(meta.tools || []), ...(meta.customTools || [])].slice(0, 4).map((tag: string) => {
                                     const IconComp = ICON_MAP[tag] || ICON_MAP[tag.charAt(0).toUpperCase() + tag.slice(1)] || Zap;
                                     return (
                                       <Badge key={tag} variant="secondary" className="bg-secondary/30 text-foreground border-none px-2 py-1 rounded-full gap-2 h-7">
                                          <IconComp className="w-3 h-3 text-[#0dafbe]" />
                                          <span className="text-[8px] font-black">{tag}</span>
                                       </Badge>
                                     );
                                   })}
                                </div>
                              </div>
                           </div>

                           <div className="pt-4 border-t border-border/10 flex items-center justify-between">
                              <a 
                                href={meta.liveUrl || baseProject?.productionUrl || '#'} 
                                target="_blank"
                                className="inline-flex items-center gap-1.5 text-primary text-[8px] font-black uppercase tracking-widest hover:gap-2 transition-all group/btn"
                              >
                                 View Mission <ArrowUpRight className="w-3 h-3 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                              </a>
                           </div>
                        </div>
                     </Card>
                   </motion.div>
                 );
               })}
            </div>

            {/* Infinity Discovery */}
            {filteredPortfolio.length > visiblePortfolio.length && (
              <div className="mt-12 flex justify-center">
                 <Button 
                   onClick={handleLoadMore} 
                   disabled={isMoreLoading}
                   variant="outline"
                   className="h-12 px-10 rounded-2xl border-border/50 bg-secondary/5 font-black uppercase text-[10px] tracking-[0.2em] gap-3 group shadow-xl"
                 >
                    {isMoreLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    ) : (
                      <>
                        Load More <Plus className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                      </>
                    )}
                 </Button>
              </div>
            )}
         </div>
      </section>

      <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-5 h-5 text-primary mx-auto mb-3" />
         <p className="text-[9px] font-black uppercase tracking-[0.6em]">APN-PORTFOLIO-MESH • REGISTRY NODE SECURE</p>
      </div>
    </main>
  );
}
