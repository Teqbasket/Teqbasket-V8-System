'use client';

import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FolderKanban, 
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
  Calendar,
  Zap,
  ExternalLink,
  Briefcase,
  Share2
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { Separator } from '@/components/ui/separator';

const FALLBACK_PROJECTS = [
  {
    id: 'global-ecommerce-hub',
    title: "Global E-commerce Hub",
    description: "A high-performance retail mesh with real-time inventory synchronization across planetary edge nodes. We engineered a custom V8 runtime for the frontend hydration, resulting in a 40% performance gain compared to terrestrial web engines.\n\nThe architecture utilizes a distributed database mesh for zero-latency global inventory updates, ensuring absolute state consistency during high-concurrency liquidation events.",
    category: "E-commerce",
    client: "Global Retail Node",
    status: "Completed",
    completionDate: "2024-05-14",
    isActive: true,
    tags: ["Next.js", "V8", "Stripe", "Firebase"]
  },
  {
    id: 'ai-support-neural-node',
    title: "AI Support Neural Node",
    description: "Automated customer support using agentic LLM pipelines for instant query resolution. This project involved constructing a specialized neural handshake between user inquiries and architectural kernels.\n\nThe system self-optimizes based on node feedback, reducing manual triage requirements by 85% while maintaining a 99.4% resolution accuracy in technical support clusters.",
    category: "Artificial Intelligence",
    client: "Fintech Core",
    status: "Ongoing",
    completionDate: "2024-06-02",
    isActive: true,
    tags: ["Genkit", "Gemini", "Typescript", "V8"]
  }
];

