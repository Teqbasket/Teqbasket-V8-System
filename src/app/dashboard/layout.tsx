'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  ExternalLink,
  ImageIcon,
  Clock,
  BarChart3,
  FileSignature,
  Paperclip,
  Code,
  Volume2,
  VolumeX,
  Zap,
  Mailbox,
  Radio,
  SendHorizontal,
  Activity,
  ShieldAlert,
  Database,
  ShieldEllipsis,
  UserCheck
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { isValidAPNId } from '@/lib/id-generator';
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
import { GlassPanel, GlassNav, GlassSurface, GlassButton } from '@/components/shared/glass';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { hasPermission, profile } = usePermissions();
  const { user, logout } = useUser();
  const { preferences, updatePreferences } = useAudio();

  const isClient = profile?.roles?.includes('CLIENT');

  useEffect(() => {
    setMobileOpen(false);
    setShowMobileSearch(false);
  }, [pathname]);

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

  const navGroups = [
    {
      label: "Operations",
      items: [
        { icon: LayoutDashboard, label: 'Hub', href: '/dashboard', permission: null },
        { icon: MessageSquare, label: 'Chat Mesh', href: '/dashboard/chat', permission: null },
        { icon: Users, label: 'CRM & Leads', href: '/dashboard/crm', permission: APN_PERMISSIONS.CLIENTS_READ },
        { icon: Briefcase, label: 'Project Desk', href: '/dashboard/projects', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: Clock, label: 'Timesheets', href: '/dashboard/timesheets', permission: null },
        { icon: UserCheck, label: 'HR Management', href: '/dashboard/settings', permission: APN_PERMISSIONS.USERS_READ },
        { icon: Wallet, label: isClient ? 'Billing & Invoices' : 'Finance Engine', href: '/dashboard/finances', permission: APN_PERMISSIONS.FINANCE_READ },
        { icon: Paperclip, label: 'Document Center', href: '/dashboard/documents', permission: APN_PERMISSIONS.DOCUMENTS_READ },
        { icon: FileSignature, label: 'Agreements', href: '/dashboard/agreements', permission: APN_PERMISSIONS.AGREEMENTS_CREATE },
        { icon: Calendar, label: 'Bookings', href: '/dashboard/bookings', permission: null },
      ]
    },
    {
      label: "Content & Sales",
      items: [
        { icon: FileText, label: 'CMS Manager', href: '/dashboard/cms', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: ImageIcon, label: 'Media Mesh', href: '/dashboard/media', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: Globe, label: 'Website Monitor', href: '/dashboard/monitor', permission: APN_PERMISSIONS.DEVOPS_READ },
        { icon: Mailbox, label: 'Mail Center', href: '/dashboard/mail', permission: APN_PERMISSIONS.MAIL_READ },
        { icon: Radio, label: 'Newsletter Hub', href: '/dashboard/mail/newsletter', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: SendHorizontal, label: 'Campaign Mesh', href: '/dashboard/mail/newsletter/campaigns', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: Code, label: 'Comm. Blueprints', href: '/dashboard/mail/newsletter/templates', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: Zap, label: 'Mail Health Hub', href: '/dashboard/mail/health', permission: APN_PERMISSIONS.MAIL_READ },
        { icon: Settings, label: 'Mail Settings', href: '/dashboard/mail/settings', permission: APN_PERMISSIONS.MAIL_SEND },
      ]
    },
    {
      label: "Intelligence",
      items: [
        { icon: BarChart3, label: 'Intelligence Hub', href: '/dashboard/reports', permission: APN_PERMISSIONS.REPORTS_READ },
        { icon: Activity, label: 'Activity Ledger', href: '/dashboard/activity', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { icon: ShieldCheck, label: 'Security Center', href: '/dashboard/security', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { icon: Database, label: 'Disaster Recovery', href: '/dashboard/settings/backup', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { icon: ShieldEllipsis, label: 'Ecosystem Diagnostics', href: '/dashboard/settings/diagnostics', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { icon: Settings, label: 'System Admin', href: '/dashboard/settings', permission: APN_PERMISSIONS.USERS_READ },
        { icon: Zap, label: 'Automation Rules', href: '/dashboard/settings/automation', permission: APN_PERMISSIONS.USERS_READ },
        { icon: Code, label: 'Event Blueprints', href: '/dashboard/settings/templates', permission: APN_PERMISSIONS.CMS_MANAGE },
      ]
    }
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-20 flex items-center px-6 shrink-0 border-b border-border/30">
        <Link href="/" className="flex items-center gap-3 group cursor-pointer" aria-label="APN OS Home">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
            <Cpu className="text-primary-foreground w-6 h-6" />
          </div>
          {(!collapsed || mobileOpen) && (
            <div className="flex flex-col">
              <span className="font-black text-lg tracking-tighter leading-none">APN OS</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1">WebWorks</span>
            </div>
          )}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar" aria-label="Main Navigation">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(item => !item.permission || hasPermission(item.permission as any));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className="space-y-2">
              {(!collapsed || mobileOpen) && (
                <h4 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 mb-3">
                  {group.label}
                </h4>
              )}
              {visibleItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-2xl transition-all duration-300 group relative",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-[1.02]" 
                        : "hover:bg-primary/10 text-muted-foreground hover:text-primary"
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon className={cn(
                      "w-5 h-5 shrink-0 transition-all duration-300",
                      isActive ? "text-primary-foreground scale-110" : "group-hover:text-primary"
                    )} aria-hidden="true" />
                    {(!collapsed || mobileOpen) && <span className="text-sm font-bold tracking-tight">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/30 space-y-3">
        {(!collapsed || mobileOpen) && <ThemeToggle />}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="w-full hidden lg:flex items-center justify-center p-3 rounded-2xl hover:bg-primary/5 transition-all group"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
          ) : (
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary">
              <ChevronLeft className="w-5 h-5" />
              <span>Collapse Interface</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/20">
      <Link 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-xl"
      >
        Skip to main content
      </Link>
      
      <GlassPanel 
        className={cn(
          "hidden lg:flex transition-all duration-500 z-[60] rounded-none border-t-0 border-b-0 border-l-0",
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
          "fixed inset-y-0 left-0 w-72 z-[80] lg:hidden transition-transform duration-300 flex flex-col rounded-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Mobile Navigation"
      >
        <div className="absolute top-4 right-4 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="w-5 h-5" />
          </Button>
        </div>
        <NavContent />
      </GlassPanel>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Background Mesh Propagation */}
        <div className="absolute inset-0 -z-10 liquid-mesh opacity-30" />

        <GlassNav className="h-20 flex items-center justify-between z-50 gap-4 border-t-0 border-x-0">
          <div className="flex items-center gap-4 flex-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden" 
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </Button>

            <div className={cn(
              "flex-1 max-w-lg transition-all",
              showMobileSearch ? "fixed inset-0 bg-background z-[110] p-4 flex items-center gap-4" : "hidden sm:block"
            )}>
              {showMobileSearch && (
                <Button variant="ghost" size="icon" onClick={() => setShowMobileSearch(false)} aria-label="Close search">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              )}
              <form onSubmit={handleSearch} className="relative w-full" role="search">
                {isSearching ? (
                  <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
                ) : (
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                )}
                <input 
                  type="text" 
                  autoFocus={showMobileSearch}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Query OS Registry..." 
                  className={cn(
                    "w-full pl-12 pr-4 py-3 bg-primary/5 border-transparent border-2 focus:border-primary/40 rounded-2xl text-sm focus:outline-none transition-all font-bold",
                    isValidAPNId(searchQuery.toUpperCase()) && "border-primary/60 text-primary"
                  )}
                  aria-label="Search across the ecosystem"
                />
              </form>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-6">
            <Button 
              variant="ghost" 
              size="icon" 
              className="sm:hidden"
              onClick={() => setShowMobileSearch(true)}
              aria-label="Open search"
            >
              <Search className="w-5 h-5 text-muted-foreground" />
            </Button>

            <div className="hidden xs:flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-2xl hover:bg-primary/5"
                onClick={() => updatePreferences({ masterMute: !preferences.masterMute })}
                aria-label={preferences.masterMute ? "Unmute system audio" : "Mute system audio"}
              >
                {preferences.masterMute ? <VolumeX className="w-5 h-5 text-destructive" /> : <Volume2 className="w-5 h-5 text-muted-foreground" />}
              </Button>
              <Button variant="ghost" size="icon" className="relative rounded-2xl hover:bg-primary/5" aria-label="View notifications">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full border-2 border-background animate-pulse"></span>
              </Button>
            </div>
            
            <div className="h-8 w-[1px] bg-border/50 mx-1 hidden sm:block" aria-hidden="true" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 p-1 rounded-2xl hover:bg-primary/5 transition-all focus-visible:ring-2 focus-visible:ring-primary focus:outline-none group" aria-label="User Profile menu">
                  <div className="text-right hidden sm:block mr-1">
                    <p className="text-sm font-black tracking-tight">{user?.displayName || 'System User'}</p>
                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.15em] mt-0.5">Active Session</p>
                  </div>
                  <Avatar className="h-10 w-10 border-2 border-primary/20 group-hover:border-primary/40 transition-all rounded-xl">
                    <AvatarImage src={user?.photoURL || ''} alt="" />
                    <AvatarFallback className="bg-primary/10 text-primary font-black rounded-xl">
                      {user?.displayName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-[1.5rem] p-2 glass-card border-border/40">
                <DropdownMenuLabel className="px-4 py-3">
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-1">Authenticated Identity</p>
                  <p className="text-sm font-black truncate">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border/30" />
                <DropdownMenuItem className="rounded-xl px-4 py-3 cursor-pointer focus:bg-primary/10 focus:text-primary font-bold flex items-center gap-3 transition-all">
                  <User className="w-4 h-4" /> Personal Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl px-4 py-3 cursor-pointer focus:bg-primary/10 focus:text-primary font-bold flex items-center gap-3 transition-all">
                  <Settings className="w-4 h-4" /> Account Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border/30" />
                <DropdownMenuItem onClick={() => logout()} className="rounded-xl px-4 py-3 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive font-bold flex items-center gap-3 transition-all">
                  <LogOut className="w-4 h-4" /> Terminate Session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </GlassNav>

        <main id="main-content" className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar" tabIndex={-1}>
          <div className="space-y-8 md:space-y-12 animate-fade-in-up">
            <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 overflow-x-auto whitespace-nowrap custom-scrollbar pb-2 md:pb-0" aria-label="Breadcrumb">
              <Link href="/dashboard" className="hover:text-primary transition-colors">APN OS</Link>
              {pathname.split('/').filter(Boolean).slice(1).map((part, i, arr) => (
                <React.Fragment key={part}>
                  <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className={cn(i === arr.length - 1 && "text-primary/80")}>
                    {part.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
            </nav>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
