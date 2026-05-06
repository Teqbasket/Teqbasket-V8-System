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
  Activity
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from 'react';
import { CanvasServiceIcon } from "@/components/home/canvas-icons";
import { cn } from "@/lib/utils";

const FALLBACK_SERVICES = [
  {
    id: 'v8-cloud-mesh',
    title: "V8 Cloud Mesh",
    description: "High-performance serverless architecture for enterprise scaling at the edge.",
    icon: "cloud",
    color: "#1466CC",
    category: "Cloud Solutions",
    isActive: true,
    priority: 1
  },
  {
    id: 'ai-neural-kernels',
    title: "AI Neural Kernels",
    description: "Integrated LLM logic for automated edge nodes and agentic flows.",
    icon: "ai",
    color: "#0CD1F7",
    category: "AI & Data Science",
    isActive: true,
    priority: 2
  },
  {
    id: 'mobile-core',
    title: "Mobile Core",
    description: "Native-speed kernels for iOS and Android clusters with zero-latency state sync.",
    icon: "mobile",
    color: "#10b981",
    category: "Mobile Development",
    isActive: true,
    priority: 3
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
    if (norm === 'code') return 'web';
    if (norm === 'smartphone') return 'mobile';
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
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-36 xl:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-12 md:mb-20 lg:mb-16 xl:mb-32 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 lg:w-[30rem] h-64 md:h-96 lg:h-[30rem] bg-primary/10 blur-[100px] md:blur-[150px] lg:blur-[200px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 relative z-10">
                <div className="max-w-4xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-4 md:mb-6">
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
                  key={service.id}
                  className="group relative flex flex-col rounded-[1.5rem] md:rounded-[2rem] xl:rounded-[3.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl p-6 sm:p-8 xl:p-12"
                >
                  <div className="absolute top-0 right-0 p-6 md:p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <div className="scale-150 transform rotate-12 group-hover:rotate-0 transition-transform duration-1000">
                      <CanvasServiceIcon 
                        type={getIconType(service.icon)} 
                        color={getIconColor(service.color)} 
                      />
                    </div>
                  </div>

                  <div className="relative z-10 mb-8 sm:mb-10 xl:mb-16">
                     <div className="flex items-center justify-between mb-8 sm:mb-12">
                        <div className="p-3 sm:p-5 bg-background border border-white/10 rounded-2xl md:rounded-3xl shadow-2xl group-hover:scale-110 group-hover:border-primary/50 transition-all duration-500">
                          <CanvasServiceIcon 
                            type={getIconType(service.icon)} 
                            color={getIconColor(service.color)} 
                          />
                        </div>
                        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary font-bold text-[7px] md:text-[9px] uppercase px-3 py-1.5 rounded-full tracking-[0.2em]">
                          Node_{String(i+1).padStart(2, '0')}
                        </Badge>
                     </div>

                     <div className="space-y-4 sm:space-y-6">
                        <div className="flex items-center gap-3">
                           <span className="text-[7px] sm:text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest bg-white/5 px-2 py-1 rounded">V8_RUNTIME</span>
                           <span className="text-[7px] sm:text-[9px] font-mono font-bold text-accent uppercase tracking-widest">{service.category}</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl xl:text-5xl font-headline font-bold tracking-tight uppercase leading-none group-hover:text-primary transition-colors">{service.title}</h3>
                        <p className="text-muted-foreground text-xs sm:text-base xl:text-lg leading-relaxed font-light line-clamp-3">
                          {service.description}
                        </p>
                     </div>
                  </div>

                  <div className="mt-auto relative z-10 pt-6 sm:pt-8 xl:pt-12 border-t border-white/5 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[7px] sm:text-[9px] text-muted-foreground uppercase tracking-widest font-bold mb-1 opacity-60">Handshake Type</span>
                      <span className="text-base sm:text-xl xl:text-2xl font-editorial text-accent leading-none">{service.pricing || 'On-Inquiry'}</span>
                    </div>
                    <Button size="icon" variant="ghost" className="w-10 h-10 sm:w-14 sm:h-14 xl:w-20 xl:h-20 rounded-xl sm:rounded-2xl xl:rounded-[2.5rem] bg-white/5 hover:bg-primary transition-all text-primary hover:text-white group-hover:scale-110 shadow-lg group-hover:shadow-primary/20">
                      <ArrowRight className="w-4 h-4 sm:w-6 sm:h-6 xl:w-8 xl:h-8" />
                    </Button>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.02] via-transparent to-accent/[0.02] opacity-0 group-hover:opacity-10 duration-700" />
                </Link>
              ))}
            </div>
          )}

          <div className="mt-20 md:mt-32 xl:mt-56 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-12">
             {[
               { label: "Uptime Node", value: "99.999%", icon: Activity, color: "text-green-500" },
               { label: "Deployment Velocity", value: "14ms", icon: Zap, color: "text-primary" },
               { label: "Global Regions", value: "140+", icon: Globe, color: "text-accent" },
               { label: "Mesh Capacity", value: "Infinite", icon: Layers, color: "text-indigo-400" }
             ].map((stat, i) => (
               <div key={i} className="p-6 sm:p-8 lg:p-12 bg-secondary/10 border border-white/5 rounded-2xl lg:rounded-[3rem] text-center space-y-4 hover:border-white/20 transition-colors shadow-2xl">
                  <div className={cn("p-3 sm:p-4 bg-background border border-white/5 rounded-xl w-fit mx-auto mb-4", stat.color)}>
                     <stat.icon className="w-5 h-5 sm:w-7 sm:h-7" />
                  </div>
                  <p className="text-[7px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">{stat.label}</p>
                  <p className="text-xl sm:text-3xl lg:text-4xl font-headline font-bold text-white uppercase tracking-tighter">{stat.value}</p>
               </div>
             ))}
          </div>
          
          <div className="mt-20 md:mt-32 xl:mt-56 relative overflow-hidden rounded-[2rem] md:rounded-[3rem] xl:rounded-[7rem] bg-[#050608] border border-white/5 p-8 md:p-16 xl:p-32 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[80px] md:blur-[100px] xl:blur-[200px] rounded-full group-hover:bg-primary/10 transition-colors pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
              <div className="w-16 h-16 md:w-20 xl:w-32 md:h-20 xl:h-32 bg-background border border-primary/20 rounded-2xl md:rounded-[1.5rem] xl:rounded-[3rem] flex items-center justify-center mb-8 md:mb-10 xl:mb-14 group-hover:scale-110 transition-transform duration-700 shadow-[0_0_50px_rgba(20, 102, 204, 0.15)]">
                <Cpu className="w-8 h-8 md:w-10 xl:w-16 md:h-10 xl:h-16 text-primary" />
              </div>
              <h2 className="text-3xl md:text-6xl xl:text-[10rem] font-editorial uppercase leading-none tracking-tight mb-6 md:mb-8 xl:mb-12">
                Need a Custom <br />
                <span className="text-primary">Kernel Mesh?</span>
              </h2>
              <p className="text-sm md:text-lg xl:text-2xl text-muted-foreground mb-10 md:mb-12 xl:mb-16 leading-relaxed font-light px-4 lg:px-12">
                Describe your business challenges to our TEQ Assistant and we will architect a specialized technical stack tailored for your enterprise constraints.
              </p>
              <Link href="/ai-assistant">
                <Button size="lg" className="h-12 md:h-16 xl:h-20 px-8 md:px-12 xl:px-16 rounded-full font-bold text-[10px] md:text-lg xl:text-2xl bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl uppercase tracking-[0.2em]">
                  Initialize AI Handshake
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
