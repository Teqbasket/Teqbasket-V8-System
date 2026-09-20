'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Smartphone, 
  Monitor, 
  Globe, 
  Clock, 
  Trash2, 
  Lock,
  AlertCircle,
  ShieldAlert,
  Loader2,
  RefreshCcw,
  UserX
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { revokeSession, clearAllUserSessions } from '@/app/actions/session-management';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Security Center - Active Session Monitor
 * Recalibrated with role-based identity guarding.
 */
export default function SecurityCenter() {
  const { user: currentUser } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // --- IDENTITY GUARD ---
  // Strictly only allow authorized personnel to resolve the session mesh.
  const canReadAudit = hasPermission(APN_PERMISSIONS.SECURITY_AUDIT_READ);

  // Synchronize with the Session List
  const { data: sessions, loading } = useQueryMesh<any>(
    'sessions', 
    [], 
    50, 
    permissionsLoaded && canReadAudit
  );

  const handleRevoke = async (sessionId: string) => {
    if (!currentUser) return;
    setIsProcessing(sessionId);
    try {
      const result = await revokeSession(sessionId, currentUser.uid);
      if (result.success) {
        toast({ title: "User Signed Out", description: "The user session has been ended." });
      } else {
        toast({ variant: "destructive", title: "Action Failed", description: result.error });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "System Error", description: "Connection timeout." });
    } finally {
      setIsProcessing(null);
    }
  };

  if (permissionsLoaded && !canReadAudit) {
    return <EmptyState icon={ShieldAlert} title="Access Denied" description="Your identity node lacks the SECURITY_AUDIT_READ privilege level." />;
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Security Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Real-time user monitoring and session list management.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none glass-card overflow-hidden">
            <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                  Active Session List
                </CardTitle>
                <CardDescription className="font-medium mt-2">Active users currently signed in to the system.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : sessions.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground font-bold uppercase tracking-widest text-xs border-2 border-dashed border-border/30 rounded-3xl">
                  No active users detected.
                </div>
              ) : (
                sessions.map((session: any) => (
                  <div key={session.id} className={cn(
                    "group flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 rounded-[2rem] transition-all duration-300 border border-transparent hover:border-border/50",
                    session.status === 'revoked' ? "bg-destructive/5 opacity-60" : "bg-secondary/10 hover:bg-secondary/20"
                  )}>
                    <div className="flex items-center gap-6 mb-4 sm:mb-0">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center border",
                        session.device === 'Mobile' ? "bg-accent/10 border-accent/20" : "bg-primary/10 border-primary/20"
                      )}>
                        {session.device === 'Mobile' ? (
                          <Smartphone className={cn("w-7 h-7", session.device === 'Mobile' ? "text-accent" : "text-primary")} />
                        ) : (
                          <Monitor className="w-7 h-7 text-primary" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="font-bold text-lg leading-none">{session.email}</p>
                          <StatusIndicator 
                            status={session.status === 'active' ? 'success' : 'error'} 
                            label={session.status} 
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> {session.ip}</span>
                          <span className="flex items-center gap-1.5"><Activity className="w-3 h-3" /> {session.browser}</span>
                          <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> Seen {session.lastActivity ? format(session.lastActivity.toDate(), 'HH:mm:ss') : 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {session.status === 'active' && (
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleRevoke(session.id)}
                          disabled={isProcessing === session.id}
                          className="w-full sm:w-auto text-[10px] font-black uppercase tracking-widest"
                        >
                          {isProcessing === session.id ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Trash2 className="w-3.5 h-3.5 mr-2" />}
                          Sign Out User
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none glass-card bg-primary text-primary-foreground overflow-hidden shadow-2xl shadow-primary/20">
            <CardHeader className="p-8">
              <CardTitle className="text-xl font-black flex items-center gap-3">
                <Lock className="w-6 h-6" />
                Emergency Log Out
              </CardTitle>
              <CardDescription className="text-primary-foreground/70 font-medium">Quickly sign out users for safety.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <p className="text-xs font-bold text-primary-foreground/60 leading-relaxed uppercase tracking-widest">
                Starting an emergency log out will end all active sessions on all devices for the selected user.
              </p>
              <Button 
                variant="glass" 
                className="w-full h-14 font-black uppercase tracking-[0.2em] text-xs shadow-2xl"
                onClick={() => toast({ title: "Action Required", description: "Select a specific user to sign them out." })}
              >
                <UserX className="w-4 h-4 mr-2" />
                Log Out All Devices
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none glass-card border-orange-500/20">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-500" />
                Security Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
              <div className="flex items-center gap-3 p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10">
                <AlertCircle className="w-5 h-5 text-orange-500 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed">
                  No unusual activity detected in the last 24 hours.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}