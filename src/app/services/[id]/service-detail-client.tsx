'use client';

import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo, useState, useEffect } from 'react';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Loader2, 
  Terminal, 
  ArrowLeft, 
  ShieldCheck, 
  Globe, 
  CheckCircle2,
  ChevronRight,
  Database,
  Activity,
  Cpu,
  Share2,
  Briefcase
} from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";
import { CanvasServiceIcon } from "@/components/home/canvas-icons";
import { Separator } from '@/components/ui/separator';

const FALLBACK_SERVICES = [
  {
    id: 'v8-cloud-mesh',
    title: "V8 Cloud Mesh",
    description: "High-performance serverless architecture for enterprise scaling at the edge. Our mesh provides absolutely minimal latency by distributing V8 isolates across 140+ planetary regions, ensuring your data is always proximate to the consumer node.",
    icon: "cloud",
    color: "#1466CC",
    category: "Cloud Solutions",
    isActive: true,
    pricing: "From $1,500"
  },
  {
    id: 'ai-neural-kernels',
    title: "AI Neural Kernels",
    description: "Integrated LLM logic for automated edge nodes and agentic flows. We architect specialized AI pipelines that inject intelligence directly into your runtime mesh, enabling autonomous decision-making and high-speed data synthesis.",
    icon: "ai",
    color: "#0CD1F7",
    category: "AI & Data Science",
    isActive: true,
    pricing: "From $2,400"
  },
  {
    id: 'mobile-core',
    title: "Mobile Core",
    description: "Native-speed kernels for iOS and Android clusters with zero-latency state sync. By sharing business logic between web and mobile via V8 runtimes, we ensure absolute consistency and high-fidelity performance across all device nodes.",
    icon: "mobile",
    color: "#10b981",
    category: "Mobile Development",
    isActive: true,
    pricing: "From $3,200"
  }
];

