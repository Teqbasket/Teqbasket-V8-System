'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Loader2, 
  Calendar, 
  Clock, 
  Code,
  Cloud,
  Users,
  TrendingUp,
  FileText,
  Zap,
  Palette,
  Radio,
  Monitor,
  Cpu,
  Info,
  ShieldCheck,
  Link as LinkIcon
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
} from "@/components/ui/tooltip";

/**
 * APN Blog Showcase Section - INTERACTIVE v1.2
 * 
 * Clinical 4-column row projecting real published blog nodes.
 * Hardened with technical preview pop-ups and fixed icon references.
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
  // --- REGISTRY HANDSHAKE ---
  const { data: blogs, loading } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'BLOG'),
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  if (loading && blogs.length === 0) {
    return (
      <div className="py-24 flex items-center justify-center opacity-40">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (blogs.length === 0) return null;

  return (
    <section className="py-20 relative overflow-hidden bg-background" id="blog-insights">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        
        {/* Header Node */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in-up">
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary dark:text-apn-cyan">INSIGHTS & UPDATES</span>
                 <div className="h-0.5 w-10 bg-apn-lime rounded-full" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none font-headline">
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

        {/* 4-Column Discovery Mesh */}
        <TooltipProvider delayDuration={200}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
             {blogs.map((post: any, idx: number) => {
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
                    <Card className="p-0 border-none bg-card hover:bg-secondary/5 transition-all duration-700 rounded-[2rem] overflow-hidden group shadow-xl hover:shadow-3xl h-full flex flex-col border border-border/40 hover:border-primary/20 relative">
                       
                       {/* Pop-up Interaction Mesh */}
                       <div className="absolute top-4 right-4 z-40">
                          <Tooltip>
                             <TooltipTrigger asChild>
                                <button 
                                  className="w-9 h-9 rounded-xl bg-background/80 backdrop-blur-md border border-border/50 flex items-center justify-center text-primary shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95 outline-none focus:opacity-100"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  aria-label="View article preview"
                                >
                                   <Info className="w-4 h-4" />
                                </button>
                             </TooltipTrigger>
                             <TooltipContent 
                                side="right" 
                                align="start" 
                                sideOffset={15} 
                                className="w-72 p-6 glass-card border-primary/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-in fade-in zoom-in duration-300 z-[100] rounded-[2rem]"
                             >
                                <div className="space-y-4">
                                   <div className="flex items-center gap-3">
                                      <Zap className="w-3.5 h-3.5 text-primary" />
                                      <span className="text-[9px] font-black uppercase tracking-widest text-primary">Technical Preview</span>
                                   </div>
                                   <p className="text-[11px] font-medium leading-relaxed text-foreground/90">
                                      {post.description}
                                   </p>
                                   <div className="pt-3 border-t border-border/10 flex items-center gap-2">
                                      <ShieldCheck className="w-3 h-3 text-primary opacity-40" />
                                      <span className="text-[7px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Registry Document Verified</span>
                                   </div>
                                </div>
                             </TooltipContent>
                          </Tooltip>
                       </div>

                       <Link href={`/blog/${post.slug}`} className="flex flex-col h-full">
                          {/* Visual Node */}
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

                          {/* Content Mesh */}
                          <div className="p-6 md:p-8 flex flex-col flex-1 space-y-4">
                             <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/30 rounded-lg border border-border/50 text-primary w-fit">
                                <IconComp className="w-3.5 h-3.5" />
                                <span className="text-[8px] font-black uppercase tracking-widest">{categoryLabel}</span>
                             </div>

                             <div className="space-y-2 flex-1">
                                <h3 className="text-base md:text-lg font-black tracking-tight leading-tight uppercase group-hover:text-primary transition-colors line-clamp-2">
                                  {post.title}
                                </h3>
                                <p className="text-[10px] md:text-xs font-medium text-muted-foreground leading-relaxed line-clamp-2 opacity-80">
                                   {post.description}
                                </p>
                             </div>

                             {/* Footer Registry */}
                             <div className="pt-4 border-t border-border/10 flex items-center justify-between mt-auto">
                                <div className="flex items-center gap-4 text-[8px] font-black uppercase text-muted-foreground/60 tracking-widest">
                                   <span className="flex items-center gap-1.5">
                                      <Calendar className="w-3 h-3 text-primary/40" />
                                      {format(date, 'MMM dd, yyyy')}
                                   </span>
                                   <span className="flex items-center gap-1.5 hidden sm:flex">
                                      <Clock className="w-3 h-3 text-primary/40" />
                                      6 MIN READ
                                   </span>
                                </div>
                                
                                <div className="text-[8px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                                   READ ARTICLE <ArrowRight className="w-3 h-3" />
                                </div>
                             </div>
                          </div>
                       </Link>
                    </Card>
                 </motion.div>
               );
             })}
          </div>
        </TooltipProvider>
      </div>
    </section>
  );
}