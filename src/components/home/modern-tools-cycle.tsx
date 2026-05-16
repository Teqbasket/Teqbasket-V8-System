"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { CanvasServiceIcon } from "./canvas-icons";
import { cn } from "@/lib/utils";
import { ShieldCheck, Zap, Layers, Cpu } from "lucide-react";

const TOOLS = [
  { id: "react", label: "React Native", desc: "Adaptive UI kernels.", icon: "react" as const, color: "#61DAFB" },
  { id: "nextjs", label: "Next.js V8", desc: "Edge hydration logic.", icon: "nextjs" as const, color: "#FFFFFF" },
  { id: "firebase", label: "Firebase Core", desc: "Zero-trust auth.", icon: "firebase" as const, color: "#FFCA28" },
  { id: "gemini", label: "Gemini AI", desc: "Agentic intelligence.", icon: "gemini" as const, color: "#1466CC" },
  { id: "github", label: "GitHub Mesh", desc: "CI/CD tunnels.", icon: "github" as const, color: "#8E44AD" },
  { id: "cloudflare", label: "Cloudflare", desc: "DNS security.", icon: "cloudflare" as const, color: "#F39C12" },
  { id: "aws", label: "AWS Cloud", desc: "S3 clusters.", icon: "aws" as const, color: "#FF9900" },
  { id: "vscode", label: "VS Code", desc: "Authorship kernels.", icon: "vscode" as const, color: "#007ACC" },
  { id: "docker", label: "Docker", desc: "Runtime isolates.", icon: "docker" as const, color: "#2496ED" },
  { id: "vercel", label: "Vercel", desc: "Serverless flow.", icon: "vercel" as const, color: "#666666" },
];

export function ModernToolsCycle() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [mounted, setMounted] = useState(false);
  const [activeTool, setActiveTool] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.toolsTitle || "Powered by";
  const displayAccent = settings?.toolsAccent || "Modern Tools";
  const displaySubtitle = settings?.toolsSubtitle || "We synchronize elite technologies into a high-performance ecosystem at the planetary edge.";

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const interval = setInterval(() => {
      setActiveTool((prev) => (prev + 1) % TOOLS.length);
    }, 3500);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', checkMobile);
    };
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
      
      const radius = Math.min(cx, cy) * (isMobile ? 0.65 : 0.5);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 15]);
      ctx.stroke();
      ctx.setLineDash([]);

      const signalCount = 4;
      for (let i = 0; i < signalCount; i++) {
        const offset = (frame * 0.003 + (i / signalCount)) % 1;
        const angle = offset * Math.PI * 2;
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "hsla(216, 100%, 50%, 0.5)";
        ctx.shadowBlur = 8;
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
  }, [mounted, isMobile]);

  return (
    <section ref={containerRef} className="py-12 md:py-16 bg-[#050608] border-y border-white/5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[250px] h-[250px] md:w-[350px] md:h-[350px] bg-primary/5 blur-[80px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-2 text-primary mb-3">
            <Layers className="w-4 h-4 fill-current" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] md:text-[9px]">Advanced Stack</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-3 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-muted-foreground text-[10px] sm:text-xs lg:text-sm max-w-xl mx-auto leading-relaxed font-light px-4">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative min-h-[250px] sm:min-h-[300px] md:min-h-[350px] flex items-center justify-center overflow-visible">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          
          <div className="relative z-20 w-16 h-20 sm:w-24 sm:h-28 md:w-32 md:h-32 bg-background border border-primary/20 rounded-[1.2rem] sm:rounded-[2rem] flex flex-col items-center justify-center text-center p-3 sm:p-4 shadow-[0_0_60px_rgba(20, 102, 204, 0.12)] group transition-all duration-700 hover:border-primary/50">
             <div className="p-1 sm:p-2 bg-primary/10 rounded-xl mb-1">
                <Cpu className="w-4 h-4 md:w-6 md:h-6 text-primary animate-pulse" />
             </div>
             <h3 className="font-headline font-bold text-[8px] sm:text-xs md:text-sm uppercase tracking-tighter leading-none">TEQ<span className="text-primary">SYNC</span></h3>
             <div className="mt-1 flex gap-1 items-center">
                <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[5px] sm:text-[6px] font-mono font-bold text-green-500/80 uppercase tracking-tighter">ACTIVE</span>
             </div>
          </div>

          {mounted && TOOLS.map((tool, i) => {
            const angle = (i / TOOLS.length) * Math.PI * 2 - Math.PI / 2;
            const distance = isMobile ? 44 : 38;
            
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
                  "p-1.5 sm:p-2 md:p-3 bg-secondary/30 backdrop-blur-2xl border rounded-[0.8rem] sm:rounded-[1.5rem] shadow-xl transition-all duration-700",
                  activeTool === i ? "border-primary bg-primary/5 shadow-primary/20" : "border-white/5"
                )}>
                  <div className="scale-[0.3] sm:scale-[0.4] md:scale-50 lg:scale-60 origin-center">
                    <CanvasServiceIcon type={tool.icon} color={activeTool === i ? tool.color : "rgba(255,255,255,0.15)"} />
                  </div>
                </div>
                <div className={cn(
                  "mt-1 text-center max-w-[60px] sm:max-w-[80px] transition-opacity duration-500 hidden sm:block",
                  activeTool === i ? "opacity-100" : "opacity-0"
                )}>
                  <h4 className="font-headline font-bold text-[7px] md:text-[9px] uppercase tracking-widest leading-none" style={{ color: tool.color }}>{tool.label}</h4>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 md:mt-12 grid lg:grid-cols-12 gap-4 items-center bg-secondary/10 border border-white/5 p-4 sm:p-6 lg:p-8 rounded-[1.5rem] sm:rounded-[2.5rem] relative overflow-hidden">
           <div className="lg:col-span-8 relative z-10">
              <h4 className="text-lg sm:text-xl md:text-2xl font-headline font-bold mb-2 tracking-tight">Technical <span className="text-primary">Synchronization</span></h4>
              <p className="text-[10px] sm:text-xs lg:text-sm text-muted-foreground leading-relaxed font-light mb-4 max-w-2xl">
                 Our architecture leverages V8 runtimes, zero-trust security kernels, and agentic AI pipelines for absolute technical supremacy.
              </p>
              <div className="flex flex-wrap gap-2">
                 <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg flex items-center gap-2">
                    <Zap className="w-3 h-3 text-primary" />
                    <span className="text-[6px] sm:text-[8px] font-bold uppercase tracking-widest">Low Latency</span>
                 </div>
                 <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3 text-accent" />
                    <span className="text-[6px] sm:text-[8px] font-bold uppercase tracking-widest">Zero Trust</span>
                 </div>
              </div>
           </div>
           
           <div className="lg:col-span-4 relative z-10">
              <div className="bg-background/40 backdrop-blur-3xl border border-white/10 p-4 rounded-[1rem] sm:rounded-[1.5rem] shadow-xl">
                 <div className="space-y-2">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                       <span className="text-muted-foreground text-[7px] sm:text-[10px] uppercase tracking-widest font-bold">Throughput</span>
                       <span className="font-mono text-primary font-bold text-[8px] sm:text-xs">8.4 GB/s</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-muted-foreground text-[7px] sm:text-[10px] uppercase tracking-widest font-bold">Node Status</span>
                       <span className="font-mono text-green-500 font-bold tracking-tighter text-[8px] sm:text-xs uppercase">STABLE</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
