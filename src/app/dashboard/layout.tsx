
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
  Bell
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { icon: LayoutDashboard, label: 'Hub', href: '/dashboard' },
    { icon: Users, label: 'CRM & Leads', href: '/dashboard/crm' },
    { icon: Briefcase, label: 'Projects', href: '/dashboard/projects' },
    { icon: Wallet, label: 'Finances', href: '/dashboard/finances' },
    { icon: FileText, label: 'CMS Manager', href: '/dashboard/cms' },
    { icon: MessageSquare, label: 'Communication', href: '/dashboard/chat' },
    { icon: Activity, label: 'Health & Monitor', href: '/dashboard/monitor' },
    { icon: Settings, label: 'System Admin', href: '/dashboard/settings' },
  ];

  return (
    <div className="flex h-screen bg-secondary/20 overflow-hidden selection:bg-primary selection:text-primary-foreground">
      {/* Sidebar */}
      <aside 
        className={`${
          collapsed ? 'w-20' : 'w-72'
        } transition-all duration-300 sidebar-blur flex flex-col z-50`}
      >
        <div className="h-16 flex items-center px-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <span className="text-primary-foreground font-bold text-lg">A</span>
            </div>
            {!collapsed && <span className="font-bold text-lg truncate">Business OS</span>}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => (
            <Link 
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors group relative"
            >
              <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-primary text-primary-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-background border-b px-6 flex items-center justify-between z-40">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search across OS modules..." 
                className="w-full pl-10 pr-4 py-2 bg-secondary/50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-secondary transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold leading-none">Alex Rivera</p>
                <p className="text-xs text-muted-foreground mt-1">CEO / Master Admin</p>
              </div>
              <Avatar>
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>AR</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
