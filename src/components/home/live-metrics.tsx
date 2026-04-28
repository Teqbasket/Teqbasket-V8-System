"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Activity, Cpu, Database, Zap } from "lucide-react";

export function LiveMetrics() {
  const [metrics, setMetrics] = useState({
    cpu: 42,
    memory: 68,
    activeAgents: 12
  });

  const [agentLog, setAgentLog] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 30) + 10,
        memory: Math.floor(Math.random() * 20) + 60,
        activeAgents: Math.floor(Math.random() * 5) + 10
      });
    }, 2000);

    const logInterval = setInterval(() => {
      const actions = ["Inference request", "Shard optimization", "Tokenizing stream", "Buffer cleared", "Sync complete"];
      const newLog = actions[Math.floor(Math.random() * actions.length)];
      setAgentLog(prev => [newLog, ...prev.slice(0, 4)]);
    }, 3500);

    return () => {
      clearInterval(interval);
      clearInterval(logInterval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> Core Load</span>
            <span>{metrics.cpu}%</span>
          </div>
          <Progress value={metrics.cpu} className="h-1 bg-white/5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Database className="w-3 h-3" /> Mem Fabric</span>
            <span>{metrics.memory}%</span>
          </div>
          <Progress value={metrics.memory} className="h-1 bg-white/5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Agents Live</span>
            <span>{metrics.activeAgents}</span>
          </div>
          <Progress value={(metrics.activeAgents / 20) * 100} className="h-1 bg-white/5" />
        </div>
      </div>

      <div className="pt-6 border-t border-white/5">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4">Process Feed</h4>
        <div className="space-y-2">
          {agentLog.map((log, i) => (
            <div key={i} className="flex items-center gap-2 animate-in slide-in-from-top-1 fade-in">
              <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span className="text-[11px] font-mono text-muted-foreground">
                <span className="text-accent/60">[{new Date().toLocaleTimeString([], { hour12: false })}]</span> {log}
              </span>
            </div>
          ))}
          {agentLog.length === 0 && <span className="text-[11px] font-mono text-muted-foreground italic">Initializing agents...</span>}
        </div>
      </div>
    </div>
  );
}
