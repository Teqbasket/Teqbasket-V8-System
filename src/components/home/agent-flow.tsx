"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Cpu, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const FLOW_STEPS = [
  { id: "inquiry", label: "Inquiry", type: "inquiry" as const },
  { id: "analysis", label: "Analysis", type: "analysis" as const },
  { id: "strategy", label: "Strategy", type: "strategy" as const },
  { id: "execution", label: "Build", type: "execution" as const },
  { id: "deployment", label: "Global", type: "deployment" as const },
];

export function AgentFlow() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayTitle = settings?.agentTitle || "Agentic";
  const displayAccent = settings?.agentAccent || "Lifecycle";
  const displaySubtitle = settings?.agentSubtitle || "Our AI agents orchestrate the entire development mesh, from inquiry to propagation.";

  useEffect(() => {
    const interval = setInterval(() => setActiveStep((prev) => (prev + 1) % FLOW_STEPS.length), 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section ref={containerRef} className="py-12 md:py-20 lg:py-24 bg-background/50 border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-12 md:mb-20">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Cpu className="w-5 h-5" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Autonomous Protocols</span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-sm md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10 w-full mb-12">
          {FLOW_STEPS.map((step, index) => (
            <div key={step.id} className={cn("flex flex-col items-center text-center p-6 rounded-2xl border transition-all duration-1000", activeStep === index ? "bg-primary/10 border-primary shadow-lg" : "bg-secondary/10 border-white/5 opacity-40")}>
              <div className="mb-6 scale-50 origin-center"><CanvasServiceIcon type={step.type} color={activeStep === index ? "#1466CC" : "white"} /></div>
              <h3 className="font-headline font-bold text-base uppercase">{step.label}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
