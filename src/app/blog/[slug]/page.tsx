'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  FileText,
  Clock,
  User,
  Share2,
  Cpu
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';

/**
 * APN Blog Detail Page
 * Uses simple language for regular users.
 */
export default function BlogDetailPage() {
  const { slug } = useParams();
  const router = useRouter();

  const { data: nodes, loading } = useQueryMesh<ManagedContentNode>(
    'managed_content',
    [
      where('slug', '==', slug),
      where('status', '==', 'published'),
      where('category', '==', 'BLOG'),
      limit(1)
    ]
  );

  const post = nodes[0];

  const previewContent = useMemo(() => {
    if (!post?.body) return '';
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              margin: 0; 
              padding: 40px; 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              color: #1a1a1a; 
              background: transparent; 
              line-height: 1.8; 
              font-size: 18px; 
            }
            h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; }
            img { max-width: 100%; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.1); margin: 2em 0; }
            p { margin-bottom: 1.5em; }
            @media (prefers-color-scheme: dark) {
              body { color: #e2e8f0; }
              h1, h2, h3 { color: #38bdf8; }
            }
            ${post.body.css || ''}
          </style>
        </head>
        <body>
          <div id="blog-content">
            ${post.body.html || ''}
          </div>
        </body>
      </html>
    `;
  }, [post]);

  if (loading) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-6">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-primary animate-spin" />
            <FileText className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Loading Article</p>
            <p className="text-xs font-bold text-muted-foreground opacity-60 uppercase tracking-widest">Please Wait...</p>
          </div>
        </div>
      </PublicLayoutShell>
    );
  }

  if (!post) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-10 animate-fade-in-up">
          <div className="w-24 h-24 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto border border-destructive/20">
            <FileText className="w-12 h-12 text-destructive" />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Article Not Found</h1>
            <p className="text-muted-foreground font-medium text-lg max-w-md mx-auto leading-relaxed">
              The article you are looking for is missing or hasn't been published yet.
            </p>
          </div>
          <Button onClick={() => router.push('/blog')} variant="outline" className="rounded-2xl px-10 h-14 font-black uppercase text-[10px] tracking-widest bg-primary">
            Back to Blog
          </Button>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col pt-12">
        <article className="pt-24 pb-32 px-6 max-w-4xl mx-auto w-full space-y-12">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
              <button 
                onClick={() => router.back()} 
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-all group w-fit"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                Go Back
              </button>
              <div className="flex items-center gap-4 justify-center sm:justify-end">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest">
                  {post.displayId || 'BLOG'}
                </Badge>
                <Link href="/bookings/new">
                  <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                    Get a Quote
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </GlassButton>
                </Link>
              </div>
           </div>
           
           <div className="space-y-8 text-center">
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em]">
                 <FileText className="w-4 h-4" /> Technical Insight
              </div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-[0.9] font-headline uppercase">
                {post.title}
              </h1>
              <div className="flex items-center justify-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                 <span className="flex items-center gap-2.5"><User className="w-4 h-4 text-primary" /> APN Team</span>
                 <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-primary" /> {post.lastPublishedAt ? format(post.lastPublishedAt.toDate(), 'MMMM dd, yyyy') : 'N/A'}</span>
              </div>
           </div>

           <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-2xl overflow-hidden min-h-[800px] relative">
              <iframe className="w-full h-full min-h-[1000px] border-none" title={post.title} srcDoc={previewContent} sandbox="allow-scripts" />
              <div className="absolute bottom-10 right-10 flex items-center gap-3 px-6 py-3 bg-background/90 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
                 <ShieldCheck className="w-4 h-4 text-primary" />
                 <span className="text-[9px] font-black uppercase tracking-[0.3em]">Verified Article</span>
              </div>
           </div>
           
           <div className="text-center space-y-10 pt-12">
              <div className="flex items-center justify-center gap-8 opacity-20">
                 <div className="h-px w-24 bg-foreground" />
                 <Cpu className="w-6 h-6" />
                 <div className="h-px w-24 bg-foreground" />
              </div>
              <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
                APN-BLOG-ID: {post.displayId} • SHARED KNOWLEDGE • GLOBAL BUSINESS OS
              </p>
              <div className="flex justify-center">
                 <Button variant="outline" className="rounded-full gap-3 px-8 h-12 text-[10px] font-black uppercase tracking-widest border-border/50">
                    <Share2 className="w-4 h-4" /> Share Article
                 </Button>
              </div>
           </div>
        </article>
      </div>
    </PublicLayoutShell>
  );
}
