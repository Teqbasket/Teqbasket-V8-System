'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard as LucideLayoutDashboard, 
  Users as LucideUsers, 
  Briefcase as LucideBriefcase, 
  ClipboardCheck as LucideClipboardCheck, 
  Calendar as LucideCalendar, 
  Mail as LucideMail, 
  Database as LucideDatabase, 
  FileText as LucideFileText, 
  History as LucideHistory, 
  BarChart3 as LucideBarChart3, 
  Settings as LucideSettings, 
  Menu as LucideMenu, 
  X as LucideX, 
  LogOut as LucideLogOut, 
  ChevronDown as LucideChevronDown, 
  ChevronRight as LucideChevronRight,
  ShieldCheck as LucideShieldCheck,
  Zap as LucideZap,
  Rocket as LucideRocket,
  Info as LucideInfo,
  Cpu as LucideCpu,
  Layout as LucideLayout,
  Code as LucideCode,
  Globe as LucideGlobe,
  Plus as LucidePlus,
  Bell as LucideBell,
  Search as LucideSearch,
  CheckCircle2 as LucideCheckCircle2,
  Lock as LucideLock,
  Archive as LucideArchive,
  CreditCard as LucideCreditCard,
  Banknote as LucideBanknote,
  Shield as LucideShield,
  RefreshCcw as LucideRefreshCcw,
  Box as LucideBox,
  Tags as LucideTags,
  LayoutTemplate as LucideLayoutTemplate,
  Monitor as LucideMonitor,
  AtSign as LucideAtSign,
  AlertCircle as LucideAlertCircle,
  RotateCcw as LucideRotateCcw,
  Target as LucideTarget,
  FileEdit as LucideFileEdit,
  Binary as LucideBinary,
  Layers as LucideLayers,
  Sparkles as LucideSparkles,
  Paintbrush as LucidePaintbrush,
  BadgeCheck as LucideBadgeCheck,
  Trophy as LucideTrophy,
  HeartPulse as LucideHeartPulse,
  ListTodo as LucideListTodo,
  HelpCircle as LucideHelpCircle,
  MessageSquare as LucideMessageSquare,
  Radio as LucideRadio,
  Timer as LucideTimer,
  Inbox as LucideInbox,
  PlusCircle as LucidePlusCircle,
  CalendarCheck as LucideCalendarCheck,
  Star as LucideStar
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useUser } from '@/hooks/use-user';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from '@/components/ui/input';
import { useTheme } from 'next-themes';
import { recordHeartbeat } from '@/app/actions/presence-ops';
import { NotificationBell } from '@/components/notifications/notification-bell';
import { NotificationToastListener } from '@/components/notifications/notification-toast-listener';

