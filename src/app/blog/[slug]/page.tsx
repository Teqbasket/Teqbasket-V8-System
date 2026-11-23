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
  Cpu,
  Calendar,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton, GlassCard } from '@/components/shared/glass';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import Link from 'next/link';
import Image from 'next/image';
import { PageBackground } from '@/components/shared/page-background';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { BlogShareHub } from '@/components/blog/blog-share-hub';

/**
 * APN Blog Detail Node - INTEGRATED ARCHITECTURE v22.0
 * 
 * Clinical discovery node synchronized with the managed_content registry.
 * Hardened for absolute resolution via Zero-Index-Risk query protocol.
 * Integrated with BlogShareHub for high-fidelity communication dispatches.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getBlogPost(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  // 1. Logic Node: Normalization
  const decodedSlug = decodeURIComponent(slug);

  try {
    // 2. Technical Handshake: Resilient Discovery
    const snap = await adminDb.collection('managed_content')
      .where('slug', '==', decodedSlug)
      .limit(5) 
      .get();

    if (snap.empty) {
      console.warn(`[BLOG REGISTRY] Node not resolved for slug: ${decodedSlug}`);
      return null;
    }
    
    // 3. Integrity Verification Mesh
    const doc = snap.docs.find(d => {
      const node = d.data() as ManagedContentNode;
      return node.category === 'BLOG' && node.status === 'published' && !node.isDeleted;
    });

    if (!doc) {
      console.warn(`[BLOG REGISTRY] Authorization Refused for slug: ${decodedSlug}`);
      return null;
    }

    return { id: doc.id, ...doc.data() } as ManagedContentNode;
  } catch (error: any) {
    console.error(`[BLOG REGISTRY] Critical Mesh Failure:`, error.message);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) return { title: 'Article Not Resolved' };

  const seoTitle = post.seo?.title || post.title;
  const seoDesc = post.seo?.description || post.description;
  const seoImage = normalizeStorageUrl(post.seo?.ogImage || post.image);

  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      images: seoImage ? [seoImage] : [],
      type: 'article',
      publishedTime: post.lastPublishedAt?.toDate ? post.lastPublishedAt.toDate().toISOString() : undefined,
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

  // --- INTEGRATED CONTENT MESH ---
  const rawHtml = post.body?.html || '';
  const cleanHtml = rawHtml
    .replace(/<!DOCTYPE.*?>/gi, '')
    .replace(/<html.*?>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head.*?>[\s\S]*?<\/head>/gi, '')
    .replace(/<body.*?>/gi, '')
    .replace(/<\/body>/gi, '')
    .replace(/<script.*?>[\s\S]*?<\/script>/gi, '');

  const scopedCss = post.body?.css ? `.blog-content { ${post.body.css} }` : '';
  const displayImage = normalizeStorageUrl(post.image);
  const dateLabel = post.lastPublishedAt?.toDate ? format(post.lastPublishedAt.toDate(), 'MMMM dd, yyyy') : 'Recently';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col">
        {/* PHASE 1: CINEMATIC HERO */}
        <section className="relative pt-40 pb-20 overflow-hidden bg-[#051426]">
          <PageBackground config={post.metadata?.backgroundConfig} />
          
          <div className="max-w-4xl mx-auto w-full px-6 relative z-10 space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
                <Link 
                  href="/blog"
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 hover:text-white transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  Registry Hub
                </Link>
                <div className="flex items-center gap-4 justify-center sm:justify-end">
                  <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest backdrop-blur-md">
                    BLOG-ID: {post.displayId}
                  </Badge>
                  
                  {/* Share Action Node */}
                  <BlogShareHub data={{
                    title: post.title,
                    description: post.description,
                    image: post.image || '',
                    slug: post.slug,
                    keywords: post.seo?.keywords,
                    displayId: post.displayId,
                    dateLabel
                  }} />
                </div>
            </div>
            
            <div className="space-y-8 text-center sm:text-left">
                <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                   <FileText className="w-4 h-4" /> Technical Insight
                </div>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white leading-[0.95] font-headline uppercase">
                  {post.title}
                </h1>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5"><User className="w-4 h-4 text-apn-cyan" /> APN Team</span>
                   <span className="flex items-center gap-2.5">
                     <Clock className="w-4 h-4 text-apn-cyan" /> 
                     {dateLabel}
                   </span>
                </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: INTEGRATED CONTENT REGISTRY */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-6 pb-32">
          {displayImage && (
             <div className="relative aspect-video w-full -mt-16 mb-20 rounded-[3.5rem] overflow-hidden shadow-3xl border-8 border-background z-20 group">
                <Image 
                  src={displayImage} 
                  alt="" 
                  fill 
                  className="object-cover transition-transform duration-1000 group-hover:scale-105" 
                  unoptimized 
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
             </div>
          )}

          <div className="relative">
            <style dangerouslySetInnerHTML={{ __html: `
              .blog-content { 
                font-size: 1.125rem; 
                line-height: 1.8; 
                color: hsl(var(--muted-foreground)); 
                font-weight: 500;
              }
              .dark .blog-content {
                color: #94a3b8;
              }
              .blog-content h1, .blog-content h2, .blog-content h3 { 
                color: #082A52; 
                margin-top: 2.5em; 
                margin-bottom: 1em; 
                font-weight: 800; 
                line-height: 1.2; 
                text-transform: uppercase; 
                letter-spacing: -0.02em; 
              }
              .dark .blog-content h1, .dark .blog-content h2, .dark .blog-content h3 { 
                color: #ffffff; 
              }
              .blog-content h2 { font-size: 2rem; }
              .blog-content h3 { font-size: 1.5rem; }
              
              .blog-content p { margin-bottom: 2em; }
              
              .blog-content ul, .blog-content ol { 
                margin-bottom: 2em; 
                padding-left: 1.5rem; 
                list-style-type: square; 
              }
              .blog-content li { margin-bottom: 1em; }
              
              .blog-content blockquote {
                margin: 3em 0;
                padding: 2em 3em;
                background: hsl(var(--secondary) / 0.3);
                border-left: 6px solid #0dafbe;
                border-radius: 2rem;
                font-style: italic;
                font-size: 1.25rem;
                color: #082A52;
              }
              .dark .blog-content blockquote {
                background: #ffffff05;
                color: #e2e8f0;
              }
              
              .blog-content img { 
                max-width: 100%; 
                height: auto; 
                border-radius: 2.5rem; 
                box-shadow: 0 40px 100px rgba(0,0,0,0.1); 
                margin: 3em 0; 
                border: 1px solid rgba(0,0,0,0.05); 
              }
              
              .blog-content strong { color: #082A52; font-weight: 900; }
              .dark .blog-content strong { color: #ffffff; }
              
              .blog-content a { color: #0dafbe; text-decoration: underline; font-weight: 700; transition: opacity 0.3s; }
              .blog-content a:hover { opacity: 0.7; }

              .blog-content pre {
                background: #0f172a;
                color: #f8fafc;
                padding: 2em;
                border-radius: 1.5rem;
                overflow-x: auto;
                margin: 2em 0;
                font-family: var(--font-mono);
                font-size: 0.875rem;
              }
              
              ${scopedCss}
            `}} />
            
            <div 
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: cleanHtml }} 
            />
            
            <div className="mt-24 pt-12 border-t border-border/10 flex flex-col sm:flex-row items-center justify-between gap-8">
               <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                     <User className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-0.5">Author Identity</p>
                     <p className="text-base font-black uppercase tracking-tight">APN Editorial Node</p>
                  </div>
               </div>
               
               <div className="flex gap-4">
                  <Link href="/blog">
                    <GlassButton className="h-12 px-10 rounded-full border-primary/20 text-primary group">
                       <ArrowLeft className="w-4 h-4 mr-3 group-hover:-translate-x-1.5 transition-transform" /> 
                       More Insights
                    </GlassButton>
                  </Link>
               </div>
            </div>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
