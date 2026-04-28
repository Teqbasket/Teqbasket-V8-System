"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Zap, Layout, Globe } from "lucide-react";

export function LiveMetrics() {
  const [metrics, setMetrics] = useState({
    construction: 88,
    optimization: 94,
    propagation: 100
  });

  const [agentLog, setAgentLog] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        construction: Math.floor(Math.random() * 10) + 90,
        optimization: Math.floor(Math.random() * 15) + 85,
        propagation: 100
      });
    }, 2000);

    const logInterval = setInterval(() => {
      const actions = [
        "Initializing UI kernel",
        "Generating sitemap",
        "Optimizing media pipeline",
        "Injecting CSS variables",
        "Provisioning Postgres",
        "Scaling V8 clusters",
        "Hydrating React tree",
        "Edge cache warming",
        "Securing auth headers"
      ];
      const newLog = actions[Math.floor(Math.random() * actions.length)];
      setAgentLog(prev => [newLog, ...prev.slice(0, 5)]);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearInterval(logInterval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] lg:text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Layout className="w-3 h-3" /> Engine Construction</span>
            <span>{metrics.construction}%</span>
          </div>
          <Progress value={metrics.construction} className="h-1 bg-white/5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] lg:text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Asset Optimization</span>
            <span>{metrics.optimization}%</span>
          </div>
          <Progress value={metrics.optimization} className="h-1 bg-white/5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] lg:text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> Edge Propagation</span>
            <span>{metrics.propagation}%</span>
          </div>
          <Progress value={metrics.propagation} className="h-1 bg-white/5" />
        </div>
      </div>

      <div className="pt-6 border-t border-white/5">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-primary">Creation Pipeline</h4>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[8px] font-mono text-green-500 uppercase font-bold">Live Build</span>
          </div>
        </div>
        <div className="space-y-2">
          {agentLog.map((log, i) => (
            <div key={i} className="flex items-center gap-2 animate-in slide-in-from-top-1 fade-in">
              <span className="text-[10px] lg:text-[11px] font-mono text-muted-foreground flex items-center gap-2">
                <span className="text-accent/60 w-14 lg:w-16 shrink-0">[{new Date().toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' })}]</span>
                <span className="text-foreground/80 lowercase italic truncate">{log}...</span>
              </span>
            </div>
          ))}
          {agentLog.length === 0 && <span className="text-[10px] lg:text-[11px] font-mono text-muted-foreground italic opacity-50">Connecting to build cluster...</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-4">
        <div className="bg-white/5 rounded-lg p-2 lg:p-3 border border-white/5">
           <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Server Status</p>
           <p className="text-[10px] lg:text-xs font-mono font-bold text-accent">99.9% Uptime</p>
        </div>
        <div className="bg-white/5 rounded-lg p-2 lg:p-3 border border-white/5">
           <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Build Target</p>
           <p className="text-[10px] lg:text-xs font-mono font-bold text-primary">Production</p>
        </div>
      </div>
    </div>
  );
}
