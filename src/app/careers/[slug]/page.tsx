import React from 'react';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Clock, 
  Globe, 
  Briefcase, 
  Building2, 
  Zap, 
  Target, 
  Calendar,
  SendHorizontal,
  Info,
  MapPin,
  Users,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { adminDb } from '@/core/firebase/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import Link from 'next/link';
import type { Metadata } from 'next';
import type { ManagedContentNode } from '@/types/domain';
import { format } from 'date-fns';
import { cleanHtmlPayload } from '@/lib/html-utils';
import { PageBackground } from '@/components/shared/page-background';
import { cn } from '@/lib/utils';

/**
 * APN Vacancy Detail Node - STABILIZED v1.0
 * 
 * Clinical public viewport for corporate vacancies.
 * Synchronized with the global VACANCY registry.
 * UPDATED: Apply Now button linked to the Technical Application Protocol form.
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

    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate().toISOString(),
      updatedAt: data.updatedAt?.toDate().toISOString(),
      lastPublishedAt: data.lastPublishedAt?.toDate().toISOString(),
    } as ManagedContentNode;

  } catch (e) {
    console.error('[CAREERS REGISTRY] Node resolution failure:', e);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vacancy = await getVacancyData(slug);

  if (!vacancy) return { title: 'Opening Not Resolved' };

  return {
    title: `${vacancy.title} | Careers at APN WebWorks`,
    description: vacancy.description,
    openGraph: {
      title: vacancy.title,
      description: vacancy.description,
      type: 'article',
    },
    alternates: {
      canonical: `/careers/${slug}`,
    }
  };
}

export default async function VacancyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const vacancy = await getVacancyData(slug);

  if (!vacancy) {
    notFound();
  }

  const sanitizedHtml = cleanHtmlPayload(vacancy.body?.html || '');
  const meta = vacancy.metadata || {};
  
  // Temporal Resolution
  const deadline = meta.deadline ? format(new Date(meta.deadline), 'MMMM dd, yyyy') : 'Open until filled';
  const postedDate = vacancy.lastPublishedAt ? format(new Date(vacancy.lastPublishedAt), 'MMM dd, yyyy') : 'Recently';

  return (
    <PublicLayoutShell>
      <div className="min-h-screen flex flex-col relative">
        
        {/* PHASE 1: BRANDED HERO */}
        <section className="relative pt-40 pb-16 overflow-hidden bg-[#051426]">
          <PageBackground config={{ type: 'gradient', showDots: true, overlayOpacity: 0.2 }} />
          
          <div className="max-w-7xl mx-auto px-6 w-full space-y-10 relative z-10 text-center md:text-left">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4">
                <Link 
                  href="/careers"
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-white/60 hover:text-white transition-all group w-fit"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> 
                  All Vacancies
                </Link>
                
                <div className="flex items-center gap-4 justify-center md:justify-end">
                  <Badge variant="outline" className="bg-white/5 text-white border-white/20 font-mono text-[9px] px-4 h-9 flex items-center uppercase tracking-widest backdrop-blur-md">
                    REF-ID: {vacancy.displayId}
                  </Badge>
                  <Link href={`/careers/${slug}/apply`}>
                    <GlassButton className="px-10 h-12 bg-primary text-primary-foreground border-primary text-[10px] font-black uppercase tracking-[0.15em] shadow-2xl">
                      Apply for this role
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </GlassButton>
                  </Link>
                </div>
             </div>

             <div className="space-y-6">
                <div className="inline-flex items-center gap-3 px-5 py-2 bg-primary/5 rounded-full border border-primary/10 text-[10px] font-black text-apn-cyan uppercase tracking-[0.4em] backdrop-blur-md">
                   <Briefcase className="w-4 h-4" /> Career Discovery Node
                </div>
                
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white uppercase leading-[0.9] font-headline max-w-4xl">
                  {vacancy.title}
                </h1>
                
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                   <span className="flex items-center gap-2.5"><Users className="w-4 h-4 text-apn-cyan" /> {meta.team || 'Engineering'}</span>
                   <span className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-apn-cyan" /> {meta.workMode || 'REMOTE'}</span>
                   <span className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-apn-cyan" /> {meta.employmentType?.replace('_', ' ') || 'FULL TIME'}</span>
                </div>
             </div>
          </div>
        </section>

        {/* PHASE 2: MISSION DETAILS MESH */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-16 lg:py_24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Primary Content Mesh */}
            <div className="lg:col-span-8 space-y-12">
               <div className="bg-white/60 dark:bg-black/20 backdrop-blur-3xl rounded-[3rem] border border-border/40 shadow-xl p-8 md:p-12 lg:p-16 relative overflow-hidden">
                 
                 <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                    <Target className="w-64 h-64" />
                 </div>

                 <style dangerouslySetInnerHTML={{ __html: `
                   .vacancy-content h2, .vacancy-content h3 { color: #082A52; margin-top: 1.5em; margin-bottom: 0.75em; font-weight: 800; line-height: 1.2; text-transform: uppercase; letter-spacing: -0.02em; }
                   .dark .vacancy-content h2, .dark .vacancy-content h3 { color: #38bdf8; }
                   .vacancy-content p { margin-bottom: 1.5em; line-height: 1.8; color: #475569; }
                   .dark .vacancy-content p { color: #94a3b8; }
                   .vacancy-content ul, .vacancy-content ol { margin-bottom: 2em; padding-left: 1.5rem; list-style-type: square; }
                   .vacancy-content li { margin-bottom: 0.75em; font-weight: 500; color: #475569; }
                   .dark .vacancy-content li { color: #94a3b8; }
                   .vacancy-content strong { color: #082A52; font-weight: 900; }
                   .dark .vacancy-content strong { color: #ffffff; }
                   ${vacancy.body.css || ''}
                 `}} />
                 
                 <div className="space-y-8 relative z-10">
                    <div className="space-y-4">
                       <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Mission Description</h3>
                       <p className="text-lg font-medium leading-relaxed text-muted-foreground">{vacancy.description}</p>
                    </div>
                    
                    <div 
                      className="vacancy-content"
                      dangerouslySetInnerHTML={{ __html: sanitizedHtml }} 
                    />
                 </div>
               </div>
            </div>

            {/* Sidebar Meta Mesh */}
            <aside className="lg:col-span-4 space-y-8">
               <GlassCard className="p-10 rounded-[3rem] border-primary/10 space-y-10 sticky top-32">
                  <div className="space-y-2">
                     <h3 className="text-xl font-black uppercase tracking-tight">At a Glance</h3>
                     <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Technical Metadata</p>
                  </div>

                  <div className="space-y-6">
                     {[
                       { label: 'Department', value: meta.team || 'General Operations', icon: Building2 },
                       { label: 'Location Node', value: meta.location || 'Global Mesh', icon: MapPin },
                       { label: 'Work Mesh', value: meta.workMode || 'REMOTE', icon: Globe },
                       { label: 'Contract Tier', value: meta.employmentType?.replace('_', ' ') || 'FULL TIME', icon: Zap },
                       { label: 'Experience', value: meta.experienceLevel || 'Senior Level', icon: Target },
                       { label: 'Terminus', value: deadline, icon: Clock, color: 'text-primary' }
                     ].map((node, i) => (
                        <div key={i} className="flex items-center gap-5 group">
                           <div className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center border border-border group-hover:bg-primary/5 transition-all">
                              <node.icon className={cn("w-4.5 h-4.5 opacity-40 group-hover:opacity-100", node.color || "text-primary")} />
                           </div>
                           <div className="min-w-0">
                              <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">{node.label}</p>
                              <p className="text-xs font-bold truncate uppercase">{node.value}</p>
                           </div>
                        </div>
                     ))}
                  </div>

                  <div className="space-y-3 pt-6 border-t border-border/20">
                     <Link href={`/careers/${slug}/apply`} className="block">
                        <button className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl hover:-translate-y-1 transition-all group">
                           Initialize Application <ArrowRight className="w-4 h-4 ml-2 inline group-hover:translate-x-1" />
                        </button>
                     </Link>
                     <p className="text-[8px] font-black text-center text-muted-foreground uppercase tracking-widest opacity-40">Posted {postedDate}</p>
                  </div>

                  <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                     <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                     <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">
                        Your identity node will be processed forensicially in accordance with our recruitment data protocol.
                     </p>
                  </div>
               </GlassCard>
            </aside>
          </div>
        </main>

        <div className="py-16 text-center opacity-30 select-none border-t border-border/10">
           <ShieldCheck className="w-8 h-8 text-primary mx-auto mb-4" />
           <p className="text-[9px] font-black uppercase tracking-[0.5em] text-foreground">APN-CAREERS-REGISTRY • REGISTRY NODE SECURE</p>
        </div>
      </div>
    </PublicLayoutShell>
  );
}