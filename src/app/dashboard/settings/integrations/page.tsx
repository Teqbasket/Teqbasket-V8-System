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
 * Manage apps and tools linked to your business.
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
      desc: 'Connect your business email for sending and receiving messages.', 
      icon: Mail, 
      color: 'text-primary',
      settingsUrl: '/dashboard/mail/settings'
    },
    { 
      id: 'STORAGE', 
      label: 'File Storage', 
      desc: 'External servers to store and host your project files.', 
      icon: HardDrive, 
      color: 'text-accent',
      settingsUrl: '/dashboard/settings/storage'
    },
    { 
      id: 'PAYMENTS', 
      label: 'Payments (Stripe)', 
      desc: 'Link your bank to accept client payments easily.', 
      icon: CreditCard, 
      color: 'text-green-500',
      settingsUrl: '/dashboard/settings/general' 
    },
    { 
      id: 'ANALYTICS', 
      label: 'Analytics', 
      desc: 'Track how many people visit your website.', 
      icon: SearchCode, 
      color: 'text-orange-500',
      settingsUrl: '/dashboard/settings/seo'
    },
    { 
      id: 'SMS', 
      label: 'Text Alerts', 
      desc: 'Send urgent notifications directly to phones.', 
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
        toast({ title: 'Connection Ready', description: result.message });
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
        description="Only admins can manage system connections."
      />
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Connections
        </h1>
        <p className="text-muted-foreground text-lg font-medium max-w-xl">
          Manage the apps and tools linked to your business.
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
                            label={isConnected ? 'READY' : 'OFFLINE'} 
                            showDot={true}
                          />
                        ) : (
                          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest">No Check Run</Badge>
                        )}
                      </div>
                    </div>
                  </div>
               </CardHeader>

               <CardContent className="p-8 md:p-10 pt-0 space-y-8">
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    {integration.desc}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-border/10">
                     <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleTest(integration.id)}
                      disabled={isTesting === integration.id}
                      className="rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest h-10 border-border/50"
                     >
                        {isTesting === integration.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCcw className="w-3.5 h-3.5" />}
                        Test Connection
                     </Button>
                     <Link href={integration.settingsUrl} className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all">
                        Edit Settings <ArrowRight className="w-3.5 h-3.5" />
                     </Link>
                  </div>
               </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}