export default function PortfolioDetailClient({ id }: { id: string }) {
  const db = useFirestore();
  
  const projectRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'projects', id);
  }, [db, id]);

  const { data: remoteProject, isLoading } = useDoc(projectRef);

  const project = useMemo(() => {
    if (remoteProject) return remoteProject;
    return FALLBACK_PROJECTS.find(p => p.id === id);
  }, [remoteProject, id]);

  const projectPlaceholder = PlaceHolderImages.find(img => img.id === "project-ecommerce");

  const handleShareNode = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `Teqbasket Case Study: ${project?.title}`,
          text: project?.description,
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
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Propagating_Case_Study...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <Terminal className="w-16 h-16 text-destructive mb-6 opacity-20" />
        <h1 className="text-4xl font-editorial uppercase mb-4">Project_Node_Not_Found</h1>
        <p className="text-muted-foreground max-w-md mb-8">The project registry could not map the requested ID path in the current V8 mesh. Ensure the node is seeded in the admin panel.</p>
        <Link href="/portfolio">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Return to Portfolio Registry
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-20 md:pt-32 lg:pt-40 pb-20 md:pb-32">
        {/* Breadcrumb & Title Section */}
        <div className="bg-secondary/20 border-y border-white/5 py-12 md:py-16 lg:py-24 mb-12 md:mb-20">
           <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 lg:gap-16">
                 <div className="max-w-5xl">
                    <div className="flex items-center gap-2 text-[10px] lg:text-xs uppercase font-bold tracking-widest text-muted-foreground mb-6 lg:mb-10">
                      <Link href="/portfolio" className="hover:text-primary transition-colors">Case_Study_Hub</Link>
                      <ChevronRight className="w-3 h-3" />
                      <span className="text-primary/60">{project.category}</span>
                    </div>
                    <h1 className="text-4xl lg:text-8xl font-headline font-bold tracking-tight mb-6 leading-none uppercase">{project.title}</h1>
                    <div className="flex flex-wrap items-center gap-6 lg:gap-10 mt-8 md:mt-12">
                       <div className="flex items-center gap-4 lg:gap-6 bg-background/50 border border-white/10 px-6 py-3 rounded-2xl">
                          <Briefcase className="w-5 h-5 text-primary" />
                          <span className="text-xs lg:text-base font-bold text-muted-foreground uppercase tracking-widest">Client: <span className="text-white">{project.client || "Strategic Node"}</span></span>
                       </div>
                       <div className="flex items-center gap-4 lg:gap-6 bg-background/50 border border-white/10 px-6 py-3 rounded-2xl">
                          <Activity className="w-5 h-5 text-green-500 animate-pulse" />
                          <span className="text-xs lg:text-base font-bold text-muted-foreground uppercase tracking-widest">Status: <span className="text-white uppercase">{project.status}</span></span>
                       </div>
                    </div>
                 </div>
                 <div className="flex flex-col sm:flex-row items-stretch gap-4 lg:gap-6 mt-8 md:mt-0">
                    <Button onClick={handleShareNode} variant="outline" size="lg" className="rounded-2xl border-white/10 bg-white/5 gap-4 font-bold uppercase text-xs lg:text-base tracking-[0.2em] h-16 lg:h-24 px-12">
                       <Share2 className="w-5 h-5 lg:w-6 lg:h-6" /> Share Node
                    </Button>
                    {project.externalLink && (
                       <Link href={project.externalLink} target="_blank">
                         <Button size="lg" className="w-full rounded-2xl bg-primary hover:bg-accent text-white gap-4 font-bold uppercase text-xs lg:text-base tracking-[0.2em] h-16 lg:h-24 px-12 lg:px-16 shadow-2xl shadow-primary/20">
                            Launch Live Node <ExternalLink className="w-5 h-5 lg:w-6 lg:h-6" />
                         </Button>
                       </Link>
                    )}
                 </div>
              </div>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
            
            {/* Main Content Node */}
            <div className="lg:col-span-8 space-y-16 md:space-y-24 lg:space-y-32">
              
              {/* Hero Image Section */}
              <div className="relative aspect-video rounded-[2rem] md:rounded-[3rem] lg:rounded-[4rem] overflow-hidden border border-white/5 bg-secondary/10 group shadow-2xl">
                 <Image 
                   src={project.imageUrl || projectPlaceholder?.imageUrl || "https://picsum.photos/seed/teq-p2/1200/800"} 
                   alt={project.title}
                   fill
                   className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-[2s]"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                 <div className="absolute inset-0 border-[20px] md:border-[32px] border-white/5 pointer-events-none" />
                 
                 <div className="absolute top-8 left-8 md:top-12 md:left-12">
                    <Badge className="bg-primary/20 backdrop-blur-2xl text-primary border-primary/20 text-[8px] md:text-xs lg:text-sm uppercase tracking-[0.3em] font-bold px-6 py-3 rounded-full shadow-2xl">
                      PROJECT_VERIFIED_V8
                    </Badge>
                 </div>
              </div>

              {/* Strategic Analysis Section */}
              <div className="p-8 md:p-16 lg:p-24 bg-secondary/10 border border-white/5 rounded-[2rem] md:rounded-[3rem] lg:rounded-[5rem] space-y-12 md:space-y-20 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                   <FolderKanban className="w-40 h-40 text-primary" />
                </div>
                
                <div className="space-y-8 md:space-y-12 relative z-10">
                   <div className="flex items-center gap-6 lg:gap-10 text-primary">
                     <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20">
                       <Database className="w-8 h-8 lg:w-12 lg:h-12" />
                     </div>
                     <h2 className="text-3xl md:text-5xl lg:text-6xl font-headline font-bold uppercase tracking-tight">Technical <span className="text-white">Analysis</span></h2>
                   </div>
                   <div className="text-muted-foreground text-sm md:text-xl lg:text-2xl leading-relaxed font-light max-w-none space-y-6 md:space-y-10">
                      {project.description.split('\n\n').map((para: string, i: number) => (
                        <p key={i}>{para}</p>
                      ))}
                   </div>
                   
                   <Separator className="bg-white/5" />
                   
                   <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                      <div className="space-y-6 lg:space-y-8">
                         <div className="flex items-center gap-4 text-accent">
                            <Activity className="w-6 h-6 lg:w-8 lg:h-8" />
                            <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em]">Efficiency Metrics</h4>
                         </div>
                         <p className="text-xs md:text-lg lg:text-xl text-muted-foreground/80 leading-relaxed font-light italic">
                           "The V8 runtime optimization resulted in a 40% reduction in hydration latency across all planetary edge nodes, ensuring absolute performance."
                         </p>
                      </div>
                      <div className="space-y-6 lg:space-y-8">
                         <div className="flex items-center gap-4 text-primary">
                            <ShieldCheck className="w-6 h-6 lg:w-8 lg:h-8" />
                            <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em]">Zero-Trust Handshake</h4>
                         </div>
                         <p className="text-xs md:text-lg lg:text-xl text-muted-foreground/80 leading-relaxed font-light italic">
                           "Established a secure tunnel mesh for real-time dataset synchronization, fortifying the infrastructure against unauthorized node access."
                         </p>
                      </div>
                   </div>
                </div>
              </div>

              {/* Milestones Node */}
              <div className="space-y-12 md:space-y-20">
                 <h3 className="text-2xl lg:text-5xl font-headline font-bold uppercase tracking-tight text-center lg:text-left">Project <span className="text-primary">Milestones</span></h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
                    {[
                      { title: "Architecture Design", desc: "Mapping high-concurrency data flow.", icon: Cpu },
                      { title: "Kernel Development", desc: "Constructing modular V8 business logic.", icon: Zap },
                      { title: "Security Audit", desc: "Zero-trust penetration and validation.", icon: ShieldCheck },
                      { title: "Global Propagation", desc: "Full mesh deployment across regions.", icon: Globe }
                    ].map((milestone, i) => (
                      <div key={i} className="flex items-start gap-6 lg:gap-10 p-8 lg:p-12 bg-background border border-white/5 rounded-[1.5rem] lg:rounded-[3rem] group hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-500 shadow-2xl">
                         <div className="p-4 lg:p-6 bg-secondary rounded-2xl lg:rounded-3xl border border-white/10 group-hover:scale-110 group-hover:border-primary/50 transition-all duration-500 shrink-0">
                           <milestone.icon className="w-6 h-6 lg:w-10 lg:h-10 text-primary" />
                         </div>
                         <div className="space-y-3 lg:space-y-4">
                           <h4 className="text-lg lg:text-3xl font-headline font-bold uppercase tracking-tighter">{milestone.title}</h4>
                           <p className="text-[10px] lg:text-lg text-muted-foreground leading-relaxed font-light">{milestone.desc}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

            </div>

            {/* Sidebar Node */}
            <div className="lg:col-span-4 space-y-10 md:space-y-16 sticky top-24 lg:top-32 pb-20 lg:pb-0">
              
              {/* Technical Specifications */}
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
                         { label: "Architecture", value: "V8_RUNTIME" },
                         { label: "Language", value: "TYPESCRIPT" },
                         { label: "Deployment", value: "PLANETARY" },
                         { label: "Sync_Rate", value: "14ms" }
                       ].map((spec, i) => (
                         <div key={i} className="flex justify-between items-center text-[10px] lg:text-base">
                            <span className="text-muted-foreground uppercase font-bold tracking-[0.15em]">{spec.label}</span>
                            <span className="font-mono font-bold text-white uppercase">{spec.value}</span>
                         </div>
                       ))}
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-6">
                    <h4 className="text-[9px] lg:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Mesh Tags</h4>
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                       {(project.tags || ["Next.js", "V8", "Firebase", "Stripe"]).map((tag: string) => (
                         <Badge key={tag} variant="outline" className="bg-white/5 border-white/10 text-[7px] lg:text-xs px-3 py-1 uppercase tracking-widest font-mono">
                           {tag}
                         </Badge>
                       ))}
                    </div>
                  </div>

                  <div className="space-y-8">
                     <div className="flex flex-col items-center lg:items-start">
                        <span className="text-[9px] lg:text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Node Capacity</span>
                        <div className="flex items-baseline gap-2">
                           <span className="text-4xl lg:text-7xl font-editorial text-accent leading-none">99.4%</span>
                           <span className="text-[8px] lg:text-xs font-bold text-muted-foreground uppercase">/ MESH</span>
                        </div>
                     </div>
                     <Link href="/estimate" className="block w-full">
                       <Button className="w-full h-16 lg:h-24 bg-primary hover:bg-accent text-white font-bold rounded-2xl lg:rounded-[2.5rem] text-sm lg:text-xl gap-4 shadow-2xl shadow-primary/30 transition-all active:scale-95 uppercase tracking-[0.2em]">
                          <Zap className="w-5 h-5 lg:w-7 lg:h-7 fill-current" /> Initialize Synergy
                       </Button>
                     </Link>
                  </div>
                </div>
              </div>

              {/* Infrastructure Support */}
              <div className="p-10 lg:p-14 bg-secondary/10 border border-white/5 rounded-[2.5rem] space-y-10 shadow-xl">
                 <h4 className="text-[10px] lg:text-sm font-bold uppercase tracking-[0.4em] text-muted-foreground flex items-center gap-4">
                    <Calendar className="w-5 h-5" /> Timeline Registry
                 </h4>
                 
                 <div className="space-y-8">
                    <div className="flex gap-6 items-start group">
                       <div className="p-3 bg-background rounded-xl border border-white/10 group-hover:border-primary/50 transition-colors">
                          <Activity className="w-6 h-6 text-primary" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-sm lg:text-lg font-bold uppercase tracking-tight">Active Sync</p>
                          <p className="text-[10px] lg:text-sm text-muted-foreground leading-relaxed">This node remains in active maintenance mode for ongoing optimization.</p>
                       </div>
                    </div>
                    <div className="flex gap-6 items-start group">
                       <div className="p-3 bg-background rounded-xl border border-white/10 group-hover:border-accent/50 transition-colors">
                          <Calendar className="w-6 h-6 text-accent" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-sm lg:text-lg font-bold uppercase tracking-tight">Completion</p>
                          <p className="text-[10px] lg:text-sm text-muted-foreground leading-relaxed">Initialized on {project.createdAt?.toDate ? project.createdAt.toDate().toLocaleDateString() : "registry boot"}.</p>
                       </div>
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
