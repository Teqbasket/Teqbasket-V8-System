"use client";

import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarTrigger } from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  ShoppingBag, 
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
  PackageCheck
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { toast } from "@/hooks/use-toast";

const adminNav = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Services", href: "/admin/services", icon: Database },
  { name: "Projects", href: "/admin/projects", icon: FolderKanban },
  { name: "Marketplace", href: "/admin/marketplace", icon: ShoppingBag },
  { name: "Order Logs", href: "/admin/orders", icon: PackageCheck },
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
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

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-border">
          <SidebarHeader className="p-4">
            <Link href="/" className="flex items-center gap-2 px-2">
              <div className="p-1.5 bg-primary rounded-md">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <span className="font-headline font-bold text-lg tracking-tight">Admin<span className="text-accent">Panel</span></span>
            </Link>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminNav.map((item) => (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton asChild isActive={pathname === item.href}>
                        <Link href={item.href} className="gap-3">
                          <item.icon className="w-4 h-4" />
                          <span>{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Configuration</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {configNav.map((item) => (
                    <SidebarMenuItem key={item.name}>
                      <SidebarMenuButton asChild isActive={pathname === item.href}>
                        <Link href={item.href} className="gap-3">
                          <item.icon className="w-4 h-4" />
                          <span>{item.name}</span>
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
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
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

          <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}