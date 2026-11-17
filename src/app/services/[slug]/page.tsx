
import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  ChevronRight,
  Zap,
  Globe,
  Clock,
  Lock,
  Cpu,
  Share2
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton } from '@/components/shared/glass';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Service Detail Node - RESILIENT RESOLUTION v16.1
 * 
 * Orchestrates clinical discovery using a slug-primary resolution mesh.
 * projects authoritative backgrounds from the metadata registry.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getServiceData(slug: string) {
  if (!adminDb) return { service: null, config: null };
  
  const [nodeSnap, configDoc] = await Promise.all([
    adminDb.collection('managed_content')
      .where('slug', '==', slug)
      .where('isDeleted', '==', false)
      .limit(1)
      .get(),
    adminDb.collection('managed_content').doc('services-configuration').get()
  ]);

  if (nodeSnap.empty) return { service: null, config: null };
  
  const doc = nodeSnap.docs[0];
  const data = doc.data() as ManagedContentNode;

  if (data.category !== 'SERVICE' || data.status !== 'published') {
    return { service: null, config: null };
  }

  return { 
    service: { id: doc.id, ...data }, 
    config: configDoc.exists ? configDoc.data() : null 
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { service, config } = await getServiceData(slug);

  if (!service) return { title: 'Service Not Found' };

  const seoTitle = service.seo?.title || service.title;
  const seoDesc = service.seo?.description || service.description || config?.seo?.description;
  const seoImage = service.seo?.ogImage || service.image || config?.seo?.ogImage;

  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      images: seoImage ? [seoImage] : [],
      type: 'article',
    },
    alternates: {
      canonical: service.seo?.canonicalUrl || `/services/${slug}`,
    },
    robots: {
      index: service.seo?.robotsIndex ?? true,
    }
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { service } = await getServiceData(slug);

  if (!service) {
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
            padding: 60px 40px; 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
            color: #1a1a1a; 
            background: transparent; 
            line-height: 1.8;
            font-size: 18px;
          }
          h1, h2, h3 { color: #082A52; margin-top: 2em; letter-spacing: -0.02em; }
          p { margin-bottom: 1.5em; color: #444; }
          ul, ol { margin-bottom: 1.5em; }
          li { margin-bottom: 0.5em; }
          img { max-width: 100%; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.1); margin: 2em 0; }
          .accent { color: #0C92A1; font-weight: 800; }
          @media (prefers-color-scheme: dark) {
            body { color: #e2e8f0; }
            h1, h2, h3 { color: #38bdf8; }
            p { color: #94a3b8; }
          }
          ${service.body.css || ''}
        </style>
      </head>
      <body>
        <div id="service-payload">
          ${service.body.html || ''}
        </div>
      </body>
    </html>
  `;

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col">
        {/* HERO SECTION WITH DYNAMIC BACKGROUND */}
        <section className="relative pt-40 pb-12 overflow-hidden bg-[#051426]">
          <PageBackground config={service.metadata?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto px-6 w-full space-y-8 text-center md:text-left relative z-10">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4">
                <Link 
                  href="/services"
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 hover:text-white transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  Registry Return
                </Link>
                
                <div className="flex flex-wrap items-center gap-4 justify-center md:justify-end">
                  <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest backdrop-blur-md">
                    SERVICE-ID: {service.displayId}
                  </Badge>
                  <Link href="/bookings/new">
                    <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                      Request Deployment
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </GlassButton>
                  </Link>
                </div>
             </div>

             <div className="space-y-6">
                <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/20 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                   <Zap className="w-4 h-4 fill-current" /> Technical Delivery Mesh
                </div>
                
                <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-white uppercase leading-[0.85] font-headline">
                  {service.title}
                </h1>
                
                <p className="text-lg md:text-2xl text-white/80 max-w-4xl font-medium leading-relaxed tracking-tight">
                  {service.description}
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 pt-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-apn-cyan" /> Global Propagation Active</span>
                   <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-apn-cyan" /> Discovery Stabilized</span>
                   <span className="flex items-center gap-2.5"><ShieldCheck className="w-4 h-4 text-apn-cyan" /> Quality Mesh Verified</span>
                </div>
             </div>
          </div>
        </section>

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32 mt-12">
          <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3.5rem] border border-border/40 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] overflow-hidden min-h-[800px] relative transition-all duration-700 hover:shadow-primary/5">
            <iframe 
              className="w-full h-full min-h-[1000px] border-none"
              title={`${service.title} Technical Specification`}
              srcDoc={previewContent}
              sandbox="allow-same-origin"
            />
            
            <div className="absolute bottom-10 right-10 flex items-center gap-3 px-6 py-3 bg-background/90 dark:bg-black/80 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl opacity-60 hover:opacity-100 transition-opacity">
               <Lock className="w-4 h-4 text-primary" />
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-foreground">Authoritative Registry Projection</span>
            </div>
          </div>

          <div className="mt-20 text-center space-y-8">
            <div className="flex items-center justify-center gap-8 opacity-20">
               <div className="h-px w-24 bg-foreground" />
               <Cpu className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
              APN-SERVICE-ID: {service.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
