'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  ArrowRight, 
  ArrowUpRight,
  Search,
  LayoutGrid,
  ShieldCheck,
  Cpu,
  Zap,
  Loader2,
  Box,
  Plus,
  X,
  Target,
  FileCode,
  Tags as TagsIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageBackground } from '@/components/shared/page-background';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Portfolio Discovery Hub - CLIENT MESH v2.5
 * 
 * Orchestrates interactive filtering, search, and infinite pagination.
 * RECALIBRATED: Hardened image resolution mesh for absolute endpoint reachability.
 * STABILIZED: Enforced items-stretch to prevent visual container collapse.
 */

const CATEGORIES = [
  { id: 'all', label: 'ALL PROJECTS' },
  { id: 'WEBSITE', label: 'WEBSITES' },
  { id: 'ECOMMERCE', label: 'E-COMMERCE' },
  { id: 'ERP', label: 'ERP SYSTEMS' },
  { id: 'CRM', label: 'CRM' },
  { id: 'MOBILE', label: 'MOBILE APPS' },
  { id: 'AI', label: 'AI & AUTOMATION' },
  { id: 'CUSTOM', label: 'CUSTOM SYSTEMS' }
];

interface PortfolioClientProps {
  initialConfig: any;
  initialNodes: any[];
  initialProjects: any[];
}

