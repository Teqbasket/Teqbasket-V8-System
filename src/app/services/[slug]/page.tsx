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
  Share2,
  FileCode,
  Shield
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassButton, GlassCard } from '@/components/shared/glass';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Service Detail Node - INTEGRATED ARCHITECTURE v18.0
 * 
 * Clinical public viewport for technical specifications.
 * Orchestrates seamless integration of admin-entered HTML/CSS.
 * 
 * FEATURES:
 * - HTML Sanitization: Strips structural and script nodes.
 * - CSS Scoping: Uses native nesting to isolate styles to the content container.
 * - Theme Sync: Support for Light/Dark modes with brand-consistent typography.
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

  // --- CONTENT CLEANING MESH ---
  // Forensicially strip structural tags and scripts to prevent "mini-website" isolation.
  const rawHtml = service.body.html || '';
  const cleanHtml = rawHtml
    .replace(/<!DOCTYPE.*?>/gi, '')
    .replace(/<html.*?>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head.*?>[\s\S]*?<\/head>/gi, '')
    .replace(/<body.*?>/gi, '')
    .replace(/<\/body>/gi, '')
    .replace(/<script.*?>[\s\S]*?<\/script>/gi, '');

  // --- CSS SCOPING MESH ---
  // Wrap admin CSS in a .service-content selector to prevent global style leakage.
  const scopedCss = service.body.css ? `.service-content { ${service.body.css} }` : '';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col">
        {/* PHASE 1: HERO SECTION - BRAND SYNCHRONIZED */}
        <section className="relative pt-40 pb-16 overflow-hidden bg-[#051426]">
          <PageBackground config={service.metadata?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto px-6 w-full space-y-10 text-center md:text-left relative z-10">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4">
                <Link 
                  href="/services"
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 hover:text-white transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  Registry Hub
                </Link>
                
                <div className="flex flex-wrap items-center gap-4 justify-center md:justify-end">
                  <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest backdrop-blur-md">
                    SERVICE-ID: {service.displayId}
                  </Badge>
                  <Link href="/bookings/new">
                    <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                      Get a Quote
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </GlassButton>
                  </Link>
                </div>
             </div>

             <div className="space-y-6">
                <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                   <Zap className="w-4 h-4 fill-current" /> Technical Capability
                </div>
                
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white uppercase leading-[0.9] font-headline max-w-4xl">
                  {service.title}
                </h1>
                
                <p className="text-lg md:text-2xl text-white/80 max-w-4xl font-medium leading-relaxed tracking-tight">
                  {service.description}
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 pt-6 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-apn-cyan" /> Integrated Mesh</span>
                   <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-apn-cyan" /> Registry Synced</span>
                   <span className="flex items-center gap-2.5"><ShieldCheck className="w-4 h-4 text-apn-cyan" /> Secure Deployment</span>
                </div>
             </div>
          </div>
        </section>

        {/* PHASE 2: INTEGRATED CONTENT REGISTRY */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32 mt-16 lg:mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Main Content Mesh */}
            <div className="lg:col-span-8 space-y-12">
               <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-xl p-8 md:p-12 lg:p-16 relative overflow-hidden">
                 
                 {/* Internal Scoped Atmosphere */}
                 <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                    <FileCode className="w-64 h-64" />
                 </div>

                 {/* Base Typography & Scoped CSS Node */}
                 <style dangerouslySetInnerHTML={{ __html: `
                   /* BASE TYPOGRAPHY MESH */
                   .service-content h1, .service-content h2, .service-content h3 { color: #082A52; margin-top: 1.5em; margin-bottom: 0.75em; font-weight: 800; line-height: 1.2; text-transform: uppercase; letter-spacing: -0.02em; }
                   .dark .service-content h1, .dark .service-content h2, .dark .service-content h3 { color: #38bdf8; }
                   .service-content p { margin-bottom: 1.5em; line-height: 1.8; color: #475569; }
                   .dark .service-content p { color: #94a3b8; }
                   .service-content ul, .service-content ol { margin-bottom: 1.5em; padding-left: 1.5rem; list-style-type: square; }
                   .service-content li { margin-bottom: 0.75em; font-weight: 500; color: #475569; }
                   .dark .service-content li { color: #94a3b8; }
                   .service-content img { max-width: 100%; height: auto; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.05); margin: 2em 0; border: 1px solid rgba(0,0,0,0.05); }
                   .service-content strong { color: #082A52; font-weight: 900; }
                   .dark .service-content strong { color: #ffffff; }
                   .service-content a { color: #0dafbe; text-decoration: underline; font-weight: 700; transition: opacity 0.3s; }
                   .service-content a:hover { opacity: 0.7; }
                   
                   /* TECHNICAL SCOPING MESH: Nested admin styles */
                   ${scopedCss}
                 `}} />
                 
                 <div 
                   className="service-content text-base leading-relaxed relative z-10"
                   dangerouslySetInnerHTML={{ __html: cleanHtml }} 
                 />

                 <div className="mt-16 pt-10 border-t border-border/10 flex items-center gap-4 opacity-40 select-none">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <span className="text-[9px] font-black uppercase tracking-[0.3em]">Verified Technical Protocol • APN Business OS</span>
                 </div>
               </div>
            </div>

            {/* Sidebar Command Mesh */}
            <aside className="lg:col-span-4 space-y-8">
               <GlassCard className="p-10 rounded-[3rem] border-primary/10 space-y-8 sticky top-32">
                  <div className="space-y-2">
                     <h3 className="text-xl font-black uppercase tracking-tight">Deployment Hub</h3>
                     <p className="text-sm font-medium text-muted-foreground leading-relaxed">Initialized for immediate discovery and mission scaling.</p>
                  </div>

                  <div className="space-y-4">
                     <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
                        <span className="text-[9px] font-black uppercase text-muted-foreground">Standard Investment</span>
                        <span className="text-lg font-black text-primary">${service.metadata?.basePrice || 'Custom'}</span>
                     </div>
                     <div className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-border/40">
                        <span className="text-[9px] font-black uppercase text-muted-foreground">Registry Status</span>
                        <Badge variant="success" className="px-3 h-6 font-black uppercase">Active</Badge>
                     </div>
                  </div>

                  <div className="space-y-3">
                     <Link href="/bookings/new" className="block">
                        <button className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:-translate-y-1 transition-all">
                           Start Discovery
                        </button>
                     </Link>
                     <Button variant="outline" className="w-full h-12 rounded-2xl border-border/50 text-[10px] font-black uppercase tracking-widest gap-2">
                        <Share2 className="w-3.5 h-3.5" /> Share Specifications
                     </Button>
                  </div>

                  <div className="pt-6 border-t border-border/20 flex items-center gap-4">
                     <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center border border-accent/20">
                        <Shield className="w-5 h-5 text-accent" />
                     </div>
                     <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                        All technical protocols are governed by the APN Master Service Conditions.
                     </p>
                  </div>
               </GlassCard>
            </aside>
          </div>

          <div className="mt-24 text-center space-y-10">
            <div className="flex items-center justify-center gap-8 opacity-20">
               <div className="h-px w-24 bg-foreground" />
               <Cpu className="w-6 h-6" />
               <div className="h-px w-24 bg-foreground" />
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/40 max-w-lg mx-auto leading-loose">
              APN-SERVICE-NODE: {service.displayId} • ENCRYPTED PROJECTION • ZERO-TRUST ARCHITECTURE • STABILIZED IN REGISTRY NODE 01
            </p>
          </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}
