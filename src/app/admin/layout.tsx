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
  History,
  Terminal,
  Loader2,
  Contact,
  CalendarCheck,
  Timer,
  LifeBuoy,
  Inbox,
  Code,
  Star,
  Share2
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { doc } from "firebase/firestore";
import { AnimatedLogo } from "@/components/shared/animated-logo";

const adminNav = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Master Inbox", href: "/admin/inbox", icon: Inbox },
  { name: "API Mesh Manager", href: "/admin/api-mesh", icon: Share2 },
  { name: "Support Matrix", href: "/admin/support", icon: LifeBuoy },
  { name: "Discovery Nodes", href: "/admin/consultations", icon: CalendarCheck },
  { name: "Endorsement Mesh", href: "/admin/reviews", icon: Star },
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
  { name: "Support Editor", href: "/admin/settings/support", icon: Code },
  { name: "Discovery Editor", href: "/admin/settings/consultations", icon: Timer },
  { name: "Contact Editor", href: "/admin/settings/contact", icon: Contact },
  { name: "Footer Editor", href: "/admin/settings/footer", icon: PanelsTopLeft },
  { name: "Site Design", href: "/admin/settings/design", icon: Globe },
  { name: "Email Templates", href: "/admin/settings/email", icon: Mail },
  { name: "System Config", href: "/admin/settings/system", icon: Settings },
];

const AUTHORIZED_ADMINS = ["teqbasketcanada@gmail.com"];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const staffMemberRef = useMemoFirebase(() => (db && user) ? doc(db, 'staff_members', user.uid) : null, [db, user]);
  const { data: staffMember, isLoading: loadingStaff } = useDoc(staffMemberRef);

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

  const handleSignIn = async () => {
    if (!auth) return;
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast({ title: "Handshake Successful", description: "Identity node verified." });
    } catch (error: any) {
      toast({ title: "Handshake Failed", variant: "destructive" });
    }
  };

  const isAdmin = user && (AUTHORIZED_ADMINS.includes(user.email || "") || staffMember);

  if (isUserLoading || (user && loadingStaff)) {
    return (
      <div className="h-svh w-full bg-background flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
             <Cpu className="w-8 h-8 text-primary animate-spin" style={{ animationDuration: '3s' }} />
          </div>
          <div className="absolute inset-0 rounded-full border border-primary/20 animate-ping opacity-20" />
        </div>
        <p className="text-muted-foreground font-mono text-[8px] uppercase tracking-[0.4em] animate-pulse">Syncing_Identity_Matrix...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-10 text-center p-6 bg-background relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,102,204,0.05)_0%,transparent_70%)]" />
        <div className="relative z-10 flex flex-col items-center">
           <div className="p-1.5 bg-primary/10 rounded-2xl border border-primary/20 shadow-2xl mb-8 group hover:border-primary/50 transition-all duration-700">
             <AnimatedLogo size="lg" />
           </div>
           <h1 className="text-4xl md:text-6xl font-editorial tracking-tighter uppercase mb-4 text-foreground">Master <span className="text-primary">Terminal</span></h1>
           <p className="text-muted-foreground text-sm md:text-lg max-w-sm font-light leading-relaxed mb-10">
              Identity handshake required to access administrative edge nodes.
           </p>
           <Button onClick={handleSignIn} size="lg" className="h-16 px-12 bg-primary hover:bg-accent text-white font-bold rounded-2xl gap-4 shadow-2xl shadow-primary/20 uppercase tracking-[0.2em] transition-all">
              <ShieldCheck className="w-6 h-6" /> Initialize Handshake
           </Button>
           <Link href="/" className="mt-8">
             <Button variant="link" className="text-muted-foreground hover:text-foreground uppercase tracking-widest text-[10px]">Return to Public Mesh</Button>
           </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-6 text-center p-6 bg-background">
        <div className="p-5 bg-destructive/10 rounded-2xl border border-destructive/20 shadow-2xl shadow-destructive/10">
          <ShieldCheck className="w-14 h-14 text-destructive" />
        </div>
        <div className="space-y-4">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter">Terminal Restricted</h1>
          <div className="bg-secondary/20 p-4 rounded-xl border border-border max-w-xs mx-auto">
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2 flex items-center justify-center gap-2">
              <AlertCircle className="w-3 h-3" /> Active_Identity_Rejected:
            </p>
            <p className="text-xs font-mono text-primary truncate px-2">{user.email}</p>
          </div>
          <p className="text-muted-foreground text-xs md:text-sm max-w-xs mx-auto leading-relaxed font-light">
            Your current identity node does not have sufficient authority to access this mesh layer.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleLogout} className="rounded-full px-6 h-10 border-border font-bold uppercase tracking-widest text-[9px]">
            Switch Account
          </Button>
          <Link href="/">
            <Button variant="default" className="rounded-full px-6 h-10 bg-primary text-white font-bold uppercase tracking-widest text-[9px]">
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
        <Sidebar className="border-r border-border" style={{ "--sidebar-width": "16rem" } as React.CSSProperties}>
          <SidebarHeader className="p-4">
            <Link href="/" className="px-2">
              <AnimatedLogo size="sm" />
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
              <AnimatedLogo size="sm" />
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
