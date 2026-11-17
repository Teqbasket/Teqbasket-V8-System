'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Palette, 
  SearchCode, 
  ShieldAlert, 
  Lock, 
  UserCheck, 
  Zap, 
  History, 
  HeartPulse, 
  Puzzle, 
  Database, 
  Layout,
  Users,
  ChevronRight,
  ShieldCheck,
  Globe,
  Settings2,
  Loader2,
  Mail,
  FlaskConical,
  RefreshCcw,
  HardDrive
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { bootstrapTestMesh } from '@/app/actions/seed-tests';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';

/**
 * APN Settings Hub
 * Central command for all business and system settings.
 */
export default function SettingsHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded } = usePermissions();
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeed = async () => {
    if (!user) return;
    setIsSeeding(true);
    try {
      const result = await bootstrapTestMesh(user.uid);
      if (result.success) {
        toast({ title: "Test Mesh Stabilized", description: `${result.count} records propagated to registry.` });
      } else {
        toast({ variant: "destructive", title: "Bootstrap Failed", description: result.error });
      }
    } finally {
      setIsSeeding(false);
    }
  };

  const SETTINGS_GROUPS = [
    {
      title: "Business Info",
      desc: "Manage your company info and visual branding.",
      items: [
        { label: 'Company Info', href: '/dashboard/settings/general', icon: Building2, permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
        { label: 'Logo & Colors', href: '/dashboard/settings/branding', icon: Palette, permission: APN_PERMISSIONS.BRANDING_MANAGE },
        { label: 'Search & Social', href: '/dashboard/settings/seo', icon: SearchCode, permission: APN_PERMISSIONS.SEO_MANAGE },
      ]
    },
    {
      title: "Team & Security",
      desc: "Manage staff access and system safety rules.",
      items: [
        { label: 'Team Members', href: '/dashboard/settings/team', icon: Users, permission: APN_PERMISSIONS.USERS_READ },
        { label: 'Security Rules', href: '/dashboard/settings/security', icon: ShieldAlert, permission: APN_PERMISSIONS.SECURITY_POLICY_MANAGE },
        { label: 'Active Users', href: '/dashboard/security', icon: Lock, permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { label: 'Verify Identity', href: '/dashboard/security/verifications', icon: UserCheck, permission: APN_PERMISSIONS.IDENTITY_VERIFY_REVIEW },
      ]
    },
    {
      title: "Automations",
      desc: "Set up automatic actions and system alerts.",
      items: [
        { label: 'Workflow Rules', href: '/dashboard/settings/automation', icon: Zap, permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
        { label: 'Activity Log', href: '/dashboard/activity', icon: History, permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { label: 'System Emails', href: '/dashboard/settings/templates', icon: Mail, permission: APN_PERMISSIONS.CMS_MANAGE },
      ]
    },
    {
      title: "Infrastructure",
      desc: "Monitor system health and connected tools.",
      items: [
        { label: 'System Status', href: '/dashboard/settings/health', icon: HeartPulse, permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
        { label: 'App Connections', href: '/dashboard/settings/integrations', icon: Puzzle, permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
        { label: 'Remote Storage', href: '/dashboard/settings/remote-storage', icon: HardDrive, permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
        { label: 'Storage Servers', href: '/dashboard/settings/storage', icon: Database, permission: APN_PERMISSIONS.DEVOPS_READ },
        { label: 'Data Backups', href: '/dashboard/settings/backup', icon: ShieldCheck, permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
      ]
    }
  ];

  if (!isLoaded) return <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Settings
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Control your business identity, team access, and technical connections.
          </p>
        </div>
        {hasPermission(APN_PERMISSIONS.CMS_MANAGE) && (
          <Button 
            variant="outline" 
            onClick={handleSeed} 
            disabled={isSeeding}
            className="rounded-2xl gap-2 h-14 px-8 border-primary/20 text-primary hover:bg-primary/5 shadow-xl"
          >
            {isSeeding ? <Loader2 className="w-5 h-5 animate-spin" /> : <FlaskConical className="w-5 h-5" />}
            Bootstrap Test Mesh
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {SETTINGS_GROUPS.map((group) => {
          const visibleItems = group.items.filter(item => hasPermission(item.permission as any));
          if (visibleItems.length === 0) return null;

          return (
            <Card key={group.title} className="border-none glass-card overflow-hidden flex flex-col">
              <CardHeader className="p-10 pb-6 bg-secondary/5 border-b border-border/10">
                <CardTitle className="text-2xl font-black tracking-tight uppercase">{group.title}</CardTitle>
                <CardDescription className="font-medium text-sm mt-2">{group.desc}</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-2 flex-1">
                {visibleItems.map((item) => (
                  <Link key={item.label} href={item.href}>
                    <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                          <item.icon className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-sm font-black uppercase tracking-tight">{item.label}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="p-10 bg-primary/5 rounded-[3rem] border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center shadow-inner">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-black uppercase tracking-tight">Security Hardened</p>
            <p className="text-sm font-medium text-muted-foreground">Every setting change is logged for your protection.</p>
          </div>
        </div>
        <Link href="/dashboard/activity">
          <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest px-8">
            <History className="w-4 h-4" /> System History
          </Button>
        </Link>
      </div>
    </div>
  );
}