export function PortfolioClient({ initialConfig, initialNodes, initialProjects }: PortfolioClientProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(6);
  const [isMoreLoading, setIsMoreLoading] = useState(false);

  const config = initialConfig || {};
  const portfolioNodes = initialNodes || [];
  const dbProjects = initialProjects || [];

  const hero = config.portfolioHero || {
    badge: "OUR PORTFOLIO",
    title: "Finished Projects.<br/><span class=\"text-apn-cyan\">Real Impact.</span>",
    subtitle: "A gallery of successful projects and digital solutions built for our partners.",
    bgImage: ''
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
      {/* PHASE 1: COMPACT HERO - DYNAMIC BACKGROUND */}
      <section className="relative pt-32 pb-12 overflow-hidden bg-[#051426] dark:bg-black">
        <PageBackground config={config.backgroundConfig} />
        
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up text-center lg:text-left">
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
                {typeof hero.bgImage === 'string' && hero.bgImage && (
                  <Image src={normalizeStorageUrl(hero.bgImage)} alt="" fill className="object-cover opacity-50" unoptimized />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                <div className="absolute bottom-4 right-4"><Cpu className="w-6 h-6 text-apn-cyan" /></div>
             </div>
          </div>
        </div>
      </section>

      {/* PHASE 2: FILTERS & COLLAPSIBLE SEARCH MESH */}
      <section className="py-3 bg-[#0b111a] border-b border-white/5 sticky top-20 z-40 backdrop-blur-md">
         <div className="max-w-7xl mx-auto px-6 space-y-4">
            <div className="w-full flex items-center justify-center relative group">
               <div className="w-full flex overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory">
                  <div className="flex gap-x-2 md:gap-x-6 px-4 py-1 mx-auto whitespace-nowrap items-center">
                     {CATEGORIES.map(cat => (
                        <button 
                          key={cat.id}
                          onClick={() => { setActiveCategory(cat.id); setDisplayLimit(6); }}
                          className={cn(
                            "snap-center px-4 py-1.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.05em] transition-all duration-500 min-w-fit",
                            activeCategory === cat.id 
                              ? "bg-[#3b82f6] text-white shadow-[0_10px_20px_rgba(59,130,246,0.2)] scale-105" 
                              : "text-white/40 hover:text-white hover:bg-white/5"
                          )}
                        >
                          {cat.label}
                        </button>
                     ))}
                     <button 
                        onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                        className={cn(
                          "p-2 rounded-full transition-all duration-500 shrink-0",
                          isSearchExpanded ? "bg-[#3b82f6] text-white" : "bg-white/5 text-white/40 hover:text-white"
                        )}
                        aria-label="Toggle Search"
                     >
                        {isSearchExpanded ? <X className="w-3.5 h-3.5" /> : <Search className="w-3.5 h-3.5" />}
                     </button>
                  </div>
               </div>
            </div>
            
            <AnimatePresence>
               {isSearchExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0, y: -5 }}
                    animate={{ height: 'auto', opacity: 1, y: 0 }}
                    exit={{ height: 0, opacity: 0, y: -5 }}
                    className="overflow-hidden flex justify-center"
                  >
                     <div className="relative w-full max-w-md mb-2">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                        <Input 
                          placeholder="Query Registry..." 
                          className="pl-12 h-11 rounded-full bg-white/[0.03] border-white/10 text-white text-[10px] font-bold focus:border-[#3b82f6]/60 focus:bg-white/[0.05] transition-all shadow-inner placeholder:text-white/20" 
                          value={searchQuery} 
                          onChange={e => setSearchQuery(e.target.value)}
                          autoFocus 
                        />
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </section>

      {/* PHASE 3: COMPACT LANDSCAPE GRID */}
      <section className="py-12 px-6">
         <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
               {visiblePortfolio.length === 0 ? (
                 <div className="col-span-full py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                    <Box className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-sm font-black uppercase tracking-widest">No showcase nodes resolved</p>
                 </div>
               ) : visiblePortfolio.map((node, idx) => {
                 const baseProject = dbProjects.find(p => p.id === node.metadata?.showcaseProjectId);
                 
                 // STABILIZED VISUAL RESOLUTION MESH
                 const displayImage = normalizeStorageUrl(node.image || baseProject?.image);
                 const hasImage = typeof displayImage === 'string' && displayImage.length > 5;
                 
                 const displayTitle = node.title || baseProject?.title || 'Mission Node';
                 const meta = node.metadata || {};
                 const sequenceNumber = (idx + 1).toString().padStart(2, '0');

                 // Technical Attributes Mesh
                 const projectType = meta.projectType || baseProject?.priority || 'Registry Node';
                 const projectFocus = meta.projectFocus || 'Technical Delivery';
                 const tags = meta.tags || [];
                 const tools = [...(meta.tools || []), ...(meta.customTools || [])];

                 return (
                   <motion.div 
                     key={node.id} 
                     initial={{ opacity: 0, y: 15 }} 
                     whileInView={{ opacity: 1, y: 0 }} 
                     viewport={{ once: true }}
                   >
                     <Card className="p-0 overflow-hidden flex flex-row items-stretch h-auto min-h-[220px] md:min-h-[240px] border-border/40 hover:border-primary/30 transition-all duration-700 rounded-[1.5rem] md:rounded-[2.5rem] bg-card/60 shadow-xl group">
                        
                        <div className="relative w-[30%] sm:w-[35%] overflow-hidden bg-secondary/10 shrink-0 border-r border-border/10">
                           <div className="relative w-full h-full transition-transform duration-1000 group-hover:scale-110">
                              {hasImage ? (
                                <Image src={displayImage} alt={displayTitle} fill className="object-cover" unoptimized />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                   <Briefcase className="w-8 h-8" />
                                </div>
                              )}
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                           <div className="absolute bottom-3 left-4 z-20">
                              <span className="text-2xl md:text-3xl font-black text-white/40 uppercase font-headline tracking-tighter select-none group-hover:text-primary transition-colors leading-none">
                                {sequenceNumber}
                              </span>
                           </div>
                        </div>

                        <div className="flex-1 p-4 md:p-6 flex flex-col bg-card justify-between overflow-hidden">
                           <div className="space-y-4">
                              <div className="flex justify-between items-start">
                                 <Badge variant="outline" className="text-apn-cyan border-apn-cyan/30 bg-apn-cyan/5 text-[7px] md:text-[8px] font-black uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full h-auto leading-none">
                                    {meta.portfolioCategory || 'TECHNICAL PROTOCOL'}
                                 </Badge>
                                 <div className="flex items-center gap-1.5 opacity-60">
                                    <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-[6px] md:text-[7px] font-black uppercase">Active</span>
                                 </div>
                              </div>

                              <div className="space-y-1">
                                <h3 className="text-base md:text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors leading-none font-headline truncate">
                                  {displayTitle}
                                </h3>
                                <p className="text-[9px] md:text-[10px] font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-70">
                                  {node.description}
                                </p>
                              </div>

                              {/* Technical Attributes Mesh */}
                              <div className="flex flex-col gap-1.5 pt-1">
                                 <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1.5 bg-secondary/30 px-2 py-0.5 rounded-md border border-border/40">
                                       <Target className="w-2.5 h-2.5 text-primary/60" />
                                       <span className="text-[8px] font-black uppercase text-foreground/80">{projectType}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-secondary/30 px-2 py-0.5 rounded-md border border-border/40">
                                       <Zap className="w-2.5 h-2.5 text-apn-lime" />
                                       <span className="text-[8px] font-black uppercase text-foreground/80">{projectFocus}</span>
                                    </div>
                                 </div>
                                 
                                 {/* Strategic Visual Tags */}
                                 {tags.length > 0 && (
                                   <div className="flex flex-wrap gap-1.5 mt-1">
                                      {tags.slice(0, 3).map((tag: string) => (
                                         <div key={tag} className="flex items-center gap-1 px-2 py-0.5 bg-primary/5 rounded-full border border-primary/10">
                                            <TagsIcon className="w-2 h-2 text-primary" />
                                            <span className="text-[7px] font-black uppercase tracking-tighter text-primary/80">{tag}</span>
                                         </div>
                                      ))}
                                   </div>
                                 )}
                              </div>
                           </div>

                           <div className="pt-4 mt-4 border-t border-border/10 flex items-center justify-between">
                              <div className="flex flex-wrap gap-1.5 md:gap-2 overflow-hidden">
                                 {tools.slice(0, 4).map((tag: string) => (
                                   <div key={tag} className="flex items-center gap-1.5 px-2 py-0.5 md:px-3 md:py-1 bg-secondary/30 rounded-full border border-transparent group-hover:border-primary/20 transition-all">
                                      <FileCode className="w-2.5 h-2.5 text-[#0dafbe]" />
                                      <span className="text-[7px] md:text-[8px] font-black uppercase tracking-widest text-foreground">{tag}</span>
                                   </div>
                                 ))}
                              </div>
                              <Link 
                                href={`/portfolio/${node.slug}`}
                                className="inline-flex items-center justify-center p-2 rounded-xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all group/btn shrink-0 ml-2"
                              >
                                 <ArrowUpRight className="w-4 h-4 group/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                              </Link>
                           </div>
                        </div>
                     </Card>
                   </motion.div>
                 );
               })}
            </div>

            {filteredPortfolio.length > visiblePortfolio.length && (
              <div className="mt-16 flex justify-center">
                 <Button 
                   onClick={handleLoadMore} 
                   disabled={isMoreLoading}
                   variant="outline"
                   className="h-12 px-12 rounded-2xl border-border/50 bg-secondary/5 font-black uppercase text-[10px] tracking-[0.2em] gap-3 group shadow-2xl"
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

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </main>
  );
}