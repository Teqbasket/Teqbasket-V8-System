'use client';

import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, 
  Settings, 
  Clock, 
  Loader2, 
  Cpu, 
  RefreshCcw,
  Zap
} from 'lucide-react';
import { getMaintenanceConfig } from '@/app/actions/maintenance-management';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * APN Maintenance Page
 * Shown when global maintenance mode is enabled.
 */
export default function MaintenancePage() {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await getMaintenanceConfig();
      if (res.success) setConfig(res.data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />
      
      <div className="w-full max-w-2xl text-center space-y-12 animate-fade-in-up">
        <div className="inline-flex w-24 h-24 bg-primary/10 rounded-[3rem] items-center justify-center border-2 border-primary/20 shadow-2xl relative">
          <Settings className="w-12 h-12 text-primary animate-spin-slow" />
          <div className="absolute -top-2 -right-2 p-3 bg-primary rounded-2xl shadow-xl">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
        </div>

        <div className="space-y-6">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
            Maintenance<br/>In Progress
          </h1>
          <p className="text-xl text-muted-foreground font-medium max-w-xl mx-auto leading-relaxed">
            {config?.message || "We are currently updating our systems to provide a better experience. We'll be back online shortly."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
          <div className="p-6 bg-secondary/20 rounded-[2rem] border border-border/50 space-y-2">
            <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Estimated Back</p>
            <p className="text-sm font-black">Soon</p>
          </div>
          <div className="p-6 bg-secondary/20 rounded-[2rem] border border-border/50 space-y-2">
            <ShieldAlert className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Status</p>
            <p className="text-sm font-black uppercase">Updating</p>
          </div>
        </div>

        <div className="pt-8">
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline" 
            className="rounded-full px-12 h-14 font-black uppercase tracking-widest text-xs gap-3 border-border/50 group"
          >
            <RefreshCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />
            Check Connection
          </Button>
        </div>

        <div className="pt-12 flex flex-col items-center gap-6 opacity-30 select-none">
          <div className="flex items-center gap-4">
             <div className="h-px w-24 bg-border" />
             <Cpu className="w-6 h-6" />
             <div className="h-px w-24 bg-border" />
          </div>
          <p className="text-[9px] font-black uppercase tracking-[0.5em]">
            APN BUSINESS OS • UNDER MAINTENANCE
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}