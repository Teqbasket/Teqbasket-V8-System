'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Loader2, 
  ShieldCheck,
  ArrowRight,
  Globe,
  Smartphone,
  BarChart3,
  Monitor,
  LayoutGrid,
  Cloud,
  ShoppingCart,
  Palette,
  Search,
  RefreshCcw,
  Megaphone,
  Cpu,
  Layers,
  MessageSquare, 
  FileText,
  Zap as ZapIcon,
  Target,
  Settings2,
  Users,
  ChevronRight,
  Headset,
  Box,
  MonitorCheck,
  ArrowUpRight,
  Send,
  HelpCircle,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw
} from 'lucide-react';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import images from '@/app/lib/placeholder-images.json';
import { PageBackground } from '@/components/shared/page-background';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';

/**
 * APN Services Hub - ARCHITECTURAL UPDATE v5.1
 * 
 * High-fidelity clinical viewport optimized for zero-latency discovery.
 * STABILIZED: Fixed sidebar overlap and implemented internal scroll registry.
 * HARDENED: Recalibrated hero spacing and category mesh.
 */

const ICON_MAP: Record<string, any> = {
  'Globe': Globe, 
  'Smartphone': Smartphone, 
  'BarChart3': BarChart3, 
  'Monitor': Monitor, 
  'LayoutGrid': LayoutGrid, 
  'Cloud': Cloud, 
  'ShoppingCart': ShoppingCart, 
  'Palette': Palette, 
  'Search': Search, 
  'RefreshCcw': RefreshCcw, 
  'ShieldCheck': ShieldCheck, 
  'Megaphone': Megaphone, 
  'Cpu': Cpu, 
  'Layers': Layers, 
  'MessageSquare': MessageSquare, 
  'FileText': FileText, 
  'Zap': Zap, 
  'Target': Target, 
  'Headset': Headset, 
  'Box': Box, 
  'Lightbulb': Zap
};

