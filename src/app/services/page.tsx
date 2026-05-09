'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Database, 
  Search, 
  Zap, 
  Loader2, 
  Terminal, 
  ArrowRight,
  Cpu,
  Globe,
  Layers,
  Activity,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from 'react';
import { CanvasServiceIcon } from "@/components/home/canvas-icons";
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

const SERVICE_CATEGORIES = [
  "All Nodes",
  "Web Development",
  "Mobile Development",
  "Cloud Solutions",
  "AI & Data Science",
  "Cybersecurity",
  "UI/UX Design",
  "IT Consulting"
];

export default function ServicesPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Nodes");
  
  const servicesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'services'), 
      orderBy('priority', 'asc')
    );
  }, [db]);

  const { data: services, isLoading } = useCollection(servicesQuery);

  const filteredServices = useMemo(() => {
    const source = (services && services.length > 0) ? services : FALLBACK_SERVICES;
    return source.filter(s => {
      const isActive = s.isActive !== false;
      const matchesSearch = s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           s.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === "All Nodes" || s.category === activeCategory;
      return isActive && matchesSearch && matchesCategory;
    });
  }, [services, searchTerm, activeCategory]);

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

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-36 xl:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-12 md:mb-20 lg:mb-16 xl:mb-32 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 lg:w-[30rem] h-64 md:h-96 lg:h-[30rem] bg-primary/10 blur-[100px] md:blur-[150px] lg:blur-[200px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 relative z-10">
                <div className="max-w-4xl">
                  <div className="flex items-center gap-3 text-primary mb-4 md:mb-6">
                    <Database className="w-4 h-4 md:w-5 md:h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-[8px] md:text-xs">Capability Registry v5.0</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl md:text-[6rem] lg:text-[7rem] xl:text-[8rem] 2xl:text-[10rem] font-editorial leading-[1] md:leading-[0.85] tracking-tighter uppercase mb-6 md:mb-8">
                    Expert <br className="hidden sm:block" />
                    <span className="text-primary">Ecosystems</span>
                  </h1>
                  <p className="text-sm md:text-xl lg:text-lg xl:text-2xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                    We engineer specialized technical kernels and automated digital flow for mission-critical operations across the planetary mesh.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:pb-4">
                  <div className="relative flex-1 lg:w-[18rem] xl:w-[24rem]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Scan registry..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-12 md:h-14 lg:h-12 xl:h-16 pl-12 bg-secondary/20 border-white/5 rounded-xl md:rounded-2xl focus:ring-primary focus:border-primary transition-all text-xs md:text-sm" 
                    />
                  </div>
                  <div className="bg-secondary/20 border border-white/5 p-2 rounded-xl flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {SERVICE_CATEGORIES.slice(0, 4).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                          "px-4 py-2 rounded-lg text-[8px] md:text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                          activeCategory === cat ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-white/5"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
             </div>
          </div>

          {isLoading && filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 md:py-40 gap-6">
              <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[8px] md:text-[10px]">Synchronizing Registry_Nodes...</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="text-center py-20 md:py-32 lg:py-40 bg-secondary/5 rounded-[2rem] md:rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-xl md:text-2xl lg:text-3xl font-headline font-bold mb-2 uppercase">Node_Path_Empty</p>
              <p className="text-xs md:text-sm lg:text-base text-muted-foreground max-w-xs md:max-w-sm lg:max-w-md mx-auto font-light">No technical capabilities were detected matching the current filter parameters in the V8 mesh layer.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 xl:gap-12">
              {filteredServices.map((service, i) => (
                <Link 
                  href={`/services/${service.id}`} 
                  key={service.id || i}
                  className="group relative flex flex-col rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl p-8 lg:p-10"
                >
                  {/* Holographic Header Telemetry */}
                  <div className="absolute top-0 left-0 right-0 h-12 px-8 flex items-center justify-between z-20 bg-background/40 backdrop-blur-xl border-b border-white/5">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Node_SRV_{String(i+1).padStart(2, '0')}: ONLINE</span>
                     </div>
                     <span className="text-[7px] font-mono font-bold text-primary uppercase tracking-widest opacity-60">V8_MESH_PROTOCOL</span>
                  </div>

                  <div className="mt-10 relative z-10 flex flex-col h-full pt-4">
                     <div className="mb-10 flex justify-between items-start">
                        <div className="p-4 bg-background border border-white/10 rounded-2xl group-hover:border-primary/50 transition-all duration-700 shadow-2xl group-hover:scale-110 group-hover:rotate-3">
                           <CanvasServiceIcon 
                              type={getIconType(service.icon)} 
                              color={getIconColor(service.color)} 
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
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}