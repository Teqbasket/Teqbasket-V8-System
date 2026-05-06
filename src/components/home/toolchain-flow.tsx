"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const TOOL_STEPS = [
  { id: "authorship", label: "V8 Authorship", desc: "Low-latency isolate composition.", type: "terminal" as const },
  { id: "versioning", label: "Logic Sync", desc: "Distributed state synchronization.", type: "git" as const },
  { id: "compilation", label: "Kernel Build", desc: "JIT-optimized tree-shaking.", type: "compiler" as const },
  { id: "telemetry", label: "Mesh Ops", desc: "Planetary monitoring & recovery.", type: "ops" as const },
];

export function ToolchainFlow() {
  const db = useFirestore();
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.toolchainTitle || "Toolchain";
  const displayAccent = settings?.toolchainAccent || "Continuum";
  const displaySubtitle = settings?.toolchainSubtitle || "High-performance localized authorship environments synchronized with global V8 clusters.";

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % TOOL_STEPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const logInterval = setInterval(() => {
      const logs = ["> teq_v8: authorship established", "> git_mesh: sync successful", "> compiler: tree-shaking 14.2kb", "> security: audit PASS"];
      const newLog = logs[Math.floor(Math.random() * logs.length)];
      setTerminalLogs(prev => [newLog, ...prev.slice(0, 3)]);
    }, 2500);
    return () => clearInterval(logInterval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const packets: { x: number; y: number; progress: number; lane: number }[] = [];

    const draw = () => {
      frame++;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const spacing = canvas.width / (TOOL_STEPS.length + (isMobile ? 0 : 1));
      const centerY = canvas.height / 2;

      if (frame % 15 === 0) {
        packets.push({ x: spacing * (activeStep + 1), y: centerY + (Math.floor(Math.random() * 3) - 1) * 15, progress: 0, lane: activeStep });
      }

      packets.forEach((p, idx) => {
        p.progress += 0.025;
        const startX = spacing * (p.lane + 1);
        const endX = spacing * ((p.lane + 1) % TOOL_STEPS.length + 1);
        p.x = startX + (endX - startX) * p.progress;
        
        ctx.beginPath();
        ctx.moveTo(p.x - (isMobile ? 15 : 30), p.y);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = "#1466CC";
        ctx.lineWidth = isMobile ? 1 : 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();

        if (p.progress >= 1) packets.splice(idx, 1);
      });
      requestAnimationFrame(draw);
    };
    const anim = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(anim);
  }, [activeStep]);

  return (
    <section className="py-12 md:py-16 lg:py-20 bg-background border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-10 md:mb-12">
          <div className="flex items-center gap-3 text-primary mb-4 sm:mb-6">
            <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
              <Terminal className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">Developer Core</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-muted-foreground max-w-2xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="relative mb-8 md:mb-12 min-h-[200px] sm:min-h-[250px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6 relative z-10 w-full">
            {TOOL_STEPS.map((step, index) => (
              <div key={step.id} className={cn("p-6 rounded-[1.5rem] border transition-all duration-1000 tech-card-glow text-center", activeStep === index ? "bg-primary/10 border-primary scale-[1.02]" : "bg-secondary/10 border-white/5 opacity-40")}>
                <div className="mb-4 flex justify-center scale-75 origin-center">
                  <CanvasServiceIcon type={step.type} color={activeStep === index ? "#1466CC" : "rgba(255,255,255,0.1)"} />
                </div>
                <h3 className="font-headline font-bold text-lg mb-1">{step.label}</h3>
                <p className="text-[7px] sm:text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-black/50 border border-white/5 rounded-xl p-4 sm:p-6 font-mono text-[10px] sm:text-xs text-primary/70 leading-relaxed shadow-inner">
           {terminalLogs.map((log, i) => (
             <div key={i} className="animate-in fade-in slide-in-from-left-2 duration-500">{log}</div>
           ))}
           <div className="animate-pulse">_</div>
        </div>
      </div>
    </section>
  );
}