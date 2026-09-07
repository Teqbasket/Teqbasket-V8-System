'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Mail, 
  CreditCard, 
  HardDrive, 
  BarChart3, 
  Smartphone, 
  Settings2, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  RefreshCcw, 
  ArrowRight,
  Info,
  Server,
  Globe,
  Database,
  Lock,
  ExternalLink,
  SearchCode
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { testIntegrationConnection, type IntegrationType } from '@/app/actions/integration-health';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

/**
 * Service Connections Hub
 * Central command center for external tool connections.
 */
export default function IntegrationsHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [healthStates, setHealthStates] = useState<Record<string, any>>({});

  const canManage = hasPermission(APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE);

  const INTEGRATIONS = [
    { 
      id: 'EMAIL', 
      label: 'Email Servers', 
      desc: 'SMTP and IMAP connections for system and team mail.', 
      icon: Mail, 
      color: 'text-primary',
      settingsUrl: '/dashboard/mail/settings'
    },
    { 
      id: 'STORAGE', 
      label: 'Remote Storage', 
      desc: 'External servers for hosting project files and media.', 
      icon: HardDrive, 
      color: 'text-accent',
      settingsUrl: '/dashboard/settings/storage'
    },
    { 
      id: 'PAYMENTS', 
      label: 'Stripe Payments', 
      desc: 'Banking connection for client billing and revenue.', 
      icon: CreditCard, 
      color: 'text-green-500',
      settingsUrl: '/dashboard/settings/general' 
    },
    { 
      id: 'ANALYTICS', 
      label: 'Google Analytics', 
      desc: 'Tracking site visitors and business growth metrics.', 
      icon: SearchCode, 
      color: 'text-orange-500',
      settingsUrl: '/dashboard/settings/seo'
    },
    { 
      id: 'SMS', 
      label: 'Mobile Text', 
      desc: 'SMS gateway for high-priority user alerts.', 
      icon: Smartphone, 
      color: 'text-purple-500',
      settingsUrl: '/dashboard/settings/notifications'
    }
  ];

  const handleTest = async (id: string) => {
    setIsTesting(id);
    try {
      const result = await testIntegrationConnection(id as IntegrationType);
      setHealthStates(prev => ({ ...prev, [id]: result }));
      
      if (result.success) {
        toast({ title: 'Connection Working', description: result.message });
      } else {
        toast({ variant: 'destructive', title: 'Connection Failed', description: result.error });
      }
    } finally {
      setIsTesting(null);
    }
  };

  if (!permissionsLoaded) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Checking Connections...</p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <EmptyState 
        icon={Lock}
        title="Access Denied"
        description="Only Super Admins can manage system connections."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Service Connections
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Monitor and set up the external tools connected to your system.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {INTEGRATIONS.map((integration) => {
          const health = healthStates[integration.id];
          const isConnected = health?.success === true;
          const isError = health?.success === false;

          return (
            <Card key={integration.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden">
               <CardHeader className="p-8 md:p-10 pb-6 flex flex-row items-start justify-between">
                  <div className="flex items-center gap-6">
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-500",
                      "bg-secondary/10 border-border/50 group-hover:border-primary/20"
                    )}>
                      <integration.icon className={cn("w-8 h-8", integration.color)} />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-2xl font-black tracking-tight">{integration.label}</CardTitle>
                      <div className="flex items-center gap-2">
                        {health ? (
                          <StatusIndicator 
                            status={isConnected ? 'success' : 'error'} 
                            label={isConnected ? 'CONNECTED' : 'DISCONNECTED'} 
                            showDot={true}
                          />
                        ) : (
                          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest">Checking...</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                     <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                     </DropdownMenuTrigger>
                     <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                        <DropdownMenuItem asChild className="rounded-xl p-3 font-bold gap-3">
                           <Link href={integration.settingsUrl}><Settings2 className="w-4 h-4" /> Edit Settings</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-xl p-3 font-bold gap-3" onClick={() => handleTest(integration.id)}>
                           <RefreshCcw className="w-4 h-4" /> Run Connection Test
                        </DropdownMenuItem>
                     </DropdownMenuContent>
                  </DropdownMenu>
               </CardHeader>

               <CardContent className="p-8 md:p-10 pt-0 space-y-8">
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    {integration.desc}
                  </p>

                  {isError && (
                    <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-2xl flex items-center gap-3 animate-fade-in-up">
                       <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
                       <p className="text-[10px] font-bold text-destructive uppercase tracking-widest leading-tight">{health.error}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-6 border-t border-border/10">
                     <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleTest(integration.id)}
                      disabled={isTesting === integration.id}
                      className="rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest h-10 border-border/50"
                     >
                        {isTesting === integration.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        Test Connection
                     </Button>
                     <Link href={integration.settingsUrl} className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">
                        Update Settings <ArrowRight className="w-3.5 h-3.5" />
                     </Link>
                  </div>
               </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="p-8 bg-primary/5 rounded-[3rem] border border-primary/20 flex gap-8 items-center">
         <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 border border-primary/20">
            <ShieldCheck className="w-8 h-8 text-primary" />
         </div>
         <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest">Security Disclosure</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              We never show your passwords or API keys here. Connection tests are done safely on the server to keep your system secure.
            </p>
         </div>
      </div>

      <div className="pt-20 text-center space-y-4 opacity-30">
        <p className="text-[8px] font-black uppercase tracking-[0.6em]">
          APN-INTEGRATION-MESH • SYSTEM SYNC • SECURE NODE
        </p>
        <div className="flex items-center justify-center gap-6">
          <div className="h-[1px] w-24 bg-border" />
          <Settings2 className="w-4 h-4" />
          <div className="h-[1px] w-24 bg-border" />
        </div>
      </div>
    </div>
  );
}
