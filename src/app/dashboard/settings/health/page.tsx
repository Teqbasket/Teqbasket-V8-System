'use client';

import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Settings, 
  ShieldCheck, 
  Loader2, 
  Database, 
  Mail, 
  CreditCard, 
  Zap, 
  ShieldAlert, 
  RefreshCcw,
  Clock,
  Info,
  Save,
  CheckCircle2,
  Lock,
  ArrowRight,
  Monitor
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getMaintenanceConfig, updateMaintenanceConfig } from '@/app/actions/maintenance-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN System Health Hub - FINAL QA STABILIZED
 * Monitor real-time system status and manage maintenance mode with simplified language.
 */
export default function SystemHealthSettings() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [healthData, setHealthData] = useState<any>(null);
  
  const [maintenance, setMaintenance] = useState({
    isActive: false,
    message: '',
    allowAdminBypass: true,
    scheduledEnd: null
  });

  const canManage = hasPermission(APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);

  const fetchHealth = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsSyncing(true);
    
    try {
      const res = await fetch('/api/monitoring');
      const data = await res.json();
      setHealthData(data);
    } catch (e) {
      console.warn('[HEALTH] Status check failed.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    async function load() {
      const res = await getMaintenanceConfig();
      if (res.success && res.data) {
        setMaintenance({
          isActive: res.data.isActive || false,
          message: res.data.message || '',
          allowAdminBypass: res.data.allowAdminBypass ?? true,
          scheduledEnd: res.data.scheduledEnd || null
        });
      }
      await fetchHealth();
    }
    if (permissionsLoaded && canManage) {
      load();
    } else if (permissionsLoaded && !canManage) {
      setLoading(false);
    }
  }, [permissionsLoaded, canManage]);

  const handleSaveMaintenance = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const result = await updateMaintenanceConfig(maintenance);
      if (result.success) {
        toast({ title: "Update Saved", description: maintenance.isActive ? "Maintenance Mode is now ON." : "Maintenance Mode is now OFF." });
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading && !healthData) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Checking Status...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="Only Super Admins can manage system health and maintenance states."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            System Health
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Monitor real-time system status and manage maintenance mode.
          </p>
        </div>
        <button onClick={() => fetchHealth(true)} disabled={isSyncing} className="inline-flex items-center px-6 h-12 bg-secondary/30 hover:bg-secondary/50 border border-border/50 rounded-2xl transition-all text-sm font-bold gap-2">
           {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4 text-primary" />}
           Check Status
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Status Hub */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card className="border-none glass-card p-8">
               <div className="flex justify-between items-start mb-6">
                  <Activity className="w-8 h-8 text-primary" />
                  <StatusIndicator status={healthData?.status === 'healthy' ? 'success' : 'error'} label={healthData?.status?.toUpperCase() || 'OFFLINE'} />
               </div>
               <p className="text-4xl font-black tracking-tighter">{healthData?.telemetry?.latency || '---'}</p>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Connection Speed</p>
            </Card>
            <Card className="border-none glass-card p-8">
               <div className="flex justify-between items-start mb-6">
                  <Clock className="w-8 h-8 text-primary" />
                  <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest">Live</Badge>
               </div>
               <p className="text-4xl font-black tracking-tighter">{healthData?.uptime || '99.9%'}</p>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Overall Uptime</p>
            </Card>
          </div>

          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-2xl font-black flex items-center gap-3">
                <Monitor className="w-6 h-6 text-primary" />
                Connection Status
              </CardTitle>
              <CardDescription className="font-medium">Live status for core system components.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
              {healthData?.nodes?.map((node: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-6 bg-secondary/5 rounded-3xl border border-transparent hover:border-border/50 transition-all group">
                   <div className="flex items-center gap-6">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center border",
                        node.status === 'healthy' ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-destructive/10 border-destructive/20 text-destructive"
                      )}>
                        {node.name.includes('Database') ? <Database className="w-6 h-6" /> : node.name.includes('Mail') ? <Mail className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                      </div>
                      <div>
                        <p className="font-bold text-lg leading-none group-hover:text-primary transition-colors">{node.name}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Delay: {node.latency}</p>
                      </div>
                   </div>
                   <StatusIndicator status={node.status} label={node.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Maintenance Controls */}
        <div className="space-y-8">
          <Card className={cn(
            "border-none glass-card transition-all duration-700",
            maintenance.isActive ? "border-l-8 border-primary bg-primary/5" : ""
          )}>
            <CardHeader className="p-8">
              <div className="flex justify-between items-start mb-4">
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                  <ShieldAlert className="w-6 h-6 text-primary" />
                  Maintenance Mode
                </CardTitle>
                <Switch 
                  checked={maintenance.isActive} 
                  onCheckedChange={c => setMaintenance({...maintenance, isActive: c})} 
                />
              </div>
              <CardDescription className="font-medium">
                When ON, only Super Admins can access the system.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Update Message</Label>
                <Textarea 
                  placeholder="Enter message for users..." 
                  value={maintenance.message}
                  onChange={e => setMaintenance({...maintenance, message: e.target.value})}
                  className="min-h-[120px] rounded-2xl text-xs font-medium"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border/50">
                 <Label htmlFor="admin-bypass" className="text-[10px] font-black uppercase tracking-widest">Admin Access</Label>
                 <Switch 
                  id="admin-bypass"
                  checked={maintenance.allowAdminBypass} 
                  onCheckedChange={c => setMaintenance({...maintenance, allowAdminBypass: c})} 
                 />
              </div>

              <div className="pt-6 border-t border-border/20">
                <Button 
                  onClick={handleSaveMaintenance} 
                  disabled={isSaving} 
                  className="w-full h-14 rounded-2xl gap-3 shadow-2xl font-black uppercase text-xs tracking-widest"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Maintenance Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="p-8 bg-secondary/10 rounded-[3rem] border border-border/50 space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                   <Info className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-lg font-black tracking-tight uppercase">System Checks</h4>
             </div>
             <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
               These health checks are live. We perform real tests on the database and external apps to ensure the system is working correctly.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
