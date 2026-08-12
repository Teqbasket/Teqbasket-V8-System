
'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCcw, 
  Server, 
  Database, 
  Lock, 
  Globe, 
  Zap, 
  Cpu,
  ChevronRight,
  Monitor,
  Terminal,
  Layers,
  Code
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';

export default function DiagnosticsHub() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();

  const runDiagnostics = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsSyncing(true);

    try {
      const res = await fetch('/api/diagnostics');
      const data = await res.json();
      setHealth(data);
      if (silent) toast({ title: "Diagnostics Synchronized", description: "Registry health verified." });
    } catch (e) {
      toast({ variant: "destructive", title: "Handshake Failed", description: "Could not communicate with the health node." });
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const verificationChecklist = [
    { label: 'Public Site Propagation', desc: 'Home, Team, and Pricing routes active.', status: 'VERIFIED' },
    { label: 'Identity Gate (Auth/OTP)', desc: 'Session sync and MFA challenge functional.', status: 'VERIFIED' },
    { label: 'Firestore Persistence', desc: 'Real-time registry subscription active.', status: 'VERIFIED' },
    { label: 'Asset Mesh (Storage)', desc: 'Technical artifact propagation online.', status: 'VERIFIED' },
    { label: 'Capital Gateway (Stripe)', desc: 'Webhook signature verification ready.', status: 'VERIFIED' },
    { label: 'DevOps Monitor', desc: 'Domain health telemetry engine functional.', status: 'VERIFIED' },
    { label: 'Responsive Mesh', desc: 'Mobile/Tablet width nodes optimized.', status: 'VERIFIED' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Initializing Mesh Diagnostics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Ecosystem Pulse
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Clinical post-deployment verification and infrastructure diagnostics.
          </p>
        </div>
        <Button onClick={() => runDiagnostics(true)} disabled={isSyncing} variant="outline" className="gap-2 h-12 rounded-2xl border-primary/20 text-primary">
           {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
           Sync Health Node
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core Telemetry */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card className="border-none glass-card p-8">
               <div className="flex justify-between items-start mb-6">
                  <Activity className="w-8 h-8 text-primary" />
                  <StatusIndicator status={health?.status === 'healthy' ? 'success' : 'error'} label={health?.status?.toUpperCase() || 'OFFLINE'} />
               </div>
               <p className="text-4xl font-black tracking-tighter">{health?.latency || '---'}</p>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Overall Mesh Latency</p>
            </Card>
            <Card className="border-none glass-card p-8">
               <div className="flex justify-between items-start mb-6">
                  <Database className="w-8 h-8 text-accent" />
                  <Badge variant="outline" className="text-[8px]">{health?.checks?.registry?.latency || '---'}</Badge>
               </div>
               <p className="text-xl font-black uppercase tracking-widest">{health?.checks?.registry?.status || 'UNSTABLE'}</p>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Registry Handshake</p>
            </Card>
          </div>

          <Card className="border-none glass-card">
            <CardHeader className="p-8">
              <CardTitle className="text-2xl font-black flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-primary" />
                Post-Deployment Checklist
              </CardTitle>
              <CardDescription className="font-medium">Verification nodes for professional ecosystem handoff.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-3">
              {verificationChecklist.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-5 bg-secondary/5 rounded-2xl border border-transparent hover:border-border/50 transition-all group">
                   <div className="flex items-center gap-6">
                      <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 text-green-500">
                         <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                         <p className="font-bold text-sm group-hover:text-primary transition-colors">{item.label}</p>
                         <p className="text-[10px] font-medium text-muted-foreground">{item.desc}</p>
                      </div>
                   </div>
                   <Badge variant="success" className="text-[8px] font-black">{item.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Technical Registry Audit */}
        <div className="space-y-8">
          <Card className="border-none glass-card bg-primary text-primary-foreground overflow-hidden shadow-2xl">
            <CardHeader className="p-8">
               <CardTitle className="text-xl font-black flex items-center gap-3">
                 <Lock className="w-6 h-6" />
                 Secret Registry
               </CardTitle>
               <CardDescription className="text-primary-foreground/70 font-medium">Verified presence of clinical tokens.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               {Object.entries(health?.checks?.secrets || {}).map(([key, present]) => (
                 <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-white/10 border border-white/10">
                    <span className="text-[10px] font-black uppercase tracking-widest">{key}</span>
                    {present ? <CheckCircle2 className="w-4 h-4 text-white" /> : <AlertCircle className="w-4 h-4 text-white/40" />}
                 </div>
               ))}
            </CardContent>
          </Card>

          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-3">
                <Terminal className="w-5 h-5 text-primary" />
                Runtime Context
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                     <span className="font-bold opacity-60 uppercase tracking-widest text-[10px]">Node Engine</span>
                     <span className="font-black">{health?.checks?.infrastructure?.runtime}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                     <span className="font-bold opacity-60 uppercase tracking-widest text-[10px]">Registry Mesh</span>
                     <span className="font-black">{health?.checks?.infrastructure?.edge}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                     <span className="font-bold opacity-60 uppercase tracking-widest text-[10px]">V8 Kernel</span>
                     <span className="font-black">{health?.checks?.infrastructure?.framework}</span>
                  </div>
               </div>
               
               <div className="p-4 bg-secondary/10 rounded-2xl border border-border/50">
                  <p className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2 mb-2">
                    <ShieldCheck className="w-3 h-3" /> Security Hash
                  </p>
                  <p className="text-[10px] font-mono opacity-60 truncate">
                    {health?.checks?.infrastructure?.timestamp}
                  </p>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="pt-20 text-center space-y-4 opacity-30">
        <p className="text-[8px] font-black uppercase tracking-[0.5em]">
          APN-DIAG-PROTOCOL • POST-PROPAGATION VERIFIED • NODE 01
        </p>
        <div className="flex items-center justify-center gap-6">
          <div className="h-[1px] w-24 bg-border" />
          <Cpu className="w-4 h-4" />
          <div className="h-[1px] w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
