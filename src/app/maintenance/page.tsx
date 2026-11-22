'use client';

import React, { useEffect, useState } from 'react';
import { 
  Settings, 
  Clock, 
  Loader2, 
  RefreshCcw,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getMaintenanceConfig } from '@/app/actions/maintenance-management';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * APN Maintenance Page - REFINED v2.0
 * 
 * Simplified design with smooth animations and user-friendly language.
 * Forensicially synchronized with the global maintenance registry.
 */
export default function MaintenancePage() {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await getMaintenanceConfig();
      if (res.success) setConfig(res.data);
      setLoading(false);
    }
    load();
  }, []);

  const handleRefresh = async () => {
    setIsChecking(true);
    // Clinical delay to simulate a real connection check
    await new Promise(r => setTimeout(r, 800));
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6 relative overflow-hidden selection:bg-primary/20">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        <div className="glass-card bg-background/60 backdrop-blur-3xl border border-white/20 dark:border-white/10 rounded-[3rem] p-10 md:p-14 text-center space-y-10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)]">
          
          {/* Animated Icon Node */}
          <div className="relative inline-flex mb-2">
            <div className="w-20 h-20 rounded-[2rem] bg-primary/5 border border-primary/20 flex items-center justify-center shadow-inner relative">
               <Settings className="w-10 h-10 text-primary animate-spin-slow" />
               <motion.div 
                 animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                 transition={{ duration: 3, repeat: Infinity }}
                 className="absolute -top-1 -right-1 p-2.5 bg-primary rounded-xl shadow-xl border-2 border-background"
               >
                 <Zap className="w-4 h-4 text-white fill-white" />
               </motion.div>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-none font-headline uppercase">
              We're Making<br/>Improvements
            </h1>
            <p className="text-base text-muted-foreground font-medium leading-relaxed max-w-sm mx-auto">
              {config?.message || "We're currently updating our systems to make things better. We'll be back online very soon."}
            </p>
          </div>

          {/* Compact Info Mesh */}
          <div className="grid grid-cols-2 gap-4">
             <div className="p-5 bg-secondary/20 rounded-2xl border border-border/50 text-center">
                <Clock className="w-4 h-4 text-primary mx-auto mb-2 opacity-60" />
                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Estimate</p>
                <p className="text-xs font-black">Back Soon</p>
             </div>
             <div className="p-5 bg-secondary/20 rounded-2xl border border-border/50 text-center">
                <ShieldCheck className="w-4 h-4 text-primary mx-auto mb-2 opacity-60" />
                <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Status</p>
                <p className="text-xs font-black uppercase">Active Update</p>
             </div>
          </div>

          <div className="pt-4">
            <Button 
              onClick={handleRefresh} 
              disabled={isChecking}
              variant="outline" 
              className="rounded-full px-10 h-12 font-black uppercase tracking-widest text-[10px] gap-3 border-border/50 group bg-background/50 hover:bg-primary hover:text-white transition-all duration-500"
            >
              <RefreshCcw className={cn("w-3.5 h-3.5", isChecking && "animate-spin")} />
              {isChecking ? "Checking Connection..." : "Check if we're back"}
            </Button>
          </div>

          <div className="pt-6 border-t border-border/10 flex flex-col items-center gap-4 opacity-30 select-none">
             <p className="text-[7px] font-black uppercase tracking-[0.6em]">
               APN BUSINESS OS • REGISTRY SECURE
             </p>
          </div>
        </div>
      </motion.div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
}
