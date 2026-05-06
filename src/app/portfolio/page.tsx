'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FolderKanban, 
  Search, 
  Zap, 
  Loader2, 
  Terminal, 
  ArrowRight,
  Calendar,
  Briefcase,
  Activity,
  Cpu,
  ShieldCheck,
  Globe
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useMemo } from 'react';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

const FALLBACK_PROJECTS = [
  {
    id: 'global-ecommerce-hub',
    title: "Global E-commerce Hub",
    description: "A high-performance retail mesh with real-time inventory synchronization across planetary edge nodes.",
    category: "E-commerce",
    client: "Global Retail Node",
    completionDate: "2024-05-14",
    isActive: true,
    isFeatured: true,
    syncRate: "14ms",
    efficiency: "99.4%"
  },
  {
    id: 'ai-support-neural-node',
    title: "AI Support Neural Node",
    description: "Automated customer support using agentic LLM pipelines for instant query resolution.",
    category: "Artificial Intelligence",
    client: "Fintech Core",
    completionDate: "2024-06-02",
    isActive: true,
    isFeatured: true,
    syncRate: "8ms",
    efficiency: "98.7%"
  }
];

const PROJECT_CATEGORIES = [
  "All Nodes",
  "E-commerce",
  "Fintech",
  "Healthtech",
  "SaaS",
  "Enterprise Solutions",
  "Artificial Intelligence"
];

