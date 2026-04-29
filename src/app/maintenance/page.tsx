
'use client';

import { useEffect, useState } from "react";
import { Cpu, Settings, Zap, ShieldCheck, Loader2, Database, Globe } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ParticleBackground } from "@/components/home/particle-background";

export default function MaintenancePage() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + 0.1;
      });
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] flex items-center justify-center p-6 relative overflow-hidden">
      <ParticleBackground />
      
      <div className="max-w-3xl w-full relative z-10 text-center">
        <div className="flex flex-col items-center mb-16">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full animate-pulse" />
            <div className="w-24 h-24 bg-background border border-primary/20 rounded-[2rem] flex items-center justify-center shadow-2xl relative">
              <Settings className="w-12 h-12 text-primary animate-spin" style={{ animationDuration: '4s' }} />
            </div>
          </div>
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full mb-6">
            <Zap className="w-3.5 h-3.5 text-primary fill-current" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">System Calibration In Progress</span>
          </div>

          <h1 className="text-5xl md:text-8xl font-editorial tracking-tighter uppercase mb-6 leading-none">
            Mesh <span className="text-primary">Upgrade</span>
          </h1>
          
          <p className="text-muted-foreground text-lg md:text-xl max-w-xl mx-auto font-light leading-relaxed">
            We are currently propagating critical architectural updates across our planetary edge nodes. The V8 mesh will be back online momentarily.
          </p>
        </div>

        <div className="bg-secondary/10 border border-white/5 backdrop-blur-2xl rounded-[2.5rem] p-10 md:p-14 shadow-2xl space-y-10">
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">Synchronizing Node Layers...</span>
                </div>
                <span className="text-xs font-mono font-bold text-primary">{Math.floor(progress)}%</span>
             </div>
             <Progress value={progress} className="h-1.5 bg-white/5" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MaintenanceStat icon={Database} label="Registry" status="SYNCING" />
            <MaintenanceStat icon={ShieldCheck} label="Security" status="VERIFIED" />
            <MaintenanceStat icon={Globe} label="Edge" status="WARMING" />
            <MaintenanceStat icon={Cpu} label="Isolates" status="STABLE" />
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
             <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                   <Loader2 className="w-5 h-5 text-primary animate-spin" />
                </div>
                <div className="text-left">
                   <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Estimated Recovery</p>
                   <p className="text-sm font-mono font-bold">T-MINUS 14:02</p>
                </div>
             </div>
             <div className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest">
                System_Node: LONDON_4_PRODUCTION
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MaintenanceStat({ icon: Icon, label, status }: { icon: any, label: string, status: string }) {
  return (
    <div className="p-4 bg-background/40 border border-white/5 rounded-2xl flex flex-col items-center gap-3 group hover:border-primary/30 transition-colors">
       <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
       <div className="text-center">
          <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
          <p className="text-[9px] font-mono font-bold text-foreground">{status}</p>
       </div>
    </div>
  );
}
