"use client";

import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit, doc } from 'firebase/firestore';
import { ArrowRight, Loader2, ShieldCheck, Zap, Activity, ChevronRight, Terminal } from "lucide-react";
import Link from "next/link";
import { CanvasServiceIcon } from "./canvas-icons";
import { useMemo } from 'react';
import { cn } from "@/lib/utils";

const FALLBACK_SERVICES = [
  {
    id: 'v8-cloud-mesh',
    title: "V8 Cloud Mesh",
    description: "High-performance serverless architecture for enterprise scaling at the edge. Optimized for instant hydration.",
    icon: "cloud",
    color: "#1466CC",
    category: "Cloud Solutions",
    isActive: true,
    priority: 1,
    pricing: "FROM_$1,500"
  },
  {
    id: 'ai-neural-kernels',
    title: "AI Neural Kernels",
    description: "Integrated LLM logic for automated edge nodes and agentic flows. Inject intelligence into your runtime.",
    icon: "ai",
    color: "#0CD1F7",
    category: "AI & Data Science",
    isActive: true,
    priority: 2,
    pricing: "FROM_$2,400"
  },
  {
    id: 'mobile-core',
    title: "Mobile Core",
    description: "Native-speed kernels for iOS and Android clusters with zero-latency state sync and V8 consistency.",
    icon: "mobile",
    color: "#10b981",
    category: "Mobile Development",
    isActive: true,
    priority: 3,
    pricing: "FROM_$3,200"
  }
];

export function ServicesOverview() {
  const db = useFirestore();
  
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const servicesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'services'), 
      where('isActive', '==', true),
      orderBy('priority', 'asc'),
      limit(9)
    );
  }, [db]);

  const { data: remoteServices, isLoading } = useCollection(servicesQuery);

  const services = useMemo(() => {
    if (remoteServices && remoteServices.length > 0) return remoteServices;
    return FALLBACK_SERVICES;
  }, [remoteServices]);

  const displayTitle = settings?.servicesTitle || "Expert";
  const displayAccent = settings?.servicesAccent || "Ecosystems";
  const displaySubtitle = settings?.servicesSubtitle || "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.";

  const getIconType = (icon?: string) => {
    const norm = icon?.toLowerCase();
    if (norm === 'code' || norm === 'web') return 'web';
    if (norm === 'smartphone' || norm === 'mobile') return 'mobile';
    return (norm as any) || 'web';
  };

  const getIconColor = (color?: string) => {
    if (color?.startsWith('text-')) {
      if (color.includes('blue')) return '#1466CC';
      if (color.includes('green')) return '#10b981';
      if (color.includes('accent')) return '#0CD1F7';
    }
    return color || '#1466CC';
  };

  return (
    <section className="py-16 md:py-24 lg:py-40 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/[0.02] blur-[150px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 md:mb-20">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-accent mb-6">
              <Zap className="w-5 h-5 fill-current" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Capability Registry v8.4</span>
            </div>
            <h2 className="text-4xl sm:text-6xl md:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-sm md:text-xl text-muted-foreground leading-relaxed font-light">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/services" className="group flex items-center gap-3 text-primary font-bold hover:text-white transition-all text-xs uppercase tracking-[0.2em] bg-white/5 border border-white/10 px-8 h-14 rounded-full shadow-2xl hover:bg-primary">
            View Full Mesh
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading && (!remoteServices || remoteServices.length === 0) ? (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-mono tracking-widest uppercase text-[10px]">Syncing_Capabilities...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
            {services.map((service: any, index: number) => {
               const iconType = getIconType(service.icon);
               const iconColor = getIconColor(service.color);

               return (
                <Link 
                  href={`/services/${service.id}`} 
                  key={service.id || index}
                  className="group relative flex flex-col rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl p-8 lg:p-10"
                >
                  {/* Holographic Header Telemetry */}
                  <div className="absolute top-0 left-0 right-0 h-12 px-8 flex items-center justify-between z-20 bg-background/40 backdrop-blur-xl border-b border-white/5">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Node_SRV_{String(index+1).padStart(2, '0')}: ONLINE</span>
                     </div>
                     <span className="text-[7px] font-mono font-bold text-primary uppercase tracking-widest opacity-60">V8_MESH_PROTOCOL</span>
                  </div>

                  <div className="mt-10 relative z-10 flex flex-col h-full pt-4">
                     <div className="mb-10 flex justify-between items-start">
                        <div className="p-4 bg-background border border-white/10 rounded-2xl group-hover:border-primary/50 transition-all duration-700 shadow-2xl group-hover:scale-110 group-hover:rotate-3">
                           <CanvasServiceIcon 
                              type={iconType} 
                              color={iconColor} 
                           />
                        </div>
                        <div className="text-right space-y-1">
                           <p className="text-[6px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-40">Rate_Node</p>
                           <p className="text-base font-mono font-bold text-white uppercase tracking-tighter">{service.pricing || "ON_INQUIRY"}</p>
                        </div>
                     </div>

                     <div className="space-y-5 mb-10">
                        <div className="flex items-center gap-2 mb-2">
                           <span className="text-[7px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20 uppercase tracking-widest">v8_runtime</span>
                           <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest opacity-60">{service.category}</span>
                        </div>
                        <h3 className="text-3xl lg:text-4xl font-headline font-bold uppercase tracking-tight group-hover:text-primary transition-colors leading-none">{service.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed font-light line-clamp-3 border-l border-white/5 pl-4">
                           {service.description}
                        </p>
                     </div>

                     <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between relative overflow-hidden">
                        <div className="flex gap-6">
                           <div className="flex flex-col gap-0.5">
                              <span className="text-[6px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Efficiency</span>
                              <span className="text-[10px] font-mono font-bold text-white uppercase">99.4%_SYNC</span>
                           </div>
                           <div className="flex flex-col gap-0.5">
                              <span className="text-[6px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Security</span>
                              <span className="text-[10px] font-mono font-bold text-green-500 uppercase flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> ZERO_TRUST</span>
                           </div>
                        </div>
                        <div className="flex items-center gap-3 text-primary group/link">
                           <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Initialize</span>
                           <div className="p-2.5 rounded-xl bg-primary/10 group-hover/link:bg-primary group-hover/link:text-white transition-all duration-500 shadow-xl border border-primary/20">
                             <ArrowRight className="w-4 h-4 group-hover/link:translate-x-0.5 transition-transform" />
                           </div>
                        </div>
                     </div>
                  </div>
                  
                  {/* Scanning Laser Effect */}
                  <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                     <div className="w-full h-[1px] bg-primary/40 shadow-[0_0_20px_rgba(20, 102, 204, 0.6)] absolute top-0 animate-scan-laser" />
                  </div>

                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.03] via-transparent to-accent/[0.03] opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
                  <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}