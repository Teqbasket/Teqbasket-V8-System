'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Wallet, 
  FileText, 
  Settings, 
  MessageSquare, 
  ChevronLeft, 
  ChevronRight,
  Search,
  Bell,
  Globe,
  ShieldCheck,
  Calendar,
  Mail,
  Cpu,
  Loader2,
  Menu,
  X,
  LogOut,
  User,
  ImageIcon,
  Clock,
  BarChart3,
  FileSignature,
  Paperclip,
  Volume2,
  VolumeX,
  Zap,
  Mailbox,
  Radio,
  SendHorizontal,
  Activity,
  Database,
  UserCheck,
  Layers,
  Timer,
  AtSign,
  Maximize2,
  Minimize2,
  Trophy,
  ChevronDown,
  Binary,
  Lightbulb,
  Layout,
  GraduationCap,
  Package as PackageIcon,
  Tags,
  BadgeCheck,
  ClipboardList,
  Shield,
  CreditCard,
  Code,
  Rocket,
  HardDrive,
  Target,
  Settings2,
  Palette,
  SearchCode,
  ShieldAlert,
  Puzzle,
  HeartPulse,
  History,
  Lock,
  Building2,
  RotateCcw,
  Paintbrush,
  Info,
  Banknote
} from 'lucide-react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useUser } from '@/hooks/use-user';
import { useAudio } from '@/hooks/use-audio';
import { GlassPanel, GlassNav, GlassButton } from '@/components/shared/glass';
import { CMS_REGISTRY } from '@/lib/cms-registry';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';

