'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  ChevronLeft,
  ChevronRight,
  Loader2, 
  Calendar, 
  Code,
  Cloud,
  Users,
  TrendingUp,
  FileText,
  Zap,
  Palette,
  Radio,
  Cpu,
  Info,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { format } from 'date-fns';
import { Card } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipPortal,
} from "@/components/ui/tooltip";

/**
 * APN Blog Showcase Section - STABILIZED v1.7
 * 
 * Clinical 4-column discovery mesh projecting real published blog nodes.
 * FIXED: Info trigger now accessible on mobile.
 */

const CATEGORY_ICONS: Record<string, any> = {
  'Development': Code,
  'WEB DEVELOPMENT': Code,
  'Design': Palette,
  'Business': TrendingUp,
  'BUSINESS & STRATEGY': TrendingUp,
  'Technology': Zap,
  'CLOUD & INFRASTRUCTURE': Cloud,
  'Team': Users,
  'TEAM & CULTURE': Users,
  'News': Radio,
  'UPDATE': Zap,
  'SYSTEM': Cpu
};

export function BlogShowcase() {
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(4);
  const { data: blogs, loading } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'BLOG'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // One card row at a time, sized to the responsive grid.
  React.useEffect(() => {
    const updatePageSize = () => {
      const width = window.innerWidth;
      setPageSize(width >= 1024 ? 4 : width >= 640 ? 2 : 1);
    };
    updatePageSize();
    window.addEventListener('resize', updatePageSize);
    return () => window.removeEventListener('resize', updatePageSize);
  }, []);

  React.useEffect(() => {
    setPage(0);
  }, [pageSize, blogs.length]);

  if (loading && blogs.length === 0) {
    return (
      <div className="py-24 flex items-center justify-center opacity-40">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (blogs.length === 0) return null;

  return (
    <TooltipProvider delayDuration={200}>
      <section className="relative overflow-hidden bg-background py-16" id="blog-insights">
        <div className="mx-auto max-w-7xl space-y-10 px-5 sm:px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in-up">
             <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary dark:text-apn-cyan">INSIGHTS & UPDATES</span>
                   <div className="h-0.5 w-10 bg-apn-lime rounded-full" />
                </div>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline text-gradient">
                   Ideas, insights & updates
                </h2>
                <p className="text-sm font-medium text-muted-foreground opacity-80 max-w-xl">
                   Practical guidance and news from the APN WebWorks team.
                </p>
             </div>
             
             <Link href="/blog">
                <button className="inline-flex items-center gap-3 px-8 py-3 bg-primary text-primary-foreground rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl hover:opacity-90 transition-all group">
                   VIEW ALL ARTICLES
                   <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                </button>
             </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
             {blogs.slice(page * pageSize, (page + 1) * pageSize).map((post: any, visibleIdx: number) => {
               const idx = page * pageSize + visibleIdx;
               const categoryLabel = post.metadata?.blogCategory || 'UPDATE';
               const IconComp = CATEGORY_ICONS[categoryLabel.toUpperCase()] || FileText;
               const displayImage = normalizeStorageUrl(post.image);
               const date = post.lastPublishedAt?.toDate ? post.lastPublishedAt.toDate() : (post.createdAt?.toDate ? post.createdAt.toDate() : new Date());

               return (
                 <motion.div
                   key={post.id}
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true }}
                   transition={{ delay: idx * 0.1, duration: 0.6 }}
                   className="h-full"
                 >
                    <Card className="relative flex h-full flex-col overflow-hidden rounded-[10px] border border-border/50 bg-card p-0 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-secondary/5 hover:shadow-xl">
                       <div className="absolute right-3 top-3 z-40">
                          <Tooltip>
                             <TooltipTrigger asChild>
                                <button 
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-primary shadow-md backdrop-blur-md transition hover:scale-105 focus:opacity-100"
                                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                  aria-label="View article preview"
                                >
                                   <Info className="w-4 h-4" />
                                </button>
                             </TooltipTrigger>
                             <TooltipPortal>
                               <TooltipContent 
                                 side="top" 
                                 sideOffset={15} 
                                 className="w-64 rounded-xl border border-border/50 bg-popover/95 p-4 text-popover-foreground shadow-xl backdrop-blur-xl animate-in fade-in zoom-in duration-200"
                               >
                                   <div className="space-y-4">
                                     <div className="flex items-center justify-between border-b border-border/50 pb-3">
                                         <Zap className="w-3.5 h-3.5 text-primary" />
                                         <span className="text-[9px] font-black uppercase tracking-widest text-primary">Technical Preview</span>
                                     </div>
                                     <p className="text-[11px] font-medium leading-relaxed">
                                         {post.description}
                                     </p>
                                     <div className="pt-3 border-t border-border/10 flex items-center justify-between">
                                         <div className="flex items-center gap-2">
                                           <ShieldCheck className="w-3 h-3 text-primary opacity-40" />
                                           <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Registry Verified</span>
                                         </div>
                                         <span className="text-[7px] font-black uppercase text-muted-foreground opacity-40">Tap to close</span>
                                     </div>
                                   </div>
                               </TooltipContent>
                             </TooltipPortal>
                          </Tooltip>
                       </div>

                       <Link href={`/blog/${post.slug}`} className="flex flex-col h-full">
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary/10 shrink-0">
                             {displayImage ? (
                               <Image 
                                 src={displayImage} 
                                 alt={post.title} 
                                 fill 
                                 className="object-cover transition-transform duration-1000 group-hover:scale-110"
                                 unoptimized
                               />
                             ) : (
                               <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5">
                                  <FileText className="w-10 h-10" />
                               </div>
                             )}
                             <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                          </div>

                          <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-5">
                             <div className="inline-flex w-fit items-center gap-2 rounded-md border border-border/50 bg-secondary/30 px-2.5 py-1 text-primary">
                                <IconComp className="w-3.5 h-3.5" />
                                <span className="text-[8px] font-black uppercase tracking-widest">{categoryLabel}</span>
                             </div>

                             <div className="flex-1 space-y-2">
                                <h3 className="line-clamp-2 text-sm font-black uppercase leading-snug tracking-tight transition-colors group-hover:text-primary sm:text-base">
                                  {post.title}
                                </h3>
                                <p className="line-clamp-2 text-[10px] font-medium leading-relaxed text-muted-foreground opacity-80 sm:text-xs">
                                   {post.description}
                                </p>
                             </div>

                             <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/40 pt-3">
                                <div className="flex items-center gap-4 text-[8px] font-black uppercase text-muted-foreground/60 tracking-widest">
                                   <span className="flex items-center gap-1.5">
                                      <Calendar className="w-3 h-3 text-primary/40" />
                                      {format(date, 'MMM dd, yyyy')}
                                   </span>
                                </div>
                                
                                <div className="flex items-center gap-1.5 whitespace-nowrap text-[8px] font-black uppercase tracking-wider text-primary transition-all hover:gap-2.5">
                                   READ ARTICLE <ArrowUpRight className="w-3 h-3" />
                                </div>
                             </div>
                          </div>
                       </Link>
                    </Card>
                 </motion.div>
               );
             })}
          </div>
          {blogs.length > pageSize && (
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                aria-label="Previous articles"
                disabled={page === 0}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-14 text-center text-[10px] font-bold tracking-wider text-muted-foreground">
                {page + 1} / {Math.ceil(blogs.length / pageSize)}
              </span>
              <button
                type="button"
                aria-label="Next articles"
                disabled={(page + 1) * pageSize >= blogs.length}
                onClick={() => setPage((current) => Math.min(Math.ceil(blogs.length / pageSize) - 1, current + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </TooltipProvider>
  );
}