export default function ServicesPage() {
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'services-configuration');
  
  // 1. Registry Handshake: Categories (Resilient Query)
  const { data: rawCategories, loading: loadingCategories } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'SERVICE_CATEGORY'), 
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Services (Resilient Query)
  const { data: sortedServices, loading: loadingServices, error: queryError } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'SERVICE'), 
      where('status', '==', 'published'),
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ]
  );

  const hero = config || {
    badge: 'OUR SERVICES',
    title: 'Digital Solutions \nfor a Smarter Tomorrow',
    subtitle: 'From idea to execution, we deliver innovative solutions that help your business grow, automate and succeed.',
    handwritten: 'Your Growth Partner',
    bgImage: images['services-hero'].url
  };

  const stats = config?.servicesStats || [
    { label: 'Categories', value: '10+', icon: 'Box' },
    { label: 'Happy Clients', value: '500+', icon: 'Users' },
    { label: 'Satisfaction', value: '98%', icon: 'ShieldCheck' }
  ];

  const SIDEBAR_ITEMS = useMemo(() => {
     const base = [{ label: 'All Services', icon: LayoutGrid, id: 'all' }];
     const mapped = rawCategories.map((c: any) => ({ 
       label: c.title, 
       icon: ICON_MAP[c.icon] || Target, 
       id: c.id 
     }));
     return [...base, ...mapped];
  }, [rawCategories]);

  const filteredServices = useMemo(() => {
    if (activeCategoryId === 'all') return sortedServices;
    return sortedServices.filter(s => s.metadata?.serviceCategoryId === activeCategoryId);
  }, [sortedServices, activeCategoryId]);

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
        <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
           <p className="text-xs font-mono text-destructive leading-relaxed font-mono whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const loading = loadingConfig || loadingServices || loadingCategories;

  if (loading && sortedServices.length === 0) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Services Mesh...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HERO - CALIBRATED SPACING */}
        <section className="relative min-h-[400px] lg:h-[550px] flex items-center overflow-hidden">
          <PageBackground config={hero.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-20 pb-10">
            <div className="lg:col-span-7 space-y-5 animate-fade-in-up text-center lg:text-left">
              <p className="text-apn-cyan text-[10px] font-black uppercase tracking-[0.4em]">{hero.badge}</p>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] font-headline text-foreground whitespace-pre-wrap">
                {hero.title?.split('\n').map((line: string, i: number, arr: any[]) => (
                  <React.Fragment key={i}>
                    <span className={cn(i === arr.length - 1 ? "text-gradient" : "")}>{line}</span>
                    {i < arr.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h1>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/70 font-medium leading-relaxed max-xl mx-auto lg:mx-0 leading-relaxed tracking-tight opacity-90 px-2 md:px-0">
                {hero.subtitle}
              </p>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/10 max-w-2xl">
                 {stats.map((stat: any, i: number) => {
                   const Icon = ICON_MAP[stat.icon] || Box;
                   return (
                    <div key={i} className="flex items-center gap-3 group">
                       <div className="w-9 h-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                          <Icon className="w-4.5 h-4.5 text-primary" />
                       </div>
                       <div>
                          <p className="text-base font-black leading-none">{stat.value}</p>
                          <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mt-1">{stat.label}</p>
                       </div>
                    </div>
                   );
                 })}
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-center justify-center">
               <div className="relative transform rotate-[-12deg] mb-12 ml-20">
                  <p className="font-headline italic text-3xl text-white/40 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    {hero.handwritten}
                  </p>
               </div>
               <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-end gap-2 text-[9px] font-black uppercase tracking-[0.6em] text-foreground/20 select-none">
                  <p>IDEAS</p><p>TECHNOLOGY</p><p>PEOPLE</p><p>IMPACT</p>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: MAIN CONTENT MESH */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto space-y-12">
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                 <div className="space-y-2">
                    <p className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">WHAT WE OFFER</p>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none">Our Services</h2>
                 </div>
                 <div className="flex flex-col sm:flex-row items-center gap-10">
                    <p className="text-sm font-medium text-muted-foreground max-w-xs leading-snug">
                       A complete range of digital services to transform your ideas into powerful solutions.
                    </p>
                    <Link href="/bookings/new">
                       <button className="px-10 h-14 bg-gradient-to-r from-apn-navy to-apn-cyan text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center justify-center gap-4 shadow-xl hover:-translate-y-1 transition-all group">
                          Discuss Your Project <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                       </button>
                    </Link>
                 </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-10">
                 
                 {/* REDESIGNED SIDEBAR: Category Registry Mesh with Sticky Stabilization */}
                 <aside className="w-full lg:w-72 shrink-0">
                    <div className="lg:sticky lg:top-24 space-y-6">
                      <Card className="p-3 border-border/50 bg-white/50 dark:bg-secondary/10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden">
                         <div className="space-y-1.5 max-h-[calc(100vh-400px)] overflow-y-auto custom-scrollbar p-1">
                            {SIDEBAR_ITEMS.map((item) => (
                              <button 
                                key={item.id} 
                                onClick={() => setActiveCategoryId(item.id)}
                                className={cn(
                                  "w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-left transition-all duration-500 group relative border-2",
                                  activeCategoryId === item.id 
                                    ? "bg-primary text-primary-foreground border-primary shadow-[0_10px_20px_rgba(var(--primary),0.2)] scale-[1.02] z-10" 
                                    : "bg-transparent border-transparent text-muted-foreground hover:bg-primary/5 hover:border-primary/10 hover:text-primary"
                                )}
                              >
                                 <item.icon className={cn(
                                   "w-4.5 h-4.5 transition-all duration-500", 
                                   activeCategoryId === item.id ? "text-white" : "text-primary group-hover:scale-110"
                                 )} />
                                 <span className="text-[10px] font-black uppercase tracking-[0.15em]">{item.label}</span>
                                 {activeCategoryId === item.id && (
                                    <div className="ml-auto">
                                       <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                    </div>
                                 )}
                              </button>
                            ))}
                         </div>
                      </Card>

                      <Card className="p-8 border-none bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-6 text-center shadow-inner relative overflow-hidden shrink-0">
                         <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12"><MessageSquare className="w-16 h-16" /></div>
                         <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-2">
                            <MessageSquare className="w-6 h-6 text-primary" />
                         </div>
                         <div className="space-y-2 relative z-10">
                            <h4 className="text-sm font-black uppercase tracking-tight">Need Help?</h4>
                            <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">Talk to our experts to find the right solution.</p>
                         </div>
                         <Link href="/bookings/new" className="block relative z-10">
                            <button className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[9px] tracking-widest gap-2 flex items-center justify-center shadow-lg hover:bg-apn-cyan transition-all group">
                               Start Consultation <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1" />
                            </button>
                         </Link>
                      </Card>
                    </div>
                 </aside>

                 {/* Services Discovery Grid */}
                 <div className="flex-1">
                    {queryError ? (
                      <div className="py-24 text-center space-y-6">
                        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                        <div className="space-y-2">
                          <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                        </div>
                        {renderDiagnosticPanel(queryError)}
                        <Button variant="outline" className="mt-6 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive" onClick={() => window.location.reload()}>
                          <RotateCcw className="w-4 h-4" /> Retry Handshake
                        </Button>
                      </div>
                    ) : filteredServices.length === 0 ? (
                      <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                         <HelpCircle className="w-12 h-12 mx-auto mb-4" />
                         <p className="text-xs font-black uppercase tracking-widest">No services resolved for this segment</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                        {filteredServices.map((node: any, idx: number) => {
                          const IconComp = ICON_MAP[node.icon || 'Zap'] || ZapIcon;
                          return (
                            <motion.div
                              key={node.id}
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.05, duration: 0.6 }}
                              viewport={{ once: true }}
                            >
                              <Link href={`/services/${node.slug}`}>
                                <Card className="group p-0 overflow-hidden flex flex-col h-full bg-card/60 border-border/40 shadow-xl hover:shadow-primary/5 hover:-translate-y-2 transition-all duration-700 rounded-[2.5rem] cursor-pointer">
                                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary/50">
                                      {node.image ? (
                                        <Image src={node.image} alt={node.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-110" unoptimized />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center opacity-10 bg-primary/5"><IconComp className="w-12 h-12" /></div>
                                      )}
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                                    </div>
                                    <div className="p-8 space-y-6 flex-1 flex flex-col">
                                      <div className="space-y-2">
                                          <p className="text-primary text-[8px] font-black uppercase tracking-[0.2em]">{rawCategories.find((c: any) => c.id === node.metadata?.serviceCategoryId)?.title || 'TECHNICAL'}</p>
                                          <h3 className="text-xl font-black tracking-tight leading-tight uppercase font-headline">{node.title}</h3>
                                          <p className="text-[11px] font-medium text-muted-foreground leading-relaxed line-clamp-2">{node.description}</p>
                                      </div>
                                      <div className="pt-6 mt-auto border-t border-border/10 flex items-center justify-between">
                                          <div>
                                            <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mb-1 opacity-60">STARTING AT</p>
                                            <p className="text-lg font-black leading-none">${node.metadata?.basePrice || 'Custom'}</p>
                                          </div>
                                          <div className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                                            Learn More <ChevronRight className="w-3.5 h-3.5" />
                                          </div>
                                      </div>
                                    </div>
                                </Card>
                              </Link>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                 </div>
              </div>
           </div>
        </section>

        {/* TERMINUS NODE */}
        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em]">
             APN-SERVICES-STABILIZED • GLOBAL DELIVERY MESH
           </p>
        </div>
      </main>
    </PublicLayoutShell>
  );
}
