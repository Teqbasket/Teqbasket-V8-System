
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  RotateCcw
} from 'lucide-react';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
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
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Blog Hub - REGISTRY SYNCHRONIZED v15.7
 * 
 * High-fidelity listing of published articles from the CMS.
 * Hardened with diagnostic reporting for Administrators.
 * Features dynamic background propagation and optimized image previews.
 */
export default function BlogListingPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // Load category configuration for atmospheric propagation
  const { data: config } = useDocMesh<any>('managed_content', 'blog-configuration');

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
    return posts.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [posts, searchQuery]);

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
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify({ code: errorCode, message: msg }, null, 2));
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: DYNAMIC HERO - DYNAMIC BACKGROUND */}
        <section className="relative h-[400px] flex items-center overflow-hidden bg-[#051426]">
          <PageBackground config={config?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 text-center space-y-10 animate-fade-in-up">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-6 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-apn-cyan backdrop-blur-md">
              Expert Insights
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-[0.85] font-headline uppercase">
              Our Blog.
            </h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto font-medium leading-relaxed">
              Advice, guides, and business tips from our team to help your business grow.
            </p>
          </div>
        </section>

        {/* PHASE 2: SEARCH & LISTING */}
        <div className="pt-16 pb-32 px-6 max-w-7xl mx-auto w-full space-y-24">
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
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Syncing Intelligence Mesh...</p>
              </div>
            ) : error ? (
              <div className="py-24 text-center space-y-8 animate-fade-in-up">
                 <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
                 <div className="space-y-2">
                   <h2 className="text-2xl font-black uppercase tracking-tighter">Registry Sync Interrupted</h2>
                   <p className="text-muted-foreground font-medium max-w-md mx-auto">The article discovery mesh encountered a technical anomaly during resolution.</p>
                 </div>
                 
                 {renderDiagnosticPanel(error)}

                 <Button 
                  variant="outline" 
                  onClick={() => window.location.reload()}
                  className="rounded-2xl h-14 px-10 gap-3 font-black uppercase text-xs tracking-widest border-border/50 hover:bg-primary/5 shadow-xl transition-all"
                 >
                   <RotateCcw className="w-4 h-4" /> Retry Handshake
                 </Button>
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
                      {post.image && (
                        <div className="relative aspect-[16/9] w-full mb-8 rounded-2xl overflow-hidden bg-secondary/10 border border-border/30 shadow-inner">
                          <Image 
                            src={normalizeStorageUrl(post.image)} 
                            alt="" 
                            fill 
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            unoptimized
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                        </div>
                      )}
                      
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
        </div>
      </main>
    </PublicLayoutShell>
  );
}
