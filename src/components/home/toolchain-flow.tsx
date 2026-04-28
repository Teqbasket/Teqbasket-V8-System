"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";
import { Terminal, Code, Cpu, Activity, Share2, ArrowRight, Layers, Database, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const TOOL_STEPS = [
  { id: "authorship", label: "V8 Authorship", desc: "Low-latency isolate composition.", type: "terminal" as const },
  { id: "versioning", label: "Logic Sync", desc: "Distributed state synchronization.", type: "git" as const },
  { id: "compilation", label: "Kernel Build", desc: "JIT-optimized tree-shaking.", type: "compiler" as const },
  { id: "telemetry", label: "Mesh Ops", desc: "Planetary monitoring & edge recovery.", type: "ops" as const },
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
      const logs = ["> teq_v8: authorship established", "> git_mesh: branching successful", "> compiler: tree-shaking 14.2kb", "> security: zero-trust audit PASS"];
      const newLog = logs[Math.floor(Math.random() * logs.length)];
      setTerminalLogs(prev => [newLog, ...prev.slice(0, 5)]);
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
      canvas.width = rect.width;
      canvas.height = rect.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const spacing = canvas.width / (TOOL_STEPS.length + 1);
      const centerY = canvas.height / 2.2;

      if (frame % 15 === 0) {
        packets.push({ x: spacing * (activeStep + 1), y: centerY + (Math.floor(Math.random() * 3) - 1) * 20, progress: 0, lane: activeStep });
      }

      packets.forEach((p, idx) => {
        p.progress += 0.025;
        const startX = spacing * (p.lane + 1);
        const endX = spacing * ((p.lane + 1) % TOOL_STEPS.length + 1);
        p.x = startX + (endX - startX) * p.progress;
        
        ctx.beginPath();
        ctx.moveTo(p.x - 40, p.y);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = "#1466CC";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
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
    <section className="py-20 md:py-32 lg:py-40 bg-background border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-6xl lg:text-[7rem] font-editorial tracking-tighter uppercase mb-8 leading-[0.85]">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-muted-foreground text-base lg:text-xl">
              {displaySubtitle}
            </p>
          </div>
        </div>

        <div className="relative mb-24 min-h-[450px] flex items-center">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none hidden md:block" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10 w-full">
            {TOOL_STEPS.map((step, index) => (
              <div key={step.id} className={cn("p-8 rounded-[2.5rem] border transition-all duration-1000 tech-card-glow text-center", activeStep === index ? "bg-primary/10 border-primary scale-105" : "bg-secondary/10 border-white/5 opacity-40")}>
                <div className="mb-8 flex justify-center">
                  <CanvasServiceIcon type={step.type} color={activeStep === index ? "#1466CC" : "rgba(255,255,255,0.1)"} />
                </div>
                <h3 className="font-headline font-bold text-xl mb-4">{step.label}</h3>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
