import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  ShieldCheck, 
  ChevronRight,
  Briefcase,
  Target,
  Zap,
  Cpu
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Badge } from '@/components/ui/badge';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import type { ManagedContentNode } from '@/types/domain';
import { JobApplicationWizard } from '@/components/careers/job-application-wizard';
import Link from 'next/link';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Career Application Node - STABILIZED v1.0
 * 
 * Clinical public gate for mission initiation.
 * Hosts the multi-step recruitment wizard.
 */

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getVacancyData(slug: string): Promise<ManagedContentNode | null> {
  if (!adminDb) return null;
  
  try {
    const snap = await adminDb.collection('managed_content')
      .where('slug', '==', decodeURIComponent(slug))
      .where('category', '==', 'VACANCY')
      .where('status', '==', 'published')
      .where('isDeleted', '==', false)
      .limit(1)
      .get();

    if (snap.empty) return null;
    
    const doc = snap.docs[0];
    const data = doc.data();

    // Serialize timestamp fields
    const serializedData = {
      ...data,
      createdAt: data.createdAt?.toDate().toISOString(),
      updatedAt: data.updatedAt?.toDate().toISOString(),
      lastPublishedAt: data.lastPublishedAt?.toDate().toISOString(),
    };

    return { id: doc.id, ...serializedData } as ManagedContentNode;
  } catch (e) {
    console.error('[CAREERS REGISTRY] Node resolution failure:', e);
    return null;
  }
}

export default async function JobApplyPage({ params }: PageProps) {
  const { slug } = await params;
  const vacancy = await getVacancyData(slug);

  if (!vacancy) {
    notFound();
  }

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col relative">
        <PageBackground config={{ type: 'gradient', showDots: true, overlayOpacity: 0.2 }} />
        
        {/* PHASE 1: BRANDED HEADER */}
        <section className="relative pt-32 pb-10 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 w-full flex flex-col md:flex-row md:items-end justify-between gap-8 relative z-10">
             <div className="space-y-6">
                <Link 
                  href={`/careers/${slug}`}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground hover:text-primary transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  Back to Role
                </Link>
                <div className="space-y-3">
                   <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-primary uppercase tracking-[0.4em] backdrop-blur-md">
                      <Briefcase className="w-4 h-4" /> Application Initialized
                   </div>
                   <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none font-headline">
                     Join the Mesh: {vacancy.title}
                   </h1>
                </div>
             </div>
             <Badge variant="outline" className="font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest bg-background border-border/50 shadow-sm mb-1">
                NODE-REF: {vacancy.displayId}
             </Badge>
          </div>
        </section>

        {/* PHASE 2: WIZARD ORCHESTRATION */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-32">
           <div className="bg-background/60 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-3xl p-8 md:p-12 lg:p-20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                 <Zap className="w-64 h-64" />
              </div>
              
              <JobApplicationWizard vacancy={vacancy} />
           </div>

           <div className="mt-20 text-center opacity-30 select-none">
              <div className="flex items-center justify-center gap-8">
                 <div className="h-px w-24 bg-foreground" />
                 <ShieldCheck className="w-8 h-8 text-primary" />
                 <div className="h-px w-24 bg-foreground" />
              </div>
              <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground max-w-lg mx-auto mt-6 leading-loose">
                APN-RECRUITMENT-MESH • SECURE IDENTITY INGESTION • REGISTRY STABILIZED
              </p>
           </div>
        </main>
      </div>
    </PublicLayoutShell>
  );
}