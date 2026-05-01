
"use client";

import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarTrigger } from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  FolderKanban, 
  Settings, 
  Users, 
  BarChart3, 
  Database, 
  Mail, 
  Globe, 
  Cpu, 
  LogOut, 
  CreditCard, 
  Home, 
  PanelsTopLeft, 
  Layout, 
  Network, 
  FileText, 
  Zap, 
  Megaphone, 
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
  History
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

const adminNav = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Services", href: "/admin/services", icon: Database },
  { name: "Projects", href: "/admin/projects", icon: FolderKanban },
  { name: "Marketplace", href: "/admin/marketplace", icon: ShoppingBag },
  { name: "Order Logs", href: "/admin/orders", icon: History },
  { name: "Newsletter", href: "/admin/newsletter", icon: Megaphone },
  { name: "Industry Mesh", href: "/admin/industries", icon: Network },
  { name: "Estimate Registry", href: "/admin/estimates", icon: Zap },
  { name: "Invoices", href: "/admin/invoices", icon: FileText },
  { name: "Pricing Plans", href: "/admin/pricing", icon: CreditCard },
  { name: "CRM Intelligence", href: "/admin/customers", icon: Users },
  { name: "Staff Members", href: "/admin/staff", icon: ShieldCheck },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

const configNav = [
  { name: "Header Editor", href: "/admin/settings/header", icon: Layout },
  { name: "Homepage Editor", href: "/admin/settings/homepage", icon: Home },
  { name: "Footer Editor", href: "/admin/settings/footer", icon: PanelsTopLeft },
  { name: "Site Design", href: "/admin/settings/design", icon: Globe },
  { name: "Email Templates", href: "/admin/settings/email", icon: Mail },
  { name: "System Config", href: "/admin/settings/system", icon: Settings },
];

const AUTHORIZED_ADMINS = ["teqbasketcanada@gmail.com"];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: "Session Terminated", description: "Node disconnected safely." });
      router.push('/');
    } catch (e) {
      toast({ title: "Logout Failed", variant: "destructive" });
    }
  };

  const isAdmin = user && AUTHORIZED_ADMINS.includes(user.email || "");

  if (isUserLoading) {
    return (
      <div className="h-screen w-full bg-background flex flex-col items-center justify-center gap-6">
        <Cpu className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Verifying_Identity...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-6 text-center p-6 bg-[#050608]">
        <div className="p-5 bg-destructive/10 rounded-2xl border border-destructive/20 shadow-2xl shadow-destructive/10">
          <ShieldCheck className="w-14 h-14 text-destructive" />
        </div>
        <div className="space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter">Terminal Restricted</h1>
          <div className="bg-secondary/20 p-4 rounded-xl border border-white/5 max-w-xs mx-auto">
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
              <AlertCircle className="w-3 h-3" /> Required_Admin_Node:
            </p>
            <ul className="text-xs font-mono text-primary space-y-1">
              {AUTHORIZED_ADMINS.map(email => <li key={email}>{email}</li>)}
            </ul>
          </div>
          <p className="text-muted-foreground text-xs md:text-sm max-w-xs mx-auto leading-relaxed font-light">
            Please sign in with the verified administrative identity to access this mesh layer.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleLogout} className="rounded-full px-6 h-10 border-white/10 font-bold uppercase tracking-widest text-[9px]">
            Switch Account
          </Button>
          <Link href="/">
            <Button variant="default" className="rounded-full px-6 h-10 bg-primary font-bold uppercase tracking-widest text-[9px]">
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-border" style={{ "--sidebar-width": "15rem" } as React.CSSProperties}>
          <SidebarHeader className="p-4">
            <Link href="/" className="flex items-center gap-2 px-2">
              <div className="p-1.5 bg-primary rounded-md">
                <Cpu className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <span className="font-headline font-bold text-base md:text-lg tracking-tight">Admin<span className="text-accent">Panel</span></span>
            </Link>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] px-3">Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminNav.map((item) => (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton asChild isActive={pathname === item.href} className="px-3 h-9">
                        <Link href={item.href} className="gap-2.5">
                          <item.icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] px-3">Configuration</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {configNav.map((item) => (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton asChild isActive={pathname === item.href} className="px-3 h-9">
                        <Link href={item.href} className="gap-2.5">
                          <item.icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-border">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={handleLogout}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive px-3 h-9"
                >
                  <LogOut className="w-4 h-4 mr-2.5 shrink-0" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="p-2 -ml-2" />
              <div className="p-1 bg-primary rounded-md">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <span className="font-headline font-bold text-sm">Admin<span className="text-accent">Panel</span></span>
            </div>
            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center">
              <Users className="w-4 h-4 text-muted-foreground" />
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-4 py-6 md:p-6 lg:p-10">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
