"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { CanvasServiceIcon } from "./canvas-icons";
import { cn } from "@/lib/utils";
import { ShieldCheck, Zap, Layers, Cpu, Sparkles } from "lucide-react";

const TOOLS = [
  { id: "react", label: "React Native", desc: "Adaptive UI kernels & shared state meshes.", icon: "react" as const, color: "#61DAFB" },
  { id: "nextjs", label: "Next.js V8", desc: "High-velocity edge hydration & SSR logic.", icon: "nextjs" as const, color: "#FFFFFF" },
  { id: "firebase", label: "Firebase Core", desc: "Distributed persistence & zero-trust auth.", icon: "firebase" as const, color: "#FFCA28" },
  { id: "gemini", label: "Gemini AI", desc: "Agentic intelligence & LLM integration.", icon: "gemini" as const, color: "#1466CC" },
  { id: "github", label: "GitHub Mesh", desc: "Distributed version control & CI/CD tunnels.", icon: "github" as const, color: "#8E44AD" },
  { id: "cloudflare", label: "Cloudflare", desc: "Global edge acceleration & DNS security.", icon: "cloudflare" as const, color: "#F39C12" },
  { id: "aws", label: "AWS Cloud", desc: "Planetary-scale infrastructure & S3 clusters.", icon: "aws" as const, color: "#FF9900" },
  { id: "vscode", label: "VS Code", desc: "High-performance IDE authorship kernels.", icon: "vscode" as const, color: "#007ACC" },
  { id: "docker", label: "Docker", desc: "Containerized runtime isolates & deployment.", icon: "docker" as const, color: "#2496ED" },
  { id: "vercel", label: "Vercel", desc: "Atomic deployment pipelines & serverless flow.", icon: "vercel" as const, color: "#666666" },
];

