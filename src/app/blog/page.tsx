'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Loader2, 
  ArrowRight,
  Clock,
  User,
  Search,
  ShieldCheck,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw,
  ChevronRight,
  Filter,
  Image as ImageIcon
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import { normalizeStorageUrl } from '@/lib/media-utils';
import type { ManagedContentNode } from '@/types/domain';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * APN Blog Hub - THEME STABILIZED v30.0
 * 
 * Orchestrates clinical discovery of technical articles.
 * Hardened for absolute contrast across Light and Dark themes.
 * Recalibrated image resolution mesh for remote asset reachability.
 */

const BLOG_CATEGORIES = [
  'All Posts',
  'Development',
  'Design',
  'Business',
  'Technology',
  'News'
];

export default function BlogListingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Posts');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: posts, loading, error } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'BLOG'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCat = selectedCategory === 'All Posts' || 
                         p.metadata?.blogCategory === selectedCategory ||
                         p.metadata?.tags?.includes(selectedCategory.toUpperCase());

      return matchesSearch && matchesCat;
    });
  }, [posts, searchQuery, selectedCategory]);

  const featuredPost = filteredPosts[0];
  const otherPosts = filteredPosts.slice(1);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-medium text-destructive leading-relaxed font-mono whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background text-foreground min-h-screen">
        
        {/* PHASE 1: CINEMATIC HERO */}
        <section className="relative pt-32 pb-16 flex items-center justify-center overflow-hidden">
          {/* Atmospheric Glow Mesh - Recalibrated for Light Mode compatibility */}
          <div className="absolute inset-0 z-0">
             <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] bg-apn-cyan/10 dark:bg-apn-cyan/20 blur-[140px] rounded-full animate-pulse" />
             <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-apn-cyan/5 dark:bg-apn-cyan/15 blur-[150px] rounded-full" />
             <div className="absolute top-[20%] right-[10%] w-[30%] h-[40%] bg-apn-lime/5 dark:bg-apn-lime/10 blur-[120px] rounded-full" />
          </div>

          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center space-y-8 animate-fade-in-up">
            <div className="space-y-4">
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-foreground leading-none font-headline uppercase select-none">
                OUR BLOG.
              </h1>
              <p className="text-base md:text-xl text-muted-foreground dark:text-white/70 max-w-xl mx-auto font-medium leading-relaxed">
                Advice, guides, and business tips from our team to help your business grow.
              </p>
            </div>

            <div className="max-w-xl mx-auto relative group mt-12">
               <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
               <Input 
                placeholder="Search articles..." 
                className="pl-14 h-14 rounded-full bg-secondary/20 border-border focus:border-primary/60 transition-all shadow-inner placeholder:text-muted-foreground/30" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
               />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 mt-8">
               {BLOG_CATEGORIES.map(cat => (
                 <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 border border-transparent",
                    selectedCategory === cat 
                      ? "bg-primary text-primary-foreground shadow-xl" 
                      : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary/60 hover:border-border/50"
                  )}
                 >
                   {cat}
                 </button>
               ))}
            </div>
          </div>
        </section>

        {/* PHASE 2: FEATURED MISSION NODE */}
        <section className="pb-16 px-6 max-w-7xl mx-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Registry...</p>
            </div>
          ) : error ? (
            <div className="py-24 text-center space-y-8 animate-fade-in-up">
               <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
               <div className="space-y-2">
                 <h2 className="text-2xl font-black uppercase tracking-tighter">Registry Sync Interrupted</h2>
                 <p className="text-muted-foreground font-medium max-w-md mx-auto opacity-60">The article discovery mesh encountered a technical anomaly.</p>
               </div>
               {renderDiagnosticPanel(error)}
               <Button 
                variant="outline" 
                onClick={() => window.location.reload()}
                className="rounded-full h-12 px-10 gap-3 font-black uppercase text-xs tracking-widest border-border hover:bg-secondary/5 transition-all"
               >
                 <RotateCcw className="w-4 h-4" /> Retry Handshake
               </Button>
            </div>
          ) : featuredPost ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Link href={`/blog/${featuredPost.slug}`}>
                <Card className="border-none bg-card hover:bg-secondary/10 transition-all duration-700 rounded-[2rem] md:rounded-[3rem] overflow-hidden flex flex-col md:flex-row group border border-border/40 hover:border-primary/20 shadow-3xl">
                   {/* Visual Port */}
                   <div className="relative w-full md:w-[60%] h-64 md:h-[420px] overflow-hidden bg-secondary/20 shrink-0">
                      {featuredPost.image ? (
                        <Image 
                          src={normalizeStorageUrl(featuredPost.image)} 
                          alt="" 
                          fill 
                          className="object-cover transition-transform duration-1000 group-hover:scale-105"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center opacity-10">
                          <ImageIcon className="w-20 h-20 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/80 hidden md:block" />
                   </div>
                   
                   {/* Content Mesh */}
                   <div className="flex-1 p-8 md:p-14 flex flex-col justify-center space-y-8">
                      <div className="flex items-center justify-between">
                         <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-4 h-8 flex items-center uppercase tracking-widest">
                           {featuredPost.displayId || 'BLOG-01'}
                         </Badge>
                         <div className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                            <Clock className="w-3.5 h-3.5 text-primary" />
                            {featuredPost.lastPublishedAt ? format(featuredPost.lastPublishedAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                         </div>
                      </div>

                      <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.95] font-headline uppercase group-hover:text-primary transition-colors">
                        {featuredPost.title}
                      </h2>
                      
                      <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed line-clamp-3">
                        {featuredPost.description}
                      </p>

                      <div className="flex items-center justify-between pt-6">
                         <span className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-4 group-hover:gap-6 transition-all">
                           READ ARTICLE <ArrowRight className="w-4 h-4" />
                         </span>
                         <ShieldCheck className="w-6 h-6 text-muted-foreground/10 group-hover:text-primary transition-colors" />
                      </div>
                   </div>
                </Card>
              </Link>
            </motion.div>
          ) : null}
        </section>

        {/* PHASE 3: MORE INSIGHTS MESH */}
        <section className="py-24 px-6 max-w-7xl mx-auto w-full space-y-12">
           <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black tracking-tighter font-headline uppercase flex items-center gap-4">
                 MORE INSIGHTS
                 <div className="h-px w-24 md:w-64 bg-border/40" />
              </h3>
              <Link href="/blog" className="text-[10px] font-black uppercase tracking-widest text-primary hover:gap-4 transition-all flex items-center gap-2 group">
                 ALL POSTS <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1" />
              </Link>
           </div>

           {otherPosts.length === 0 ? (
             <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-30">
                <p className="text-xs font-black uppercase tracking-widest">No additional insights resolved</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
               {otherPosts.map((post, idx) => (
                 <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                 >
                   <Link href={`/blog/${post.slug}`}>
                     <Card className="border-none bg-card hover:bg-secondary/10 transition-all duration-500 rounded-[2.5rem] overflow-hidden group border border-border/40 hover:border-primary/20 shadow-2xl h-full flex flex-col">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary/30 shrink-0">
                           {post.image ? (
                             <Image 
                              src={normalizeStorageUrl(post.image)} 
                              alt="" 
                              fill 
                              className="object-cover transition-transform duration-700 group-hover:scale-110"
                              unoptimized
                             />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center opacity-10">
                                <ImageIcon className="w-12 h-12 text-muted-foreground" />
                             </div>
                           )}
                           <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                        </div>
                        
                        <div className="p-8 space-y-6 flex-1 flex flex-col">
                           <div className="flex justify-between items-start">
                              <Badge variant="outline" className="text-[7px] font-black uppercase text-primary border-primary/20 px-2.5 h-5">{post.metadata?.blogCategory || 'UPDATE'}</Badge>
                              <span className="text-[8px] font-black text-muted-foreground/60 uppercase tracking-widest">{post.lastPublishedAt ? format(post.lastPublishedAt.toDate(), 'MMM dd, yyyy') : 'Recently'}</span>
                           </div>
                           
                           <h4 className="text-lg font-black tracking-tight leading-tight uppercase group-hover:text-primary transition-colors">
                              {post.title}
                           </h4>
                           
                           <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-3">
                              {post.description}
                           </p>

                           <div className="pt-6 mt-auto border-t border-border/10 flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                                 EXPLORE <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                              </span>
                              <ShieldCheck className="w-4 h-4 text-muted-foreground/10 group-hover:text-primary transition-colors" />
                           </div>
                        </div>
                     </Card>
                   </Link>
                 </motion.div>
               ))}
             </div>
           )}
        </section>
      </main>
    </PublicLayoutShell>
  );
}