interface NavItem {
  icon: any;
  label: string;
  href: string;
  permission: any;
  subItems?: { label: string; href: string; icon: any }[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function DashboardLayoutShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { hasPermission, profile } = usePermissions();
  const { user, logout } = useUser();
  const { preferences, updatePreferences } = useAudio();

  const { data: notifications } = useQueryMesh<any>('notifications', [
    where('recipientUid', '==', user?.uid || ''),
    where('status', '==', 'unread'),
    orderBy('createdAt', 'desc')
  ], 10, !!user);

  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  const isClient = profile?.roles?.includes('CLIENT');
  const isCoreTeam = profile?.roles?.includes('CORE_TEAM');

  const navGroups: NavGroup[] = [
    {
      label: "Main Hub",
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', permission: null },
        { icon: ClipboardList, label: 'Get Started', href: '/dashboard/onboarding', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: MessageSquare, label: 'Messages', href: '/dashboard/chat', permission: null },
        { icon: Users, label: 'Clients', href: '/dashboard/crm', permission: APN_PERMISSIONS.CLIENTS_READ },
        { icon: Briefcase, label: 'Projects', href: '/dashboard/projects', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: Clock, label: 'Time Tracking', href: '/dashboard/timesheets', permission: null },
        { icon: Bell, label: 'Reminders', href: '/dashboard/reminders', permission: null },
        { icon: Trophy, label: 'Leaderboard', href: '/dashboard/hr/leaderboard', permission: APN_PERMISSIONS.USERS_READ },
        { icon: UserCheck, label: 'Our Team', href: '/dashboard/settings/team', permission: APN_PERMISSIONS.USERS_READ },
        { icon: Wallet, label: isClient ? 'Invoices' : 'Finances', href: '/dashboard/finances', permission: APN_PERMISSIONS.FINANCE_READ },
        { icon: Paperclip, label: 'Document Center', href: '/dashboard/documents', permission: APN_PERMISSIONS.DOCUMENTS_READ },
        { icon: FileSignature, label: 'Agreements', href: '/dashboard/agreements', permission: APN_PERMISSIONS.AGREEMENTS_CREATE },
        { icon: Calendar, label: 'Calendar', href: '/dashboard/calendar', permission: null },
      ]
    },
    {
      label: "Production Architect",
      items: [
        { 
          icon: Code, 
          label: 'Website Design', 
          href: '#', 
          permission: APN_PERMISSIONS.CMS_MANAGE,
          subItems: [
            { label: 'Hero Section', href: '/dashboard/cms/hero', icon: Rocket },
            { label: 'About Page', href: '/dashboard/cms/about', icon: Info },
            { label: 'Team Page', href: '/dashboard/cms/team', icon: Users },
            { label: 'Systems', href: '/dashboard/cms/systems', icon: Cpu },
            { label: 'Tech Stack', href: '/dashboard/cms/tech-stack', icon: Binary },
            { label: 'Services Page', href: '/dashboard/cms/services', icon: Zap },
            { label: 'Industries Page', href: '/dashboard/cms/industries', icon: Briefcase },
            { label: 'Pricing Page', href: '/dashboard/cms/pricing', icon: Banknote },
            { label: 'Solutions', href: '/dashboard/cms/solutions', icon: Lightbulb },
            { label: 'Course Category', href: '/dashboard/cms/course-category', icon: GraduationCap },
            { label: 'Blocks', href: '/dashboard/cms/blocks', icon: Layers },
            { label: 'Layout Blueprints', href: '/dashboard/cms/blueprints', icon: Paintbrush },
            { label: 'Custom Nodes', href: '/dashboard/cms/custom', icon: Layout }
          ]
        },
        {
          icon: PackageIcon,
          label: 'Product Mesh',
          href: '#',
          permission: APN_PERMISSIONS.CMS_MANAGE,
          subItems: [
            { label: 'Packages', href: '/dashboard/cms?cat=PACKAGES', icon: PackageIcon },
            { label: 'Standard Costs', href: '/dashboard/cms?cat=EXPENSE_ITEM', icon: Tags },
            { label: 'Partner Merge', href: '/dashboard/cms?cat=PORTFOLIO', icon: BadgeCheck }
          ]
        },
        {
          icon: Shield,
          label: 'Legal Policies',
          href: '/dashboard/settings/legal',
          permission: APN_PERMISSIONS.CMS_MANAGE
        },
        {
          icon: RotateCcw,
          label: 'License Sync',
          href: '/dashboard/finances/sync',
          permission: APN_PERMISSIONS.FINANCE_READ
        }
      ]
    },
    {
      label: "Technical Tools",
      items: [
        { icon: ImageIcon, label: 'Media Library', href: '/dashboard/media', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: Mailbox, label: 'Corporate Email', href: '/dashboard/mail', permission: APN_PERMISSIONS.MAIL_READ },
        { 
          icon: Radio, 
          label: 'Marketing Hub', 
          href: '#', 
          permission: APN_PERMISSIONS.CMS_MANAGE,
          subItems: [
            { label: 'Audience List', href: '/dashboard/mail/newsletter', icon: Users },
            { label: 'Campaigns', href: '/dashboard/mail/newsletter/campaigns', icon: Target },
            { label: 'Email Templates', href: '/dashboard/mail/newsletter/templates', icon: Layout },
            { label: 'Automations', href: '/dashboard/mail/newsletter?tab=automations', icon: Zap },
          ]
        },
      ]
    },
    {
      label: "Administration",
      items: [
        { icon: BarChart3, label: 'Business Reports', href: '/dashboard/reports', permission: APN_PERMISSIONS.REPORTS_READ },
        { icon: Activity, label: 'Activity History', href: '/dashboard/activity', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        {
          icon: Settings2,
          label: 'Settings Hub',
          href: '/dashboard/settings',
          permission: APN_PERMISSIONS.SYSTEM_SETTINGS_MANAGE,
          subItems: [
            { label: 'Company Info', href: '/dashboard/settings/general', icon: Building2 },
            { label: 'Branding', href: '/dashboard/settings/branding', icon: Palette },
            { label: 'Search & Social', href: '/dashboard/settings/seo', icon: SearchCode },
            { label: 'Privacy & Legal', href: '/dashboard/settings/legal', icon: ShieldCheck },
            { label: 'Security Rules', href: '/dashboard/settings/security', icon: ShieldAlert },
            { label: 'Active Users', href: '/dashboard/security', icon: Lock },
            { label: 'Verify Identity', href: '/dashboard/security/verifications', icon: UserCheck },
            { label: 'Workflow Rules', href: '/dashboard/settings/automation', icon: Zap },
            { label: 'Execution History', href: '/dashboard/settings/automation/logs', icon: History },
            { label: 'System Health', href: '/dashboard/settings/health', icon: HeartPulse },
            { label: 'Connections', href: '/dashboard/settings/integrations', icon: Puzzle },
            { label: 'Data Backups', href: '/dashboard/settings/backup', icon: ShieldCheck },
            { label: 'Email Designer', href: '/dashboard/settings/templates', icon: Layout },
          ]
        }
      ]
    }
  ];

  useEffect(() => {
    const currentUrl = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
    const groupsToExpand: string[] = [];
    
    navGroups.forEach(group => {
      group.items.forEach(item => {
        if (item.subItems?.some(sub => currentUrl.includes(sub.href))) {
          groupsToExpand.push(item.label);
        }
      });
    });

    if (groupsToExpand.length > 0) {
      setExpandedGroups(prev => {
        const next = [...prev];
        groupsToExpand.forEach(label => {
          if (!next.includes(label)) next.push(label);
        });
        return next;
      });
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    setMobileOpen(false);
    setShowMobileSearch(false);
  }, [pathname]);

  const toggleGroup = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedGroups(prev => 
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    router.push(`/dashboard/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setTimeout(() => {
      setIsSearching(false);
      setShowMobileSearch(false);
    }, 800);
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-20 flex items-center px-6 shrink-0 border-b border-border/30">
        <Link href="/" className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500 overflow-hidden">
            {branding?.compactIcon ? (
              <Image src={branding.compactIcon} alt="" width={32} height={32} className="object-contain" unoptimized />
            ) : <Cpu className="text-primary-foreground w-6 h-6" />}
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="flex flex-col">
              <span className="font-black text-lg tracking-tighter leading-none font-headline truncate max-w-[140px]">
                {branding?.shortName || 'APN'}
              </span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1 truncate max-w-[140px]">
                {branding?.brandName?.split(' ')[1] || 'WebWorks'}
              </span>
            </div>
          )}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(item => {
            if (isCoreTeam && item.label === 'Projects') return false;
            return !item.permission || hasPermission(item.permission as any);
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className="space-y-1">
              {(!collapsed || mobileOpen) && (
                <h4 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 mb-2 mt-4">
                  {group.label}
                </h4>
              )}
              {visibleItems.map((item) => {
                const currentUrl = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
                const isActive = pathname === item.href || (item.subItems?.some(s => currentUrl.includes(s.href)) || false);
                const isExpanded = expandedGroups.includes(item.label);
                const hasSubItems = item.subItems && item.subItems.length > 0;

                return (
                  <div key={item.label} className="space-y-1">
                    {hasSubItems ? (
                      <button 
                        type="button"
                        onClick={(e) => toggleGroup(e, item.label)}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-300 group relative outline-none",
                          isActive && !isExpanded ? "bg-primary/5 text-primary" : "hover:bg-primary/5 text-foreground hover:text-primary"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="w-5 h-5 shrink-0 text-primary" />
                          {(!collapsed || mobileOpen) && <span className="text-sm font-bold tracking-tight">{item.label}</span>}
                        </div>
                        {(!collapsed || mobileOpen) && (
                          <ChevronDown className={cn("w-4 h-4 transition-transform duration-300 opacity-40", isExpanded && "rotate-180")} />
                        )}
                      </button>
                    ) : (
                      <Link 
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 group relative",
                          isActive 
                            ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-[1.02]" 
                            : "hover:bg-primary/10 text-foreground hover:text-primary"
                        )}
                      >
                        <item.icon className={cn(
                          "w-5 h-5 shrink-0 transition-all duration-300",
                          isActive ? "text-primary-foreground scale-110" : "text-primary"
                        )} />
                        {(!collapsed || mobileOpen) && <span className="text-sm font-bold tracking-tight">{item.label}</span>}
                      </Link>
                    )}

                    {hasSubItems && isExpanded && (!collapsed || mobileOpen) && (
                      <div className="pl-4 space-y-1 mt-1 animate-in slide-in-from-top-2 duration-300">
                        {item.subItems?.map(sub => {
                          const isSubActive = currentUrl.includes(sub.href);
                          return (
                            <Link 
                              key={sub.label}
                              href={sub.href}
                              className={cn(
                                "flex items-center gap-3 p-2.5 rounded-xl transition-all text-xs font-bold",
                                isSubActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                              )}
                            >
                              <sub.icon className="w-3.5 h-3.5" />
                              <span>{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/30 space-y-3 shrink-0 bg-background/50 backdrop-blur-md">
        {(!collapsed || mobileOpen) && <ThemeToggle />}
        <button 
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full hidden lg:flex items-center justify-center p-3 rounded-2xl hover:bg-primary/5 transition-all group"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
          ) : (
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary group-hover:translate-x-[-4px] transition-transform">
              <ChevronLeft className="w-5 h-5" />
              <span>Collapse</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/20">
      <GlassPanel 
        className={cn(
          "hidden lg:flex transition-all duration-500 z-[60] rounded-none border-t-0 border-b-0 border-l-0 shrink-0",
          collapsed ? 'w-20' : 'w-72'
        )}
      >
        <NavContent />
      </GlassPanel>

      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[70] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <GlassPanel 
        className={cn(
          "fixed inset-y-0 left-0 w-72 z-[80] lg:hidden transition-transform duration-300 flex flex-col rounded-none shadow-3xl bg-background",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="absolute top-4 right-4 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} className="rounded-xl p-2 h-10 w-10">
            <X className="w-8 h-8 text-foreground" />
          </Button>
        </div>
        <NavContent />
      </GlassPanel>

      <div className="flex-1 flex flex-col min-0 overflow-hidden relative">
        <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />

        <GlassNav className="h-20 flex items-center justify-between z-50 gap-4 border-t-0 border-x-0">
          <div className="flex items-center gap-4 flex-1">
            <Button variant="ghost" size="icon" className="lg:hidden h-12 w-12 rounded-xl" onClick={() => setMobileOpen(true)}>
              <Menu className="w-7 h-7" />
            </Button>
            <div className={cn(
              "flex-1 max-w-lg transition-all",
              showMobileSearch ? "fixed inset-0 bg-background z-[110] p-4 flex items-center gap-4 animate-in slide-in-from-top duration-300" : "hidden sm:block"
            )}>
              <form onSubmit={handleSearch} className="relative w-full">
                {isSearching ? <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" /> : <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />}
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search database..." 
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-primary/5 border-transparent border-2 focus:border-primary/40 rounded-2xl text-sm focus:outline-none transition-all font-bold"
                  )}
                />
              </form>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-6">
            <Button variant="ghost" size="icon" className="sm:hidden h-12 w-12 rounded-xl" onClick={() => setShowMobileSearch(true)}>
              <Search className="w-6 h-6 text-primary" />
            </Button>
            <div className="hidden xs:flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-2xl hover:bg-primary/5 h-11 w-11" onClick={() => updatePreferences({ masterMute: !preferences.masterMute })}>
                {preferences.masterMute ? <VolumeX className="w-5 h-5 text-destructive" /> : <Volume2 className="w-5 h-5 text-primary" />}
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative rounded-2xl hover:bg-primary/5 h-11 w-11">
                    <Bell className="w-5 h-5 text-primary" />
                    {notifications.length > 0 && (
                      <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full border-2 border-background animate-pulse"></span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 rounded-[2rem] p-2 glass-card">
                  <DropdownMenuLabel className="px-4 py-3">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Recent Alerts</span>
                       {notifications.length > 0 && <Badge variant="default" className="text-[8px] h-4">{notifications.length} NEW</Badge>}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/30" />
                  <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-1 space-y-1">
                    {notifications.length === 0 ? (
                      <div className="p-10 text-center space-y-3 opacity-40">
                         <ShieldCheck className="w-8 h-8 mx-auto text-primary" />
                         <p className="text-[9px] font-black uppercase tracking-widest">All caught up</p>
                      </div>
                    ) : (
                      notifications.map((notif: any) => (
                        <DropdownMenuItem key={notif.id} asChild className="rounded-2xl p-4 cursor-pointer focus:bg-primary/5 transition-all">
                          <Link href={notif.secure_link || '#'}>
                            <div className="flex gap-4 items-start w-full">
                               <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                  <Zap className="w-4 h-4 text-primary" />
                               </div>
                               <div className="min-w-0 space-y-1">
                                  <p className="font-bold text-xs leading-none truncate">{notif.title}</p>
                                  <p className="text-[10px] text-muted-foreground line-clamp-2 leading-snug">{notif.message}</p>
                               </div>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="h-8 w-[1px] bg-border/50 mx-1 hidden sm:block" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 p-1 rounded-2xl hover:bg-primary/5 transition-all group">
                  <div className="text-right hidden sm:block mr-1">
                    <p className="text-sm font-black tracking-tight">{user?.displayName || 'User'}</p>
                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.15em] mt-0.5">Online</p>
                  </div>
                  <Avatar className="h-10 w-10 border-2 border-primary/20 group-hover:border-primary/40 transition-all rounded-xl">
                    <AvatarImage src={user?.photoURL || ''} className="object-cover" />
                    <AvatarFallback className="bg-primary/10 text-primary font-black rounded-xl">{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-[1.5rem] p-2 glass-card">
                <DropdownMenuLabel className="px-4 py-3"><p className="text-sm font-black truncate">{user?.email}</p></DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/30" />
                <DropdownMenuItem className="rounded-xl px-4 py-3 font-bold gap-3"><User className="w-4 h-4" /> My Profile</DropdownMenuItem>
                <DropdownMenuItem onClick={() => logout()} className="rounded-xl px-4 py-3 text-destructive font-bold gap-3"><LogOut className="w-4 h-4" /> Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </GlassNav>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
          <div className="space-y-8 md:space-y-12 animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