export function ModernToolsCycle() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [mounted, setMounted] = useState(false);
  const [activeTool, setActiveTool] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.toolsTitle || "Powered by";
  const displayAccent = settings?.toolsAccent || "Modern Tools";
  const displaySubtitle = settings?.toolsSubtitle || "We synchronize elite modern technologies into a high-performance ecosystem, ensuring absolute scalability and intelligence at the planetary edge.";

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActiveTool((prev) => (prev + 1) % TOOLS.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let animId: number;
    let isIntersecting = false;

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);

    const draw = () => {
      if (!isIntersecting) {
        animId = requestAnimationFrame(draw);
        return;
      }
      frame++;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      const isMobile = window.innerWidth < 768;
      const isLarge = window.innerWidth > 1024;
      const radius = Math.min(cx, cy) * (isMobile ? 0.65 : isLarge ? 0.6 : 0.6);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      ctx.stroke();
      ctx.setLineDash([]);

      const signalCount = 6;
      for (let i = 0; i < signalCount; i++) {
        const offset = (frame * 0.003 + (i / signalCount)) % 1;
        const angle = offset * Math.PI * 2;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = "hsla(216, 100%, 50%, 0.6)";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#1466CC";
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [mounted]);

  return (
    <section ref={containerRef} className="py-12 md:py-16 lg:py-24 bg-[#050608] border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[300px] h-[300px] md:w-[400px] md:h-[400px] bg-primary/5 blur-[80px] md:blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[200px] h-[200px] md:w-[300px] md:h-[300px] bg-accent/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center mb-10 md:mb-14 lg:mb-20">
          <div className="flex items-center justify-center gap-2 text-primary mb-4">
            <Layers className="w-5 h-5 fill-current" />
            <span className="font-bold uppercase tracking-[0.4em] text-[9px] md:text-xs">Advanced Stack Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-xs md:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative min-h-[350px] sm:min-h-[400px] md:min-h-[500px] flex items-center justify-center overflow-visible">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="relative z-20 w-24 h-24 sm:w-28 sm:h-28 md:w-44 md:h-44 bg-background border border-primary/20 rounded-[1.5rem] sm:rounded-[2.5rem] flex flex-col items-center justify-center text-center p-3 sm:p-5 shadow-[0_0_80px_rgba(20, 102, 204, 0.15)] group transition-all duration-700 hover:border-primary/50">
             <div className="absolute inset-0 rounded-[1.5rem] sm:rounded-[2.5rem] border border-primary/10 animate-ping opacity-10" />
             <div className="p-2 sm:p-2.5 md:p-4 bg-primary/10 rounded-xl mb-1 sm:mb-2 md:mb-3">
                <Cpu className="w-5 h-5 md:w-10 md:h-10 text-primary animate-pulse" />
             </div>
             <h3 className="font-headline font-bold text-[10px] sm:text-xs md:text-lg uppercase tracking-tighter leading-none">TEQ<span className="text-primary">SYNC</span></h3>
             <div className="mt-1 sm:mt-2 flex gap-1 items-center">
                <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[6px] sm:text-[7px] font-mono font-bold text-green-500/80 uppercase">ACTIVE_LINK</span>
             </div>
          </div>

          {mounted && TOOLS.map((tool, i) => {
            const angle = (i / TOOLS.length) * Math.PI * 2 - Math.PI / 2;
            const distance = typeof window !== 'undefined' && window.innerWidth < 768 ? 44 : 38;
            
            return (
              <div 
                key={tool.id}
                className={cn(
                  "absolute z-30 transition-all duration-1000 flex flex-col items-center",
                  activeTool === i ? "scale-105 sm:scale-110" : "opacity-30 grayscale-[0.5]"
                )}
                style={{
                  left: `${50 + Math.cos(angle) * distance}%`,
                  top: `${50 + Math.sin(angle) * distance}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className={cn(
                  "p-2 sm:p-3 md:p-6 bg-secondary/30 backdrop-blur-2xl border rounded-[1rem] sm:rounded-[2.5rem] shadow-2xl transition-all duration-700",
                  activeTool === i ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                )}>
                  <div className="scale-[0.4] sm:scale-[0.6] md:scale-75 lg:scale-90 origin-center">
                    <CanvasServiceIcon type={tool.icon} color={activeTool === i ? tool.color : "rgba(255,255,255,0.2)"} />
                  </div>
                </div>
                <div className={cn(
                  "mt-2 sm:mt-3 text-center max-w-[80px] sm:max-w-[120px] transition-opacity duration-500 hidden sm:block",
                  activeTool === i ? "opacity-100" : "opacity-0"
                )}>
                  <h4 className="font-headline font-bold text-[10px] md:text-sm uppercase tracking-widest" style={{ color: tool.color }}>{tool.label}</h4>
                  <p className="text-[6px] md:text-[8px] text-muted-foreground mt-0.5 font-light leading-relaxed line-clamp-1">{tool.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 md:mt-20 lg:mt-24 grid lg:grid-cols-12 gap-6 sm:gap-8 items-center bg-secondary/10 border border-white/5 p-5 sm:p-8 lg:p-12 rounded-[2rem] sm:rounded-[3rem] relative overflow-hidden group">
           <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 to-transparent" />
           
           <div className="lg:col-span-7 relative z-10">
              <div className="flex items-center gap-2 text-accent mb-4">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-bold uppercase tracking-[0.2em] text-[8px] sm:text-[9px]">Secure Propagation</span>
              </div>
              <h4 className="text-xl sm:text-2xl lg:text-4xl font-headline font-bold mb-3 sm:mb-4 tracking-tight">Technical <span className="text-primary">Synchronization</span></h4>
              <p className="text-[11px] sm:text-sm lg:text-base text-muted-foreground leading-relaxed font-light mb-5 sm:mb-8 max-w-2xl">
                 Our architecture synchronizes elite technical kernels into a singular high-propagation mesh. We leverage V8 runtimes, zero-trust security kernels, and agentic AI pipelines for absolute technical supremacy.
              </p>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                 <div className="px-3 sm:px-5 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2 sm:gap-2.5">
                    <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                    <span className="text-[7px] sm:text-[9px] font-bold uppercase tracking-widest">Low Latency</span>
                 </div>
                 <div className="px-3 sm:px-5 py-1.5 sm:py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2 sm:gap-2.5">
                    <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-accent" />
                    <span className="text-[7px] sm:text-[9px] font-bold uppercase tracking-widest">TEQ Optimized</span>
                 </div>
              </div>
           </div>
           
           <div className="lg:col-span-5 relative z-10">
              <div className="bg-background/40 backdrop-blur-3xl border border-white/10 p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl">
                 <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center pb-2 sm:pb-3 border-b border-white/5">
                       <span className="text-muted-foreground text-[8px] sm:text-xs uppercase tracking-widest">Tool Throughput</span>
                       <span className="font-mono text-primary font-bold text-[10px] sm:text-xs">8.4 GB/s</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 sm:pb-3 border-b border-white/5">
                       <span className="text-muted-foreground text-[8px] sm:text-xs uppercase tracking-widest">Stack Stability</span>
                       <span className="font-mono text-accent font-bold text-[10px] sm:text-xs">99.999%</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-muted-foreground text-[8px] sm:text-xs uppercase tracking-widest">Propagation Node</span>
                       <span className="font-mono text-green-500 font-bold tracking-tighter text-[10px] sm:text-xs">GLOBAL_MESH_ACTIVE</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
