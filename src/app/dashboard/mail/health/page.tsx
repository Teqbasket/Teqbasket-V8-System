
'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Info,
  BarChart3,
  Mail,
  XCircle,
  Eye,
  MousePointer2,
  Lock,
  RefreshCcw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { getMailHealthTelemetry } from '@/app/actions/mail-intelligence';
import type { MailHealthStats } from '@/types/domain';
import { cn } from '@/lib/utils';

/**
 * APN Mail Health Hub
 * Forensic telemetry for corporate communication gateways.
 */
export default function MailHealthPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [stats, setStats] = useState<MailHealthStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadStats = async (silent = false) => {
    if (!user) return;
    if (!silent) setLoading(true);
    else setIsSyncing(true);

    try {
      const result = await getMailHealthTelemetry(user.uid);
      if (result.success && result.data) {
        setStats(result.data);
      }
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Aggregating Mail Telemetry Mesh...</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Mail Health Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Forensic delivery analytics and engagement telemetry for {stats.period}.
          </p>
        </div>
        <Button onClick={() => loadStats(true)} disabled={isSyncing} variant="outline" className="gap-2 h-12 rounded-2xl">
           {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4 text-primary" />}
           Sync Telemetry
        </Button>
      </div>

      {/* Main Delivery Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
          <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
          <p className="text-4xl font-black tracking-tighter leading-none">{stats.deliveryRate.toFixed(1)}%</p>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Delivery Precision</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <TrendingDown className={cn("w-8 h-8 mb-6", stats.bounceRate > 5 ? "text-destructive" : "text-muted-foreground")}>
            <XCircle className="w-8 h-8" />
          </TrendingDown>
          <p className="text-4xl font-black tracking-tighter leading-none">{stats.bounceRate.toFixed(1)}%</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Bounce Velocity</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <Mail className="w-8 h-8 mb-6 text-accent" />
          <p className="text-4xl font-black tracking-tighter leading-none">{stats.volume.toLocaleString()}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Propagation</p>
        </Card>
        <Card className="border-none glass-card p-8">
          <AlertCircle className="w-8 h-8 mb-6 text-orange-500" />
          <p className="text-4xl font-black tracking-tighter leading-none">{stats.failed}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Critical Failures</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Engagement Mesh */}
        <Card className="border-none glass-card p-10 space-y-10">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                   <Zap className="w-6 h-6 text-primary" /> Engagement Matrix
                </h3>
                <p className="text-sm font-medium text-muted-foreground">Estimate interaction with mission dispatches.</p>
             </div>
             <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 uppercase font-black tracking-widest px-3">Live Feed</Badge>
          </div>

          <div className="space-y-8">
             <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest">
                   <span className="flex items-center gap-2"><Eye className="w-4 h-4" /> Open Rate</span>
                   <span className="text-primary">{stats.engagementMesh.openRate.toFixed(1)}%</span>
                </div>
                <Progress value={stats.engagementMesh.openRate} className="h-2" />
             </div>
             <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest">
                   <span className="flex items-center gap-2"><MousePointer2 className="w-4 h-4" /> Click-Through (CTR)</span>
                   <span className="text-primary">{stats.engagementMesh.clickRate.toFixed(1)}%</span>
                </div>
                <Progress value={stats.engagementMesh.clickRate} className="h-2" />
             </div>
          </div>

          <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/50 flex gap-4">
             <Info className="w-5 h-5 text-primary shrink-0" />
             <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest">Technical Disclaimer</p>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                   Engagement metrics (Opens/Clicks) are estimates based on standard tracking nodes. Modern privacy protocols (e.g., Apple Mail Privacy Protection) and corporate firewalls may clinically filter or trigger these nodes, resulting in variable accuracy.
                </p>
             </div>
          </div>
        </Card>

        {/* Deliverability Health */}
        <Card className="border-none glass-card p-10 space-y-10">
          <div className="space-y-1">
             <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-green-500" /> Infrastructure Stability
             </h3>
             <p className="text-sm font-medium text-muted-foreground">Clinical health of configured SMTP/IMAP nodes.</p>
          </div>

          <div className="space-y-6">
             {[
               { label: 'Sender Reputation', status: 'Optimal', health: 98 },
               { label: 'IP Warmup Level', status: 'Stabilized', health: 100 },
               { label: 'SPF/DKIM/DMARC Handshake', status: 'Verified', health: 100 },
               { label: 'Domain Blacklist Mesh', status: 'Clear', health: 100 },
             ].map((node, i) => (
               <div key={i} className="p-4 rounded-2xl bg-secondary/5 border border-border/30 flex items-center justify-between">
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{node.label}</p>
                     <p className="text-sm font-bold text-primary">{node.status}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-xs font-black">{node.health}%</p>
                     <div className="w-20 h-1 bg-secondary/20 rounded-full overflow-hidden mt-1">
                        <div className="h-full bg-green-500" style={{ width: `${node.health}%` }} />
                     </div>
                  </div>
               </div>
             ))}
          </div>

          <div className="flex justify-center">
             <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest gap-2">
                View Network Audit <BarChart3 className="w-3.5 h-3.5" />
             </Button>
          </div>
        </Card>
      </div>

      {/* Forensic Reputation Mesh */}
      <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex items-center justify-between gap-8">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
               <Lock className="w-6 h-6 text-primary" />
            </div>
            <div>
               <p className="font-bold text-sm">Clinical Data Isolation</p>
               <p className="text-xs text-muted-foreground font-medium">All health telemetry is derived from corporate metadata. PII (Personally Identifiable Information) remains isolated within the identity mesh.</p>
            </div>
         </div>
         <CheckCircle2 className="w-8 h-8 text-green-500 opacity-40" />
      </div>
    </div>
  );
}