interface NavItem {
  icon: any;
  label: string;
  href: string;
  permission?: string;
  subItems?: { label: string; href: string; icon: any; permission?: string }[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function DashboardLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useUser();
  const { theme } = useTheme();
  const { hasPermission, profile, isLoaded: permissionsLoaded } = usePermissions();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');
  const logoUrl = (theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null);

  const isClient = profile?.roles?.includes('CLIENT');

  // --- NEURAL PRESENCE HEARTBEAT ---
  useEffect(() => {
    if (!user) return;
    recordHeartbeat();
    const interval = setInterval(() => { recordHeartbeat(); }, 45000);
    return () => clearInterval(interval);
  }, [user]);

  // --- NOTIFICATION REGISTRY MESH ---
  const notificationConstraints = useMemo(() => [
    where('recipientUid', '==', user?.uid || ''),
    where('status', '==', 'unread'),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], [user?.uid]);

  const { data: notifications } = useQueryMesh<any>('notifications', notificationConstraints, 10, !!user);

  const navGroups: NavGroup[] = [
    {
      label: 'OVERVIEW',
      items: [
        { icon: LucideLayoutDashboard, label: 'Dashboard', href: '/dashboard' },
        { icon: LucideBell, label: 'Alerts Hub', href: '/dashboard/reminders' },
      ]
    },
    {
      label: 'PRODUCTION',
      items: [
        { icon: LucideBriefcase, label: 'Project Desk', href: '/dashboard/projects', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: LucideListTodo, label: 'Global Tasks', href: '/dashboard/tasks', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: LucideClipboardCheck, label: 'Onboarding', href: '/dashboard/onboarding', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: LucideCalendar, label: 'Calendar', href: '/dashboard/calendar' },
      ]
    },
    {
      label: 'PERSONNEL MESH',
      items: [
        { icon: LucideUsers, label: 'Team Registry', href: '/dashboard/settings/team', permission: APN_PERMISSIONS.USERS_READ },
        { icon: LucideCalendarCheck, label: 'Team Appointments', href: '/dashboard/hr/appointments', permission: APN_PERMISSIONS.APPOINTMENTS_READ },
        { icon: LucideTimer, label: 'Shift Schedule', href: '/dashboard/hr/shifts', permission: APN_PERMISSIONS.SHIFTS_READ },
        { icon: LucideTrophy, label: 'Leaderboard', href: '/dashboard/hr/leaderboard', permission: APN_PERMISSIONS.USERS_READ },
        { icon: LucideHistory, label: 'Timesheets', href: '/dashboard/timesheets', permission: APN_PERMISSIONS.USERS_READ },
        { icon: LucideHeartPulse, label: 'Leave & Absence', href: '/dashboard/hr/leave' },
      ]
    },
    {
      label: 'RELATIONSHIPS',
      items: [
        { icon: LucideInbox, label: 'Intake Registry', href: '/dashboard/bookings', permission: APN_PERMISSIONS.CLIENTS_READ },
        { icon: LucideUsers, label: 'CRM Mesh', href: '/dashboard/crm', permission: APN_PERMISSIONS.CLIENTS_READ },
        { icon: LucideMail, label: 'Mail Center', href: '/dashboard/mail', permission: APN_PERMISSIONS.MAIL_READ },
        { 
          icon: LucideMessageSquare, 
          label: 'Chat Hub', 
          href: '#', 
          subItems: [
            { icon: LucideMessageSquare, label: 'All Chats', href: '/dashboard/chat' },
            { icon: LucideLayoutDashboard, label: 'Mission Control', href: '/dashboard/chat/admin', permission: APN_PERMISSIONS.SUPPORT },
            { icon: LucideStar, label: 'Visitor Feedback', href: '/dashboard/chat/feedback', permission: APN_PERMISSIONS.CMS_MANAGE },
          ]
        },
        { 
          icon: LucideZap, 
          label: 'Newsletter Hub', 
          href: '#', 
          permission: APN_PERMISSIONS.NEWSLETTER_CONTACTS_READ,
          subItems: [
            { icon: LucideUsers, label: 'Subscribers', href: '/dashboard/mail/newsletter' },
            { icon: LucideRadio, label: 'Campaign Hub', href: '/dashboard/mail/newsletter/campaigns' },
            { icon: LucideLayoutTemplate, label: 'Blueprints', href: '/dashboard/mail/newsletter/templates' },
            { icon: LucideRefreshCcw, label: 'Automations', href: '/dashboard/settings/automation' },
          ]
        },
      ]
    },
    {
      label: 'CAPITAL',
      items: [
        { icon: LucideBanknote, label: 'Finances', href: '/dashboard/finances', permission: APN_PERMISSIONS.FINANCE_READ },
        { icon: LucideShield, label: 'License Registry', href: '/dashboard/finances/licenses', permission: APN_PERMISSIONS.LICENSES_MANAGE },
        { icon: LucideRefreshCcw, label: 'Sync Monitor', href: '/dashboard/finances/sync', permission: APN_PERMISSIONS.LICENSES_MANAGE },
        { icon: LucideFileText, label: 'Documents', href: '/dashboard/documents' },
      ]
    },
    {
      label: 'CONTENT HUB',
      items: [
        { 
          icon: LucideLayers, 
          label: 'Registries', 
          href: '#', 
          permission: APN_PERMISSIONS.CMS_MANAGE,
          subItems: [
            { label: 'Systems', href: '/dashboard/cms/systems', icon: LucideCpu },
            { label: 'Services', href: '/dashboard/cms/services', icon: LucideZap },
            { label: 'Service Categories', href: '/dashboard/cms/service-categories', icon: LucideListTodo },
            { label: 'Industries', href: '/dashboard/cms/industries', icon: LucideBriefcase },
            { label: 'Packages', href: '/dashboard/cms/packages', icon: LucideBox },
            { label: 'Package Categories', href: '/dashboard/cms/package-categories', icon: LucideListTodo },
            { label: 'Technical Add-Ons', href: '/dashboard/cms/add-ons', icon: LucidePlusCircle },
            { label: 'Blog', href: '/dashboard/cms/blog', icon: LucideFileText },
            { label: 'Comments Mesh', href: '/dashboard/cms/comments', icon: LucideMessageSquare },
            { label: 'FAQs', href: '/dashboard/cms/faq', icon: LucideHelpCircle },
            { label: 'FAQ Categories', href: '/dashboard/cms/faq-categories', icon: LucideListTodo },
            { label: 'Portfolio', href: '/dashboard/cms/portfolio-registry', icon: LucideBadgeCheck },
            { label: 'Requirements', href: '/dashboard/cms/requirement', icon: LucideClipboardCheck },
            { label: 'Careers', href: '/dashboard/cms/careers', icon: LucideBriefcase },
            { label: 'Job Applications', href: '/dashboard/cms/applications', icon: LucideUsers },
          ]
        },
      ]
    },
    {
      label: 'SITE DESIGN',
      items: [
        { 
          icon: LucideCode, 
          label: 'Architects', 
          href: '#', 
          permission: APN_PERMISSIONS.CMS_MANAGE,
          subItems: [
            { label: 'Hero Section', href: '/dashboard/cms/hero', icon: LucideRocket },
            { label: 'Tools We Use', href: '/dashboard/settings/tools-architect', icon: LucideZap },
            { label: 'About Page', href: '/dashboard/settings/about', icon: LucideInfo },
            { label: 'Team Page', href: '/dashboard/settings/team-architect', icon: LucideUsers },
            { label: 'Portfolio Page', href: '/dashboard/settings/portfolio-architect', icon: LucideLayout },
            { label: 'Clients Architect', href: '/dashboard/settings/clients-architect', icon: LucideLayout },
            { label: 'Pricing Page', href: '/dashboard/cms/pricing', icon: LucideBanknote },
            { label: 'Legal Instruments', href: '/dashboard/settings/legal', icon: LucideShieldCheck },
            { label: 'Custom Nodes', href: '/dashboard/cms/custom', icon: LucideFileEdit },
            { label: 'Layout Blueprints', href: '/dashboard/cms/blueprints', icon: LucidePaintbrush },
          ]
        },
      ]
    },
    {
      label: 'DEVOPS',
      items: [
        { icon: LucideGlobe, label: 'Site Monitor', href: '/dashboard/monitor', permission: APN_PERMISSIONS.DEVOPS_READ },
        { icon: LucideDatabase, label: 'Media Hub', href: '/dashboard/media', permission: APN_PERMISSIONS.DOCUMENTS_READ },
        { icon: LucideBarChart3, label: 'Reports', href: '/dashboard/reports', permission: APN_PERMISSIONS.REPORTS_READ },
      ]
    },
    {
      label: 'CORE',
      items: [
        { icon: LucideSettings, label: 'Settings', href: '/dashboard/settings', permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE },
      ]
    }
  ];

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]);
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/dashboard/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  useEffect(() => { setIsMobileMenuOpen(false); }, [pathname]);

  const renderNavItem = (item: NavItem, depth = 0) => {
    const hasAccess = !item.permission || hasPermission(item.permission as any);
    if (!hasAccess) return null;

    const isActive = pathname === item.href || (item.subItems?.some(s => pathname === s.href));
    const isExpanded = expandedGroups.includes(item.label) || (item.subItems?.some(s => pathname === s.href));

    if (item.subItems) {
      return (
        <div key={item.label} className="space-y-1">
          <button
            onClick={() => toggleGroup(item.label)}
            className={cn(
              "w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all group",
              isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary/50"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "group-hover:text-primary transition-colors")} />
              <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
            </div>
            {isExpanded ? <LucideChevronDown className="w-3.5 h-3.5" /> : <LucideChevronRight className="w-3.5 h-3.5" />}
          </button>
          {isExpanded && (
            <div className="pl-4 space-y-1 animate-in slide-in-from-top-2 duration-300">
              {item.subItems.map(sub => renderNavItem(sub as NavItem, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all group",
          pathname === item.href 
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
            : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
        )}
      >
        <item.icon className={cn(
          depth === 0 ? "w-4 h-4" : "w-3.5 h-3.5",
          pathname === item.href ? "text-primary-foreground" : "group-hover:text-primary transition-colors"
        )} />
        <span className={cn("font-black uppercase tracking-widest leading-none", depth === 0 ? "text-[11px]" : "text-[9px]")}>{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row relative">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-10 pointer-events-none" />
      
      {/* 🔔 NOTIFICATION SENTINEL */}
      <NotificationToastListener notifications={notifications} />

      {/* MOBILE HEADER */}
      <header className="md:hidden sticky top-0 z-[100] h-16 px-4 flex items-center justify-between bg-background/80 backdrop-blur-xl border-b border-border/50">
        <Link href="/dashboard" className="flex items-center gap-2">
          {logoUrl ? (
             <div className="relative h-8 w-36"><Image src={logoUrl} alt="APN" fill className="object-contain object-left" unoptimized /></div>
          ) : (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center"><LucideCpu className="text-white w-5 h-5" /></div>
          )}
        </Link>
        <div className="flex items-center gap-2">
           {user && <NotificationBell notifications={notifications} uid={user.uid} />}
           <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(true)}><LucideMenu className="w-6 h-6" /></Button>
        </div>
      </header>

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-72 flex-col h-screen sticky top-0 border-r border-border/50 bg-card/30 backdrop-blur-2xl z-50">
        <div className="p-8 border-b border-border/10 flex items-center justify-center">
          <Link href="/dashboard" className="w-full flex items-center justify-center group">
            {logoUrl ? (
              <div className="relative h-12 w-full transition-all duration-500 hover:scale-105"><Image src={logoUrl} alt="APN" fill className="object-contain" unoptimized /></div>
            ) : (
              <div className="flex items-center gap-3"><div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-xl shadow-primary/20 group-hover:scale-110 transition-transform duration-500 overflow-hidden"><LucideCpu className="text-white w-6 h-6" /></div></div>
            )}
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-8">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(item => !item.permission || hasPermission(item.permission as any));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label} className="space-y-3">
                <p className="px-4 text-[8px] font-black text-muted-foreground uppercase tracking-[0.4em] opacity-40">{group.label}</p>
                <div className="space-y-1">{visibleItems.map(item => renderNavItem(item))}</div>
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/10 bg-secondary/10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-background/80 transition-all border border-transparent hover:border-border/50 group">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-primary/20"><AvatarImage src={user?.photoURL || ''} /><AvatarFallback className="font-black bg-primary/10 text-primary">{user?.displayName?.charAt(0) || 'U'}</AvatarFallback></Avatar>
                  <div className="text-left">
                    <p className="text-xs font-black uppercase tracking-tight truncate max-w-[120px]">{user?.displayName || 'User'}</p>
                    <p className="text-[8px] font-medium text-muted-foreground truncate max-w-[120px] uppercase">{user?.email}</p>
                  </div>
                </div>
                <LucideChevronDown className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 glass-card p-2 rounded-2xl mb-4" align="end" side="top">
              <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-3 py-2 opacity-60">Identity Node</DropdownMenuLabel>
              <DropdownMenuItem asChild className="rounded-xl px-4 py-2 font-bold text-xs gap-3"><Link href="/dashboard/settings"><LucideSettings className="w-4 h-4" /> System Settings</Link></DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border/30" />
              <DropdownMenuItem onClick={logout} className="rounded-xl px-4 py-2 font-bold text-xs gap-3 text-destructive cursor-pointer"><LucideLogOut className="w-4 h-4" /> End Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[200] md:hidden bg-background/95 backdrop-blur-3xl flex flex-col animate-in slide-in-from-right duration-500 ease-out overflow-y-auto custom-scrollbar">
           <div className="h-16 px-4 flex items-center justify-between border-b border-border/50"><span className="font-black text-lg tracking-tighter uppercase font-headline">Navigation Mesh</span><Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}><LucideX className="w-6 h-6" /></Button></div>
           <nav className="flex-1 overflow-y-auto p-4 space-y-8">
              {navGroups.map((group) => {
                const visibleItems = group.items.filter(item => !item.permission || hasPermission(item.permission as any));
                if (visibleItems.length === 0) return null;
                return (<div key={group.label} className="space-y-4"><p className="px-4 text-[9px] font-black uppercase tracking-[0.3em] opacity-40">{group.label}</p><div className="space-y-2">{visibleItems.map(item => renderNavItem(item))}</div></div>);
              })}
           </nav>
           <div className="p-6 border-t border-border/50 bg-secondary/10 flex items-center justify-between">
              <div className="flex items-center gap-3"><Avatar className="h-10 w-10"><AvatarImage src={user?.photoURL || ''} /><AvatarFallback className="font-black">{user?.displayName?.charAt(0)}</AvatarFallback></Avatar><span className="text-xs font-black uppercase">{user?.displayName}</span></div>
              <Button variant="ghost" size="icon" onClick={logout} className="text-destructive"><LucideLogOut className="w-5 h-5" /></Button>
           </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex h-20 px-10 items-center justify-between bg-background/40 backdrop-blur-xl border-b border-border/10 sticky top-0 z-40">
           <form onSubmit={handleGlobalSearch} className="relative w-96 group">
              <LucideSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input placeholder="Query Global Mesh..." className="pl-12 h-11 bg-secondary/20 border-border/50 rounded-2xl focus:bg-background transition-all" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </form>

           <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 px-4 py-2 bg-secondary/10 rounded-2xl border border-border/50">
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Registry Online</span>
              </div>
              
              {user && <NotificationBell notifications={notifications} uid={user.uid} />}
           </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 lg:p-12 relative">{children}</div>
      </main>
    </div>
  );
}
