
'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Shield, 
  Settings, 
  UserPlus, 
  Key, 
  Activity,
  ChevronRight,
  UserCheck,
  Lock,
  Unlock,
  AlertCircle,
  Loader2,
  MoreVertical,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { unlockUserAccount } from '@/app/actions/account-management';
import { updateUserRoles } from '@/app/actions/user-management';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useQueryMesh } from '@/hooks/use-db-client';

export default function SystemSettings() {
  const { hasPermission, profile: currentProfile } = usePermissions();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Synchronize with the Identity Mesh
  const { data: team, loading } = useQueryMesh<any>('staff_members');

  const handleUnlock = async (uid: string) => {
    if (!currentUser) return;
    setIsProcessing(uid);
    try {
      const result = await unlockUserAccount(uid, currentUser.uid);
      if (result.success) {
        toast({ title: "Node Restored", description: "Account access has been clinically re-established." });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "System Error", description: "Security Kernel timeout." });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleRoleChange = async (uid: string, newRole: string) => {
    if (!currentUser) return;
    setIsProcessing(uid);
    try {
      const result = await updateUserRoles(currentUser.uid, uid, [newRole]);
      if (result.success) {
        toast({ title: "Identity Updated", description: "Privilege level synchronized successfully." });
      } else {
        toast({ variant: "destructive", title: "Update Failed", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "System Error", description: "Could not sync with identity registry." });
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
                  Identity Registry
                </CardTitle>
                <CardDescription className="font-medium mt-2">Manage internal personnel access and departmental designations.</CardDescription>
              </div>
              {hasPermission(APN_PERMISSIONS.USERS_CREATE) && (
                <button className="p-3 bg-primary text-primary-foreground rounded-2xl hover:scale-110 transition-all shadow-lg shadow-primary/20">
                  <UserPlus className="w-5 h-5" />
                </button>
              )}
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-2">
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : (
                team.map((member: any) => (
                  <div key={member.id} className={cn(
                    "group flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 rounded-3xl transition-all border border-transparent hover:border-border/50",
                    member.lockedUntil ? "bg-destructive/5" : "hover:bg-secondary/20"
                  )}>
                    <div className="flex items-center gap-6 mb-4 sm:mb-0">
                      <Avatar className={cn("h-14 w-14 border-2", member.lockedUntil ? "border-destructive/40" : "border-primary/10")}>
                        <AvatarFallback className="font-black">{member.name?.charAt(0) || 'U'}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="font-bold text-lg leading-none">{member.name || member.email}</p>
                          {member.roles?.map((role: string) => (
                            <Badge key={role} variant="default" className="text-[9px]">{role}</Badge>
                          ))}
                          {member.lockedUntil && (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> Locked
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-medium text-muted-foreground mt-2">{member.designation || 'Operational Staff'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      {member.lockedUntil ? (
                        <button 
                          onClick={() => handleUnlock(member.id)}
                          disabled={isProcessing === member.id}
                          className="flex items-center gap-2 px-6 py-2 bg-destructive text-destructive-foreground rounded-xl text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all"
                        >
                          {isProcessing === member.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Unlock className="w-3 h-3" />}
                          Restore Node
                        </button>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-3 rounded-2xl hover:bg-background/80 transition-all border border-transparent hover:border-border group/btn">
                              <MoreVertical className="w-5 h-5 text-muted-foreground group-hover/btn:text-primary" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 glass-card rounded-2xl p-2">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-3 text-muted-foreground">Manage Privileges</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {['SUPER_ADMIN', 'CEO', 'CTO', 'CORE_TEAM', 'SUPPORT'].map(role => (
                              <DropdownMenuItem 
                                key={role}
                                onClick={() => handleRoleChange(member.id, role)}
                                className="rounded-xl px-4 py-2 text-xs font-bold hover:bg-primary/10"
                              >
                                Promote to {role}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="rounded-xl px-4 py-2 text-xs font-bold text-destructive hover:bg-destructive/10">
                              Suspended Node
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                  Access Kernel
                </CardTitle>
                <CardDescription className="font-medium">Global Role and Permission mapping protocols.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-3">
                {Object.keys(APN_PERMISSIONS).slice(0, 5).map(perm => (
                  <div key={perm} className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl group cursor-pointer hover:bg-secondary/20 transition-all">
                    <span className="font-bold text-xs uppercase tracking-widest opacity-80">{perm}</span>
                    <Badge variant="outline" className="text-[8px]">Active</Badge>
                  </div>
                ))}
                <button className="w-full mt-4 py-3 border-2 border-dashed border-border/50 rounded-2xl text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-secondary/10 transition-all">
                  Manage Full Registry
                </button>
              </CardContent>
            </Card>

            <Card className="border-none glass-card">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black flex items-center gap-3">
                  <Settings className="w-5 h-5 text-orange-500" />
                  OS Variables
                </CardTitle>
                <CardDescription className="font-medium">System-wide operational parameters.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl">
                    <span className="text-xs font-bold uppercase tracking-widest">Global MFA Lock</span>
                    <div className="w-10 h-5 bg-primary/20 rounded-full relative cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-primary rounded-full shadow-lg" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl">
                    <span className="text-xs font-bold uppercase tracking-widest">Audit Verbosity</span>
                    <Badge variant="secondary">L3 High</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="border-none glass-card bg-primary text-primary-foreground overflow-hidden relative">
            <CardHeader className="p-8">
              <CardTitle className="text-xl font-black flex items-center gap-3">
                <Key className="w-6 h-6" />
                Security Overrides
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <p className="text-xs font-bold text-primary-foreground/60 leading-relaxed uppercase tracking-widest">
                Directly inject permissions into specific identity nodes for emergency or high-privilege operations.
              </p>
              <button className="w-full py-4 bg-white text-primary rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white/90 transition-all">
                Inject Overrides
              </button>
            </CardContent>
          </Card>

          <Card className="border-none glass-card">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Privileged Events
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
              {[
                { label: 'Identity Lock Cleared', time: '12m ago', user: 'Admin Node' },
                { label: 'Role Escalation', time: '1h ago', user: 'System Hub' },
              ].map((event, i) => (
                <div key={i} className="flex flex-col gap-1 border-l-2 border-primary/20 pl-4 py-1">
                  <p className="text-xs font-bold tracking-tight">{event.label}</p>
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">{event.time} • {event.user}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
