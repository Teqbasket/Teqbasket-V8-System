"use client";

import { useEffect, useRef, useState } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { CanvasServiceIcon } from "./canvas-icons";

const TOOL_STEPS = [
  { id: "authorship", label: "Authorship", type: "terminal" as const },
  { id: "versioning", label: "Logic Sync", type: "git" as const },
  { id: "compilation", label: "Kernel Build", type: "compiler" as const },
  { id: "telemetry", label: "Mesh Ops", type: "ops" as const },
];

export function ToolchainFlow() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const [activeStep, setActiveStep] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayTitle = settings?.toolchainTitle || "Toolchain";
  const displayAccent = settings?.toolchainAccent || "Continuum";
  const displaySubtitle = settings?.toolchainSubtitle || "High-performance localized authorship environments.";

  useEffect(() => {
    const interval = setInterval(() => setActiveStep((prev) => (prev + 1) % TOOL_STEPS.length), 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-10 md:py-16 bg-background border-t border-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-8 md:mb-12">
          <div className="flex items-center gap-2 text-primary mb-4">
            <Terminal className="w-4 h-4" />
            <span className="font-bold uppercase tracking-[0.4em] text-[8px]">Developer Core</span>
          </div>
          <h2 className="text-2xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
            {displayTitle} <span className="text-primary">{displayAccent}</span>
          </h2>
          <p className="text-xs md:text-lg text-muted-foreground max-w-xl font-light">
            {displaySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10 w-full mb-8">
          {TOOL_STEPS.map((step, index) => (
            <div key={step.id} className={cn("p-6 rounded-2xl border transition-all duration-1000 tech-card-glow text-center", activeStep === index ? "bg-primary/10 border-primary scale-[1.02]" : "bg-secondary/10 border-white/5 opacity-40")}>
              <div className="mb-4 flex justify-center scale-50 origin-center">
                <CanvasServiceIcon type={step.type} color={activeStep === index ? "#1466CC" : "white"} />
              </div>
              <h3 className="font-headline font-bold text-base mb-1 uppercase">{step.label}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
