'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Save, 
  Loader2, 
  Lock, 
  Clock, 
  ShieldAlert, 
  Key, 
  Smartphone, 
  Fingerprint, 
  UserX,
  RefreshCcw,
  Zap,
  Info,
  Shield,
  Activity,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { getSecurityPolicy, updateSecurityPolicy } from '@/app/actions/security-policy';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Security Rules Hub
 * Control global account and sign-in safety.
 */
export default function SecuritySettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [form, setForm] = useState({
    mfaEnforced: false,
    sessionExpiryDays: 5,
    maxLoginAttempts: 5,
    lockoutDurationMinutes: 30,
    requireIdentityVerification: false
  });

  const canManage = hasPermission(APN_PERMISSIONS.SECURITY_POLICY_MANAGE);

  useEffect(() => {
    async function load() {
      const res = await getSecurityPolicy();
      if (res.success && res.data) {
        setForm({
          mfaEnforced: res.data.mfaEnforced || false,
          sessionExpiryDays: res.data.sessionExpiryDays || 5,
          maxLoginAttempts: res.data.maxLoginAttempts || 5,
          lockoutDurationMinutes: res.data.lockoutDurationMinutes || 30,
          requireIdentityVerification: res.data.requireIdentityVerification || false
        });
      }
      setLoading(false);
    }
    if (permissionsLoaded && canManage) {
      load();
    } else if (permissionsLoaded && !canManage) {
      setLoading(false);
    }
  }, [permissionsLoaded, canManage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      // --- REGISTRY STABILIZATION MESH ---
      // We manually spread the plain object properties from the form state 
      // into the server action payload. This prevents complex Firestore objects 
      // (like Timestamps) from being passed to the server function.
      const payload = {
        mfaEnforced: form.mfaEnforced,
        sessionExpiryDays: form.sessionExpiryDays,
        maxLoginAttempts: form.maxLoginAttempts,
        lockoutDurationMinutes: form.lockoutDurationMinutes,
        requireIdentityVerification: form.requireIdentityVerification
      };

      const result = await updateSecurityPolicy(payload);
      if (result.success) {
        toast({ title: "Rules Saved", description: "Security settings saved successfully." });
      } else {
        toast({ variant: "destructive", title: "Update Failed", description: result.error });
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Loading Security Settings...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={ShieldAlert}
        title="Access Denied"
        description="You do not have permission to change security settings."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Security Rules
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Set global rules for sign-ins, user sessions, and account protection.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card p-10 space-y-10">
            <div className="space-y-8">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Lock className="w-5 h-5" /> Sign-in
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Max Sign-in Attempts</Label>
                  <Input 
                    type="number"
                    value={form.maxLoginAttempts} 
                    onChange={e => setForm({...form, maxLoginAttempts: parseInt(e.target.value) || 5})}
                    className="h-12 rounded-xl font-bold"
                  />
                  <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60">Attempts allowed before account is locked.</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lockout Time (Mins)</Label>
                  <Input 
                    type="number"
                    value={form.lockoutDurationMinutes} 
                    onChange={e => setForm({...form, lockoutDurationMinutes: parseInt(e.target.value) || 30})}
                    className="h-12 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="space-y-6 pt-6 border-t border-border/20">
                 <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                    <div className="space-y-1">
                       <div className="flex items-center gap-3">
                          <Smartphone className="w-4 h-4 text-primary" />
                          <p className="text-sm font-black uppercase tracking-widest">Enforce MFA</p>
                       </div>
                       <p className="text-[9px] font-medium text-muted-foreground uppercase">Require a verification code for every sign-in attempt.</p>
                    </div>
                    <Switch checked={form.mfaEnforced} onCheckedChange={c => setForm({...form, mfaEnforced: c})} />
                 </div>

                 <div className="flex items-center justify-between p-6 bg-secondary/10 rounded-[2rem] border border-border/50">
                    <div className="space-y-1">
                       <div className="flex items-center gap-3">
                          <UserCheck className="w-4 h-4 text-primary" />
                          <p className="text-sm font-black uppercase tracking-widest">Identity Verification</p>
                       </div>
                       <p className="text-[9px] font-medium text-muted-foreground uppercase">Require a government ID check for important account actions.</p>
                    </div>
                    <Switch checked={form.requireIdentityVerification} onCheckedChange={c => setForm({...form, requireIdentityVerification: c})} />
                 </div>
              </div>
            </div>

            <div className="space-y-8 pt-10 border-t border-border/20">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <Clock className="w-6 h-6 text-primary" /> Session
              </h3>
              
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Keep Signed In (Days)</Label>
                <Input 
                  type="number"
                  value={form.sessionExpiryDays} 
                  onChange={e => setForm({...form, sessionExpiryDays: parseInt(e.target.value) || 5})}
                  className="h-12 rounded-xl font-bold w-full md:w-1/2"
                />
                <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1 opacity-60">Maximum days a user remains signed in before re-authentication.</p>
              </div>
            </div>

            <div className="pt-8 flex justify-end">
              <Button type="submit" disabled={isSaving} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Save Rules
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                 <Zap className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-black tracking-tight uppercase leading-tight">System Status</h4>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Protection Level</span>
                  <Badge variant="success">High</Badge>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Sign-in Shield</span>
                  <Badge variant="success">Active</Badge>
               </div>
               <div className="flex justify-between items-center text-xs">
                  <span className="font-bold opacity-60 uppercase tracking-widest text-[9px]">Audit Log</span>
                  <Badge variant="success">Active</Badge>
               </div>
            </div>
            <div className="h-[1px] w-full bg-border/40" />
            <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
               These settings ensure that every user connection is secure, verified, and logged.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