export default function PortfolioPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Nodes");
  
  const projectsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'projects'), 
      orderBy('priority', 'asc')
    );
  }, [db]);

  const { data: projects, isLoading } = useCollection(projectsQuery);
  const projectPlaceholder = PlaceHolderImages.find(img => img.id === "project-ecommerce");

  const filteredProjects = useMemo(() => {
    const source = (projects && projects.length > 0) ? projects : FALLBACK_PROJECTS;
    return source.filter(p => {
      const isActive = p.isActive !== false;
      const matchesSearch = p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === "All Nodes" || activeCategory === "All Projects" || p.category === activeCategory;
      return isActive && matchesSearch && matchesCategory;
    });
  }, [projects, searchTerm, activeCategory]);

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-36 xl:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-12 md:mb-20 lg:mb-16 xl:mb-24 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 lg:w-[30rem] h-64 md:h-96 lg:h-[30rem] bg-primary/10 blur-[100px] md:blur-[150px] lg:blur-[200px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 relative z-10">
                <div className="max-w-4xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-4 md:mb-6">
                    <FolderKanban className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="font-bold uppercase tracking-[0.4em] text-[8px] md:text-xs">Project Registry v8.4</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl md:text-[6rem] lg:text-[7rem] xl:text-[8rem] font-editorial leading-[1] md:leading-[0.85] tracking-tighter uppercase mb-6 md:mb-8">
                    Selected <br className="hidden sm:block" />
                    <span className="text-primary">Case Studies</span>
                  </h1>
                  <p className="text-sm md:text-xl lg:text-lg xl:text-xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                    A planetary-scale showcase of our high-performance technical engineering, distributed ecosystems, and mission-critical enterprise solutions.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:pb-4">
                  <div className="relative flex-1 lg:w-[16rem] xl:w-[20rem]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Filter projects..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-12 md:h-14 xl:h-16 pl-12 bg-secondary/20 border-white/5 rounded-xl md:rounded-2xl focus:ring-primary focus:border-primary transition-all text-xs" 
                    />
                  </div>
                  <div className="bg-secondary/20 border border-white/5 p-2 rounded-xl flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {PROJECT_CATEGORIES.slice(0, 4).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-[7px] md:text-[9px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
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

          {isLoading && filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 md:py-40 gap-6">
              <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[8px] md:text-[10px]">Synchronizing Case_Study_Nodes...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-20 md:py-32 lg:py-40 bg-secondary/5 rounded-[2rem] md:rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-xl md:text-2xl lg:text-3xl font-headline font-bold mb-2 uppercase">Portfolio_Search_Empty</p>
              <p className="text-xs md:text-sm lg:text-base text-muted-foreground max-w-xs md:max-w-sm lg:max-w-md mx-auto font-light">The requested project node pattern could not be found in the current mesh layer.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-10">
              {filteredProjects.map((project, i) => (
                <Link 
                  href={`/portfolio/${project.id}`} 
                  key={project.id}
                  className="group relative flex flex-col rounded-[2rem] md:rounded-[2.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl"
                >
                  {/* Holographic Header Telemetry */}
                  <div className="absolute top-0 left-0 right-0 h-10 px-6 flex items-center justify-between z-20 bg-background/40 backdrop-blur-md border-b border-white/5">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Node_{String(i+1).padStart(2, '0')}: ONLINE</span>
                     </div>
                     <span className="text-[7px] font-mono font-bold text-primary uppercase tracking-widest">MESH_PROTOCOL_V8</span>
                  </div>

                  <div className="aspect-[16/10] relative overflow-hidden bg-[#0A0C10] mt-10">
                    <Image 
                      src={project.imageUrl || projectPlaceholder?.imageUrl || "https://picsum.photos/seed/teq-p1/800/600"} 
                      alt={project.title}
                      fill
                      className="object-cover opacity-40 group-hover:scale-110 group-hover:opacity-60 transition-all duration-1000"
                    />
                    
                    {/* Scanning Laser Effect */}
                    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                       <div className="w-full h-[2px] bg-primary/50 shadow-[0_0_15px_rgba(20,102,204,0.8)] absolute top-0 animate-scan-laser" />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
                    
                    <div className="absolute top-4 left-4 z-20">
                       <Badge className="bg-primary/20 backdrop-blur-xl text-primary border-primary/20 text-[6px] md:text-[8px] uppercase font-bold tracking-[0.2em] px-3 py-1.5 rounded-lg">
                         {project.category}
                       </Badge>
                    </div>

                    <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between z-20">
                       <div className="space-y-1">
                          <p className="text-[7px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Sync Velocity</p>
                          <p className="text-lg font-mono font-bold text-white">{project.syncRate || "14ms"}</p>
                       </div>
                       <div className="text-right space-y-1">
                          <p className="text-[7px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">Mesh Efficiency</p>
                          <p className="text-lg font-mono font-bold text-accent">{project.efficiency || "99.4%"}</p>
                       </div>
                    </div>
                  </div>
                  
                  <div className="p-6 md:p-8 xl:p-10 flex-1 flex flex-col bg-background/20 backdrop-blur-sm relative z-20">
                    <div className="flex flex-col gap-3 mb-6">
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <div className="p-1.5 bg-primary/10 rounded-lg border border-primary/20">
                          <Briefcase className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-[8px] lg:text-[9px] font-bold uppercase tracking-[0.2em] truncate">{project.client || "Strategic Partnership"}</span>
                      </div>
                      <h3 className="text-2xl lg:text-4xl font-headline font-bold tracking-tight uppercase leading-tight group-hover:text-primary transition-colors">{project.title}</h3>
                    </div>

                    <p className="text-muted-foreground text-[10px] md:text-sm leading-relaxed font-light mb-8 line-clamp-3 border-l border-white/5 pl-4">
                      {project.description}
                    </p>

                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                       <div className="flex gap-4">
                          <div className="flex flex-col gap-0.5">
                             <span className="text-[6px] font-bold text-muted-foreground uppercase">Initialized</span>
                             <span className="text-[8px] font-mono font-bold text-white uppercase">{project.completionDate || "Continuous"}</span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                             <span className="text-[6px] font-bold text-muted-foreground uppercase">Security</span>
                             <span className="text-[8px] font-mono font-bold text-green-500 uppercase flex items-center gap-1"><ShieldCheck className="w-2 h-2" /> AES-256</span>
                          </div>
                       </div>
                       <div className="flex items-center gap-3 text-primary group/link">
                          <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-[0.2em]">Explore Mesh</span>
                          <div className="p-2 rounded-xl bg-primary/10 group-hover/link:bg-primary group-hover/link:text-white transition-all duration-500 shadow-xl">
                            <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                          </div>
                       </div>
                    </div>
                  </div>
                  
                  {/* Glass Shimmer Overlay */}
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.03] via-transparent to-accent/[0.03] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                  <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-20 md:mt-32 xl:mt-40 relative overflow-hidden rounded-[2.5rem] md:rounded-[4rem] bg-[#050608] border border-white/5 p-8 md:p-16 xl:p-24 group text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <div className="w-16 h-16 md:w-20 xl:w-24 md:h-20 xl:h-24 bg-background border border-primary/20 rounded-2xl flex items-center justify-center mb-8 md:mb-10 mx-auto group-hover:scale-110 group-hover:rotate-6 transition-transform duration-700 shadow-2xl">
                 <Cpu className="w-8 h-8 md:w-12 text-primary" />
              </div>
              <h2 className="text-3xl md:text-5xl lg:text-7xl font-editorial uppercase leading-[0.9] tracking-tight mb-8">
                Ready to Architect <br />
                <span className="text-primary">Your Own Kernel?</span>
              </h2>
              <p className="text-sm md:text-lg lg:text-xl text-muted-foreground mb-10 leading-relaxed font-light px-4 lg:px-12">
                Initialize a discovery protocol with our TEQ Assistant to explore potential technical synergy and custom mesh orchestration.
              </p>
              <Link href="/ai-assistant">
                <Button size="lg" className="h-14 md:h-16 lg:h-20 px-8 lg:px-16 rounded-full font-bold text-xs lg:text-xl bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl uppercase tracking-[0.2em] gap-4">
                  <Zap className="w-4 h-4 lg:w-6 lg:h-6" /> Initialize AI Handshake
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx global>{`
        @keyframes scan-laser {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan-laser {
          animation: scan-laser 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