export default function ServiceDetailClient({ id }: { id: string }) {
  const db = useFirestore();
  
  const serviceRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'services', id);
  }, [db, id]);

  const { data: remoteService, isLoading } = useDoc(serviceRef);

  const service = useMemo(() => {
    if (remoteService) return remoteService;
    return FALLBACK_SERVICES.find(s => s.id === id);
  }, [remoteService, id]);

  const getIconType = (icon?: string) => {
    const norm = icon?.toLowerCase();
    if (norm === 'code' || norm === 'web') return 'web';
    if (norm === 'smartphone' || norm === 'mobile') return 'mobile';
    if (norm === 'cloud') return 'cloud';
    if (norm === 'ai') return 'ai';
    if (norm === 'database') return 'database';
    return 'web';
  };

  const getIconColor = (color?: string) => {
    if (color?.startsWith('text-')) {
      if (color.includes('blue')) return '#1466CC';
      if (color.includes('green')) return '#10b981';
      if (color.includes('accent')) return '#0CD1F7';
    }
    return color || '#1466CC';
  };

  const handleShareNode = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `Teqbasket Service: ${service?.title}`,
          text: service?.description,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Node URL Synchronized" });
      }
    } catch (e) {
      await navigator.clipboard.writeText(url);
      toast({ title: "Node URL Synchronized" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Propagating_Capability_Data...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <Terminal className="w-16 h-16 text-destructive mb-6 opacity-20" />
        <h1 className="text-4xl font-editorial uppercase mb-4">Capability_Not_Found</h1>
        <p className="text-muted-foreground max-w-md mb-8">The capability registry could not map the requested ID path in the current mesh. Ensure the node is seeded in the admin panel.</p>
        <Link href="/services">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Return to Registry Catalog
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-20 md:pt-32 lg:pt-40 pb-20 md:pb-32">
        <div className="bg-secondary/20 border-y border-white/5 py-12 md:py-16 lg:py-24 mb-12 md:mb-20">
           <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 lg:gap-16">
                 <div className="max-w-4xl">
                    <div className="flex items-center gap-2 text-[10px] lg:text-xs uppercase font-bold tracking-widest text-muted-foreground mb-6 lg:mb-10">
                      <Link href="/services" className="hover:text-primary transition-colors">Registry_Catalog</Link>
                      <ChevronRight className="w-3 h-3" />
                      <span className="text-primary/60">{service.category}</span>
                    </div>
                    <h1 className="text-4xl lg:text-8xl font-headline font-bold tracking-tight mb-6 leading-none uppercase">{service.title}</h1>
                    <div className="flex flex-wrap items-center gap-6 lg:gap-10 mt-8 md:mt-12">
                       <div className="flex items-center gap-4 lg:gap-6 bg-background/50 border border-white/10 px-6 py-3 rounded-2xl">
                          <Activity className="w-5 h-5 text-green-500 animate-pulse" />
                          <span className="text-xs lg:text-base font-bold text-muted-foreground uppercase tracking-widest">Status: <span className="text-white">Active_Node</span></span>
                       </div>
                       <div className="flex items-center gap-4 lg:gap-6 bg-background/50 border border-white/10 px-6 py-3 rounded-2xl">
                          <Globe className="w-5 h-5 text-primary" />
                          <span className="text-xs lg:text-base font-bold text-muted-foreground uppercase tracking-widest">Mesh: <span className="text-white">V8_Planetary</span></span>
                       </div>
                    </div>
                 </div>
                 <div className="flex flex-col sm:flex-row items-stretch gap-4 lg:gap-6 mt-8 md:mt-0">
                    <Link href="/estimate" className="flex-1">
                      <Button size="lg" className="w-full rounded-2xl bg-primary hover:bg-accent text-white gap-4 font-bold uppercase text-xs lg:text-base tracking-[0.2em] h-16 lg:h-24 px-12 lg:px-20 shadow-2xl shadow-primary/20 transition-all active:scale-95">
                         <Zap className="w-5 h-5 lg:w-6 lg:h-6 fill-current" /> Initialize Protocol
                      </Button>
                    </Link>
                    <Button onClick={handleShareNode} variant="outline" size="lg" className="rounded-2xl border-white/10 bg-white/5 gap-4 font-bold uppercase text-xs lg:text-base tracking-[0.2em] h-16 lg:h-24 px-8 lg:px-12">
                       <Share2 className="w-5 h-5 lg:w-6 lg:h-6" /> Share Node
                    </Button>
                 </div>
              </div>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
            <div className="lg:col-span-8 space-y-16 md:space-y-24 lg:space-y-32">
              <div className="p-8 md:p-16 lg:p-24 bg-secondary/10 border border-white/5 rounded-[2rem] md:rounded-[3rem] lg:rounded-[5rem] space-y-12 md:space-y-20 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                   <CanvasServiceIcon 
                    type={getIconType(service.icon)} 
                    color={getIconColor(service.color)} 
                   />
                </div>
                
                <div className="space-y-8 md:space-y-12 relative z-10">
                   <div className="flex items-center gap-6 lg:gap-10 text-primary">
                     <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20">
                       <Briefcase className="w-8 h-8 lg:w-12 lg:h-12" />
                     </div>
                     <h2 className="text-3xl md:text-5xl lg:text-6xl font-headline font-bold uppercase tracking-tight">Strategic <span className="text-white">Synthesis</span></h2>
                   </div>
                   <div className="text-muted-foreground text-sm md:text-xl lg:text-3xl leading-relaxed font-light max-w-none">
                      {service.description}
                   </div>
                   
                   <Separator className="bg-white/5" />
                   
                   <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                      <div className="space-y-6 lg:space-y-8">
                         <div className="flex items-center gap-4 text-accent">
                            <Activity className="w-6 h-6 lg:w-8 lg:h-8" />
                            <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em]">Throughput Mesh</h4>
                         </div>
                         <p className="text-xs md:text-lg lg:text-xl text-muted-foreground/80 leading-relaxed font-light italic">
                           "Our V8 implementation ensures absolutely minimal latency in high-concurrency environments, architected for mission-critical digital flow."
                         </p>
                      </div>
                      <div className="space-y-6 lg:space-y-8">
                         <div className="flex items-center gap-4 text-primary">
                            <ShieldCheck className="w-6 h-6 lg:w-8 lg:h-8" />
                            <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em]">Security Audit</h4>
                         </div>
                         <p className="text-xs md:text-lg lg:text-xl text-muted-foreground/80 leading-relaxed font-light italic">
                           "Zero-trust kernels are injected at the authorship phase, ensuring your planetary infrastructure is fortified against node breach."
                         </p>
                      </div>
                   </div>
                </div>
              </div>

              <div className="space-y-12 md:space-y-20">
                 <h3 className="text-2xl lg:text-5xl font-headline font-bold uppercase tracking-tight text-center lg:text-left">Capability <span className="text-primary">Matrix</span></h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                    {[
                      { title: "Distributed Runtimes", desc: "Edge-localized V8 isolates for instant hydration.", icon: Cpu },
                      { title: "Neural Logic", desc: "Agentic AI orchestration for automated workflows.", icon: Database },
                      { title: "Zero-Trust Mesh", desc: "Cryptographically verified identity nodes.", icon: ShieldCheck },
                      { title: "Elastic Scaling", desc: "Reactive cluster expansion across global regions.", icon: Globe }
                    ].map((feature, i) => (
                      <div key={i} className="flex items-start gap-6 lg:gap-10 p-8 lg:p-12 bg-background border border-white/5 rounded-[1.5rem] lg:rounded-[3rem] group hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-500 shadow-2xl">
                         <div className="p-4 lg:p-6 bg-secondary rounded-2xl lg:rounded-3xl border border-white/10 group-hover:scale-110 group-hover:border-primary/50 transition-all duration-500 shrink-0">
                           <feature.icon className="w-6 h-6 lg:w-10 lg:h-10 text-primary" />
                         </div>
                         <div className="space-y-3 lg:space-y-4">
                           <h4 className="text-lg lg:text-3xl font-headline font-bold uppercase tracking-tighter">{feature.title}</h4>
                           <p className="text-[10px] lg:text-lg text-muted-foreground leading-relaxed font-light">{feature.desc}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-10 md:space-y-16 sticky top-24 lg:top-32 pb-20 lg:pb-0">
              <div className="bg-[#050608] border border-primary/20 rounded-[2rem] md:rounded-[3rem] p-10 lg:p-16 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:rotate-12 transition-transform duration-1000">
                  <Terminal className="w-20 h-20 lg:w-32 lg:h-32 text-primary" />
                </div>
                <div className="relative z-10 space-y-12 lg:space-y-16">
                  <div className="space-y-6">
                    <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em] text-primary flex items-center gap-4">
                       <Cpu className="w-5 h-5" /> Technical DNA
                    </h4>
                    <div className="space-y-6">
                       {[
                         { label: "Runtime", value: "V8_ISOLATE" },
                         { label: "Deployment", value: "PLANETARY" },
                         { label: "Concurrency", value: "INFINITY" },
                         { label: "State_Mesh", icon: true }
                       ].map((spec, i) => (
                         <div key={i} className="flex justify-between items-center text-[10px] lg:text-base">
                            <span className="text-muted-foreground uppercase font-bold tracking-[0.15em]">{spec.label}</span>
                            {spec.icon ? (
                               <div className="flex gap-1">
                                  <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                                  <div className="w-1 h-1 rounded-full bg-primary animate-pulse delay-75" />
                                  <div className="w-1 h-1 rounded-full bg-accent animate-pulse delay-150" />
                               </div>
                            ) : (
                               <span className="font-mono font-bold text-white uppercase">{spec.value}</span>
                            )}
                         </div>
                       ))}
                    </div>
                  </div>
                  <Separator className="bg-white/10" />
                  <div className="space-y-8">
                     <div className="flex flex-col items-center lg:items-start">
                        <span className="text-[9px] lg:text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Propagation Rate</span>
                        <div className="flex items-baseline gap-2">
                           <span className="text-4xl lg:text-7xl font-editorial text-accent leading-none">{service.pricing || 'Inquiry'}</span>
                           <span className="text-[8px] lg:text-xs font-bold text-muted-foreground uppercase">/ NODE</span>
                        </div>
                     </div>
                     <Link href="/estimate" className="block w-full">
                       <Button className="w-full h-16 lg:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl lg:rounded-[2.5rem] text-sm lg:text-xl gap-4 shadow-2xl shadow-primary/30 transition-all active:scale-95 uppercase tracking-[0.2em]">
                          <Zap className="w-5 h-5 lg:w-7 lg:h-7 fill-current" /> Initialize Discovery
                       </Button>
                     </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
