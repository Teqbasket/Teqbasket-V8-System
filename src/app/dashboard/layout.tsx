
'use client';

import React, { useState } from 'react';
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
  BarChart4
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const navGroups = [
    {
      label: "Operations",
      items: [
        { icon: LayoutDashboard, label: 'Hub', href: '/dashboard' },
        { icon: Users, label: 'CRM & Leads', href: '/dashboard/crm' },
        { icon: Briefcase, label: 'Project Desk', href: '/dashboard/projects' },
        { icon: Wallet, label: 'Finance Engine', href: '/dashboard/finances' },
        { icon: Calendar, label: 'Bookings', href: '/dashboard/bookings' },
      ]
    },
    {
      label: "Content & Sales",
      items: [
        { icon: FileText, label: 'CMS Manager', href: '/dashboard/cms' },
        { icon: Globe, label: 'Website Monitor', href: '/dashboard/monitor' },
        { icon: Mail, label: 'Mail Center', href: '/dashboard/mail' },
      ]
    },
    {
      label: "Intelligence",
      items: [
        { icon: BarChart4, label: 'Executive Reports', href: '/dashboard/reports' },
        { icon: ShieldCheck, label: 'Security Center', href: '/dashboard/security' },
        { icon: Settings, label: 'System Admin', href: '/dashboard/settings' },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary selection:text-primary-foreground">
      {/* Sidebar */}
      <aside 
        className={cn(
          "transition-all duration-300 border-r bg-card flex flex-col z-50",
          collapsed ? 'w-20' : 'w-72'
        )}
      >
        <div className="h-16 flex items-center px-6 border-b shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <span className="text-primary-foreground font-bold text-lg">A</span>
            </div>
            {!collapsed && <span className="font-bold text-lg truncate tracking-tight">Business OS</span>}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-2">
              {!collapsed && (
                <h4 className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                  {group.label}
                </h4>
              )}
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                        : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <item.icon className={cn(
                      "w-5 h-5 shrink-0 transition-colors",
                      isActive ? "text-primary-foreground" : "group-hover:text-primary"
                    )} />
                    {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                    {collapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-primary text-primary-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t space-y-2">
          <ThemeToggle />
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Topbar */}
        <header className="h-16 bg-card border-b px-6 flex items-center justify-between z-40">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Query Business OS Mesh..." 
                className="w-full pl-10 pr-4 py-2 bg-secondary/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-secondary transition-colors group">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-background group-hover:scale-110 transition-transform"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold leading-none">Alex Rivera</p>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mt-1">Master Admin / CEO</p>
              </div>
              <Avatar className="h-9 w-9 border-2 border-primary/20">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback className="bg-primary/10 text-primary">AR</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
