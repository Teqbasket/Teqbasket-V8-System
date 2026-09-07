'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Loader2, 
  ArrowRight,
  Clock,
  User,
  Search,
  ShieldCheck
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import type { ManagedContentNode } from '@/types/domain';

/**
 * APN Blog Hub - REGISTRY SYNCHRONIZED
 * 
 * High-fidelity listing of published articles from the CMS.
 * Uses simple language for regular users.
 */
export default function BlogListingPage() {
  const [searchQuery, setSearchQuery] = React.useState('');

  const { data: posts, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('category', '==', 'BLOG'),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [posts, searchQuery]);

  return (
    <PublicLayoutShell>
      <main className="pt-48 pb-32 px-6 max-w-7xl mx-auto space-y-24">
        
        {/* Header Section */}
        <section className="text-center space-y-10 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary">
            Expert Insights
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85] font-headline uppercase">
            Our Blog.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Advice, guides, and business tips from our team to help your business grow.
          </p>
        </section>

        {/* Search & Listing Section */}
        <section className="space-y-16">
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search articles..." 
              className="pl-12 h-12 rounded-2xl shadow-xl bg-background/50 backdrop-blur-md border-border/50 focus:border-primary/40"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Loading Articles...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40 space-y-4">
               <FileText className="w-12 h-12 mx-auto mb-2 text-muted-foreground/40" />
               <p className="text-sm font-black uppercase tracking-widest">No articles found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <GlassCard className="group h-full flex flex-col p-10 border-border/40 hover:border-primary/20 transition-all duration-500 shadow-2xl rounded-[3rem]">
                    <div className="space-y-6 flex-1">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] font-black uppercase tracking-widest px-3 h-6 flex items-center">
                          {post.displayId || 'BLOG-NODE'}
                        </Badge>
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">
                           <Clock className="w-3 h-3" />
                           {post.lastPublishedAt ? format(post.lastPublishedAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                        </div>
                      </div>
                      
                      <h3 className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors font-headline uppercase leading-none">
                        {post.title}
                      </h3>
                      
                      <p className="text-sm font-medium text-muted-foreground leading-relaxed line-clamp-3">
                        {post.description}
                      </p>
                    </div>

                    <div className="pt-8 mt-10 border-t border-border/10 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-3 group-hover:gap-5 transition-all">
                        Read More <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <ShieldCheck className="w-5 h-5 text-primary/10 group-hover:text-primary transition-colors" />
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Global Security Watermark */}
        <div className="pt-12 flex flex-col items-center gap-6 opacity-20 select-none">
           <ShieldCheck className="w-6 h-6 text-primary" />
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-center">
             APN-BLOG-MESH • ALL INSIGHTS VERIFIED
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
