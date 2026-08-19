'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Cpu, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  FileText,
  Clock,
  User,
  Share2
} from 'lucide-react';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GlassNav, GlassButton } from '@/components/shared/glass';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';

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
      <html>
        <head>
          <style>
            body { margin: 0; padding: 40px; font-family: sans-serif; color: #111; background: transparent; line-height: 1.8; font-size: 18px; }
            h1, h2, h3 { color: #082A52; margin-top: 2em; }
            img { max-width: 100%; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.1); }
            ${post.body.css || ''}
          </style>
        </head>
        <body>
          ${post.body.html || ''}
        </body>
      </html>
    `;
  }, [post]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronizing Article Node...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-destructive/10 rounded-[2rem] flex items-center justify-center mx-auto">
          <FileText className="w-10 h-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight">Article Not Resolved</h1>
          <p className="text-muted-foreground font-medium">The requested blog post has not been clinically stabilized in our article registry.</p>
        </div>
        <Button onClick={() => router.push('/')} variant="outline" className="rounded-2xl px-10">Return to Origin</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative flex flex-col selection:bg-primary selection:text-primary-foreground">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-20" />

      <GlassNav className="px-6 h-20 flex items-center justify-between border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-primary/10 transition-all group">
              <ArrowLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
            </button>
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Cpu className="text-primary-foreground w-6 h-6" />
              </div>
              <span className="font-black text-lg tracking-tighter leading-none hidden sm:block">APN OS</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono text-[9px] px-3 h-8 hidden md:flex items-center uppercase">{post.displayId}</Badge>
            <Link href="/bookings/new"><GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary text-xs">Initialize Strategy</GlassButton></Link>
          </div>
        </div>
      </GlassNav>

      <article className="pt-32 pb-32 px-6 max-w-4xl mx-auto w-full space-y-12">
         <div className="space-y-6 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-widest">
               <FileText className="w-3 h-3" /> Technical Insight
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none">
              {post.title}
            </h1>
            <div className="flex items-center justify-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
               <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> APN Editorial Mesh</span>
               <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {post.lastPublishedAt ? format(post.lastPublishedAt.toDate(), 'MMMM dd, yyyy') : 'N/A'}</span>
            </div>
         </div>

         <div className="bg-background/40 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-2xl overflow-hidden min-h-[800px] relative">
            <iframe className="w-full h-full min-h-[1000px] border-none" title={post.title} srcDoc={previewContent} sandbox="allow-scripts" />
            <div className="absolute bottom-10 right-10 flex items-center gap-2 px-5 py-2.5 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 opacity-40 hover:opacity-100 transition-opacity">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <span className="text-[8px] font-black uppercase tracking-[0.3em]">Article Propagation Verified</span>
            </div>
         </div>
      </article>

      <footer className="py-20 border-t border-border/40 bg-background/50 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-6">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/60">APN-BLOG-NODE: {post.displayId}</p>
          <div className="flex justify-center gap-4"><Button variant="outline" className="rounded-full gap-2 text-[9px] font-black uppercase tracking-widest"><Share2 className="w-3.5 h-3.5" /> Share Insight</Button></div>
        </div>
      </footer>
    </div>
  );
}
