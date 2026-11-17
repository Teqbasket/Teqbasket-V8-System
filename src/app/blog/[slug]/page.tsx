
import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  ShieldCheck, 
  ChevronRight,
  FileText,
  Clock,
  User,
  Share2,
  Cpu
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Blog Detail Node - RESILIENT RESOLUTION v16.1
 * 
 * Orchestrates clinical discovery using a slug-primary resolution mesh.
 * Projects authoritative backgrounds from the metadata registry.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getBlogPost(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  const snap = await adminDb.collection('managed_content')
    .where('slug', '==', slug)
    .where('isDeleted', '==', false)
    .limit(1)
    .get();

  if (snap.empty) return null;
  
  const data = snap.docs[0].data() as ManagedContentNode;

  if (data.category !== 'BLOG' || data.status !== 'published') {
    return null;
  }

  return { id: snap.docs[0].id, ...data };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.description,
    openGraph: {
      title: post.seo?.title || post.title,
      description: post.seo?.description || post.description,
      images: post.seo?.ogImage ? [post.seo.ogImage] : (post.image ? [post.image] : []),
      type: 'article',
      publishedTime: post.lastPublishedAt?.toDate().toISOString(),
    },
    alternates: {
      canonical: post.seo?.canonicalUrl || `/blog/${slug}`,
    },
    robots: {
      index: post.seo?.robotsIndex ?? true,
    }
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const previewContent = `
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

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col">
        {/* HERO SECTION WITH DYNAMIC BACKGROUND */}
        <section className="relative pt-40 pb-12 overflow-hidden bg-[#051426]">
          <PageBackground config={post.metadata?.backgroundConfig} />
          
          <div className="max-w-4xl mx-auto w-full px-6 relative z-10 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
                <Link 
                  href="/blog"
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 hover:text-white transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  Go Back
                </Link>
                <div className="flex items-center gap-4 justify-center sm:justify-end">
                  <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest backdrop-blur-md">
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
                <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/5 rounded-full border border-primary/20 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                   <FileText className="w-4 h-4" /> Technical Insight
                </div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white leading-[0.9] font-headline uppercase">
                  {post.title}
                </h1>
                <div className="flex items-center justify-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5"><User className="w-4 h-4 text-apn-cyan" /> APN Team</span>
                   <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-apn-cyan" /> {post.lastPublishedAt ? format(post.lastPublishedAt.toDate(), 'MMMM dd, yyyy') : 'N/A'}</span>
                </div>
            </div>
          </div>
        </section>

        <article className="pb-32 px-6 max-w-4xl mx-auto w-full mt-12 space-y-12">
           <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-2xl overflow-hidden min-h-[800px] relative">
              <iframe className="w-full h-full min-h-[1000px] border-none" title={post.title} srcDoc={previewContent} sandbox="allow-same-origin" />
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
