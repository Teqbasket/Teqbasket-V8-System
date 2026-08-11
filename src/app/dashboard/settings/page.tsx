'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Settings, 
  UserPlus, 
  Key, 
  Mail, 
  Activity,
  ChevronRight,
  UserCheck,
  Lock,
  Unlock,
  AlertCircle,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { unlockUserAccount } from '@/app/actions/account-management';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function SystemSettings() {
  const { hasPermission } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Mock data - in production this would be real-time from Firestore
  const [team, setTeam] = useState([
    { uid: '1', name: 'Alex Rivera', role: 'Master Executive', email: 'a.rivera@apn.com', status: 'Online', designation: 'CEO', locked: false },
    { uid: '2', name: 'Sarah Chen', role: 'Strategic Architect', email: 's.chen@apn.com', status: 'Online', designation: 'CTO', locked: true, lockReason: 'Brute force suspected' },
    { uid: '3', name: 'Marcus Bell', role: 'Core Member', email: 'm.bell@apn.com', status: 'Away', designation: 'ENGINEERING', locked: false },
  ]);

  const handleUnlock = async (uid: string) => {
    if (!currentUser) return;
    setIsProcessing(uid);
    try {
      const result = await unlockUserAccount(uid, currentUser.uid);
      if (result.success) {
        toast({ title: "Node Restored", description: "Account access has been clinically re-established." });
        setTeam(prev => prev.map(m => m.uid === uid ? { ...m, locked: false } : m));
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "System Error", description: "Security Kernel timeout." });
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            System Admin
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Configure neural access controls, team designations, and global OS settings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" />
                  Team Identity Mesh
                </CardTitle>
                <CardDescription className="font-medium mt-2">Manage personnel access and departmental designations.</CardDescription>
              </div>
              {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
                <button className="p-3 bg-primary text-primary-foreground rounded-2xl hover:scale-110 transition-all shadow-lg shadow-primary/20">
                  <UserPlus className="w-5 h-5" />
                </button>
              )}
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-2">
              {team.map((member) => (
                <div key={member.uid} className={cn(
                  "group flex items-center justify-between p-4 rounded-2xl transition-all border border-transparent hover:border-border/50 cursor-pointer",
                  member.locked ? "bg-destructive/5 hover:bg-destructive/10" : "hover:bg-secondary/30"
                )}>
                  <div className="flex items-center gap-4">
                    <Avatar className={cn("h-12 w-12 border-2", member.locked ? "border-destructive/40" : "border-primary/10")}>
                      <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-lg leading-none">{member.name}</p>
                        <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                          {member.designation}
                        </span>
                        {member.locked && (
                          <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-destructive/10 text-destructive rounded-full flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" /> LOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-muted-foreground mt-1">{member.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    {member.locked ? (
                      <button 
                        onClick={() => handleUnlock(member.uid)}
                        disabled={isProcessing === member.uid}
                        className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-destructive/90 transition-all"
                      >
                        {isProcessing === member.uid ? <Loader2 className="w-3 h-3 animate-spin" /> : <Unlock className="w-3 h-3" />}
                        Restore Access
                      </button>
                    ) : (
                      <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold">{member.email}</p>
                        <div className="flex items-center justify-end gap-1.5 mt-1">
                          <div className={cn("w-1.5 h-1.5 rounded-full", member.status === 'Online' ? 'bg-green-500' : 'bg-orange-500')} />
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{member.status}</span>
                        </div>
                      </div>
                    )}
                    {!member.locked && <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-all translate-x-[-10px] group-hover:translate-x-0" />}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <Shield className="w-5 h-5 text-accent" />
                  Access Kernel
                </CardTitle>
                <CardDescription className="font-medium">Role and Permission mapping protocols.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                {['Executive Master', 'Strategic Lead', 'Operational Staff', 'Client Node'].map(role => (
                  <div key={role} className="flex items-center justify-between p-4 bg-secondary/20 rounded-2xl border border-transparent hover:border-accent/20 transition-all cursor-pointer group">
                    <span className="font-bold text-sm group-hover:text-accent transition-colors">{role}</span>
                    <Key className="w-4 h-4 text-muted-foreground group-hover:text-accent" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <Settings className="w-5 h-5 text-orange-500" />
                  Global Variables
                </CardTitle>
                <CardDescription className="font-medium">System-wide operational parameters.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-4">
                <div className="p-4 bg-secondary/20 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">Auto-Invoice</span>
                    <div className="w-10 h-5 bg-primary/20 rounded-full relative">
                      <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-primary rounded-full shadow-lg" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">Neural Optimization</span>
                    <div className="w-10 h-5 bg-secondary rounded-full relative">
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-lg" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none glass-card bg-primary text-primary-foreground overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
            <CardHeader className="p-8">
              <CardTitle className="text-xl font-black flex items-center gap-3">
                <Lock className="w-6 h-6" />
                Security Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-white/60">
                  <Activity className="w-4 h-4" /> Recent Handshakes
                </div>
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex flex-col gap-1 border-l-2 border-white/10 pl-4 py-1">
                    <p className="text-xs font-bold text-white">Privileged Access: HRID Update</p>
                    <p className="text-[10px] font-medium text-white/50">4m ago • Node IP: 192.168.1.1</p>
                  </div>
                ))}
              </div>
              <button className="w-full py-4 bg-white text-primary rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white/90 transition-all shadow-2xl">
                Open Logs Node
              </button>
            </CardContent>
          </Card>

          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-green-500" />
                Active Sessions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
              {[
                { device: 'Workstation Node (macOS)', browser: 'Chrome', time: 'Active Now' },
                { device: 'Mobile Handheld (iOS)', browser: 'App Node', time: '12m ago' },
              ].map((session, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl border border-transparent hover:border-border/50 transition-all">
                  <div>
                    <p className="text-sm font-bold">{session.device}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{session.browser}</p>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-primary">{session.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
