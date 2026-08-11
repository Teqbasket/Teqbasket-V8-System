
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Wallet, 
  FileText, 
  Settings, 
  MessageSquare, 
  Activity,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  Globe,
  ShieldCheck,
  Calendar,
  CreditCard,
  Mail,
  Zap,
  BarChart4,
  Cpu,
  Loader2
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/lib/permissions';
import { isValidAPNId } from '@/lib/id-generator';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const pathname = usePathname();
  const { hasPermission } = usePermissions();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    // Simulate Global ID Scan logic
    setTimeout(() => {
      if (isValidAPNId(searchQuery.toUpperCase())) {
        console.log(`Routing to entity: ${searchQuery.toUpperCase()}`);
        // In a real app: router.push(`/dashboard/lookup?id=${searchQuery}`)
      }
      setIsSearching(false);
    }, 800);
  };

  const navGroups = [
    {
      label: "Operations",
      items: [
        { icon: LayoutDashboard, label: 'Hub', href: '/dashboard', permission: null },
        { icon: Users, label: 'CRM & Leads', href: '/dashboard/crm', permission: APN_PERMISSIONS.CLIENTS_READ },
        { icon: Briefcase, label: 'Project Desk', href: '/dashboard/projects', permission: APN_PERMISSIONS.PROJECTS_READ },
        { icon: Wallet, label: 'Finance Engine', href: '/dashboard/finances', permission: APN_PERMISSIONS.FINANCE_READ },
        { icon: Calendar, label: 'Bookings', href: '/dashboard/bookings', permission: null },
      ]
    },
    {
      label: "Content & Sales",
      items: [
        { icon: FileText, label: 'CMS Manager', href: '/dashboard/cms', permission: APN_PERMISSIONS.CMS_MANAGE },
        { icon: Globe, label: 'Website Monitor', href: '/dashboard/monitor', permission: APN_PERMISSIONS.DEVOPS_READ },
        { icon: Mail, label: 'Mail Center', href: '/dashboard/mail', permission: APN_PERMISSIONS.MAIL_READ },
      ]
    },
    {
      label: "Intelligence",
      items: [
        { icon: BarChart4, label: 'Executive Reports', href: '/dashboard/reports', permission: APN_PERMISSIONS.REPORTS_READ },
        { icon: ShieldCheck, label: 'Security Center', href: '/dashboard/security', permission: APN_PERMISSIONS.SECURITY_AUDIT_READ },
        { icon: Settings, label: 'System Admin', href: '/dashboard/settings', permission: APN_PERMISSIONS.USERS_READ },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside 
        className={cn(
          "transition-all duration-500 border-r glass-card flex flex-col z-[60]",
          collapsed ? 'w-20' : 'w-72'
        )}
      >
        <div className="h-20 flex items-center px-6 shrink-0 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tighter leading-none">APN OS</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mt-1">WebWorks</span>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar scroll-smooth">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(item => !item.permission || hasPermission(item.permission as any));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label} className="space-y-2">
                {!collapsed && (
                  <h4 className="px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 mb-3">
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
                          : "hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <item.icon className={cn(
                        "w-5 h-5 shrink-0 transition-all duration-300",
                        isActive ? "text-primary-foreground scale-110" : "group-hover:text-primary"
                      )} />
                      {!collapsed && <span className="text-sm font-semibold tracking-tight">{item.label}</span>}
                      {collapsed && (
                        <div className="absolute left-full ml-4 px-3 py-2 bg-popover text-popover-foreground text-xs font-bold rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none shadow-2xl border z-50 whitespace-nowrap">
                          {item.label}
                        </div>
                      )}
                      {isActive && !collapsed && (
                        <div className="absolute right-3 w-1.5 h-1.5 bg-primary-foreground rounded-full" />
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/30 space-y-3">
          <ThemeToggle />
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-3 rounded-2xl hover:bg-secondary/80 transition-all group"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground group-hover:text-primary">
                <ChevronLeft className="w-5 h-5" />
                <span>Collapse Interface</span>
              </div>
            )}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 glass-nav px-8 flex items-center justify-between z-50">
          <div className="flex items-center gap-6 flex-1">
            <form onSubmit={handleSearch} className="relative max-w-lg w-full hidden lg:block">
              {isSearching ? (
                <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
              ) : (
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              )}
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Query OS IDs (e.g. APN-PRJ-2025-000001)..." 
                className={cn(
                  "w-full pl-12 pr-4 py-3 bg-secondary/30 border-transparent border focus:border-primary/20 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-medium",
                  isValidAPNId(searchQuery.toUpperCase()) && "border-primary/40 text-primary"
                )}
              />
            </form>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button className="relative p-3 rounded-2xl hover:bg-secondary/80 transition-all group border border-transparent hover:border-border">
                <Bell className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
                <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full border-2 border-background group-hover:scale-125 transition-transform animate-pulse"></span>
              </button>
              <button className="relative p-3 rounded-2xl hover:bg-secondary/80 transition-all group border border-transparent hover:border-border">
                <MessageSquare className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
              </button>
            </div>
            
            <div className="h-10 w-[1px] bg-border/50 mx-2" />

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold tracking-tight">Alex Rivera</p>
                <p className="text-[9px] font-black text-primary uppercase tracking-[0.15em] mt-0.5">Master Executive</p>
              </div>
              <div className="group relative">
                <Avatar className="h-11 w-11 border-2 border-primary/20 shadow-lg group-hover:border-primary transition-all cursor-pointer">
                  <AvatarImage src="https://github.com/shadcn.png" />
                  <AvatarFallback className="bg-primary/5 text-primary font-bold">AR</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 lg:p-12 custom-scrollbar bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-from),transparent_50%)] from-primary/5 to-transparent">
          <div className="max-w-[1600px] mx-auto space-y-12 animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
