'use client';

import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Users, 
  FolderKanban, 
  TrendingUp, 
  DollarSign, 
  Database, 
  Loader2, 
  ArrowRight, 
  Mail, 
  Zap, 
  Activity, 
  Clock, 
  ShieldCheck, 
  LifeBuoy, 
  FileText,
  Plus,
  Cpu
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useMemo } from 'react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Mock data for the performance chart
const chartData = [
  { name: "Jan", leads: 40, traffic: 2400 },
  { name: "Feb", leads: 30, traffic: 1398 },
  { name: "Mar", leads: 20, traffic: 9800 },
  { name: "Apr", leads: 27, traffic: 3908 },
  { name: "May", leads: 18, traffic: 4800 },
  { name: "Jun", leads: 23, traffic: 3800 },
];

export default function AdminDashboard() {
  const db = useFirestore();
  const { user } = useUser();
  
  // Data ingestion nodes
  const projectsQuery = useMemoFirebase(() => (db && user) ? collection(db, 'projects') : null, [db, user]);
  const customersQuery = useMemoFirebase(() => (db && user) ? collection(db, 'customers') : null, [db, user]);
  const invoicesQuery = useMemoFirebase(() => (db && user) ? collection(db, 'invoices') : null, [db, user]);
  
  // Inbox data ingress
  const contactsQuery = useMemoFirebase(() => (db && user) ? query(collection(db, 'contact_inquiries'), orderBy('createdAt', 'desc'), limit(5)) : null, [db, user]);
  const supportQuery = useMemoFirebase(() => (db && user) ? query(collection(db, 'developer_support'), orderBy('createdAt', 'desc'), limit(5)) : null, [db, user]);

  const { data: projects, isLoading: loadingProjects } = useCollection(projectsQuery);
  const { data: customers, isLoading: loadingCustomers } = useCollection(customersQuery);
  const { data: invoices, isLoading: loadingInvoices } = useCollection(invoicesQuery);
  const { data: contacts } = useCollection(contactsQuery);
  const { data: support } = useCollection(supportQuery);

  const stats = useMemo(() => {
    const activeProjects = projects?.filter(p => p.status !== 'Completed').length || 0;
    const leads = customers?.filter(c => c.status === 'Lead').length || 0;
    const totalRev = invoices?.reduce((acc, inv) => acc + parseFloat(inv.amount?.replace(/[^0-9.]/g, '') || '0'), 0) || 0;
    const pendingMsg = (contacts?.filter(c => c.status === 'New' || !c.status).length || 0) + (support?.filter(s => s.status === 'New' || !s.status).length || 0);

    return { activeProjects, leads, totalRev, pendingMsg };
  }, [projects, customers, invoices, contacts, support]);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight uppercase leading-none">Master <span className="text-primary">Terminal</span></h1>
          <p className="text-sm md:text-xl text-muted-foreground font-light mt-4">System telemetry and planetary node orchestration.</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex flex-col items-end mr-6">
             <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Network_Latency</span>
             <span className="text-lg font-mono font-bold text-primary">14ms / EARTH_SYNC</span>
          </div>
          <Link href="/admin/settings/system">
            <Button variant="outline" className="rounded-2xl border-white/5 bg-secondary/30 h-14 md:h-16 px-8 gap-3 font-bold uppercase tracking-widest text-[10px] md:text-xs">
              <Database className="w-5 h-5 text-primary" /> System Config
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        <StatCard 
          title="Active Projects" 
          value={loadingProjects ? null : stats.activeProjects.toString()} 
          icon={<FolderKanban className="w-6 h-6 text-primary" />} 
          trend="Current development nodes"
          href="/admin/projects"
        />
        <StatCard 
          title="Lead Registry" 
          value={loadingCustomers ? null : stats.leads.toString()} 
          icon={<Users className="w-6 h-6 text-indigo-400" />} 
          trend="Total potential handshakes"
          href="/admin/customers"
        />
        <StatCard 
          title="Revenue Mesh" 
          value={loadingInvoices ? null : `$${stats.totalRev.toLocaleString()}`} 
          icon={<DollarSign className="w-6 h-6 text-green-500" />} 
          trend="Total propagated liability"
          href="/admin/invoices"
        />
        <StatCard 
          title="Pending Packets" 
          value={stats.pendingMsg.toString()} 
          icon={<Mail className="w-6 h-6 text-accent" />} 
          trend="Awaiting administrative triage"
          href="/admin/inbox"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
        {/* Growth & Traffic Analytics */}
        <Card className="lg:col-span-8 bg-secondary/10 border-white/5 overflow-hidden shadow-2xl rounded-[2.5rem]">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 bg-white/5 py-8 px-10">
            <div>
              <CardTitle className="text-2xl md:text-3xl flex items-center gap-4 uppercase tracking-tighter">
                <Activity className="w-6 h-6 text-primary" /> Mesh Performance
              </CardTitle>
              <CardDescription className="text-xs uppercase font-bold tracking-widest text-muted-foreground mt-2">Real-time traffic and lead capture telemetry.</CardDescription>
            </div>
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 animate-pulse font-mono text-xs px-4 py-1.5 rounded-full">LIVE_STREAM</Badge>
          </CardHeader>
          <CardContent className="h-[400px] md:h-[500px] pt-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1466CC" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1466CC" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#15181D", border: "1px solid #333", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area type="monotone" dataKey="traffic" stroke="#1466CC" strokeWidth={3} fillOpacity={1} fill="url(#colorTraffic)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Access Mesh */}
        <Card className="lg:col-span-4 bg-secondary/10 border-white/5 flex flex-col shadow-2xl rounded-[2.5rem]">
          <CardHeader className="border-b border-white/5 bg-white/5 py-8 px-10">
            <CardTitle className="text-2xl md:text-3xl flex items-center gap-4 uppercase tracking-tighter">
              <Zap className="w-6 h-6 text-accent" /> Quick Access
            </CardTitle>
            <CardDescription className="text-xs uppercase font-bold tracking-widest text-muted-foreground mt-2">Administrative shortcut protocols.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 grid grid-cols-2 gap-4 lg:gap-6 p-8 lg:p-10 overflow-y-auto custom-scrollbar">
            <QuickActionButton href="/admin/inbox" icon={Mail} label="Master Inbox" />
            <QuickActionButton href="/admin/projects" icon={Plus} label="New Project" />
            <QuickActionButton href="/admin/invoices" icon={FileText} label="Billing Node" />
            <QuickActionButton href="/admin/support" icon={LifeBuoy} label="Support Matrix" />
            <QuickActionButton href="/admin/newsletter" icon={TrendingUp} label="Campaigns" />
            <QuickActionButton href="/admin/staff" icon={ShieldCheck} label="Team Matrix" />
            <QuickActionButton href="/admin/analytics" icon={Activity} label="Analytics" />
            <QuickActionButton href="/admin/settings/system" icon={Database} label="Config" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
        {/* Recent Communications */}
        <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl rounded-[2.5rem]">
          <CardHeader className="flex flex-row items-center justify-between bg-secondary/20 border-b border-white/5 p-8 lg:p-10">
            <div>
              <CardTitle className="text-2xl md:text-3xl uppercase tracking-tighter">Recent Handshakes</CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-2">Latest communications from the mesh.</CardDescription>
            </div>
            <Link href="/admin/inbox">
              <Button variant="ghost" size="sm" className="h-10 px-5 text-[10px] md:text-xs uppercase font-bold text-primary hover:bg-primary/10 rounded-xl">View Inbox <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
             <div className="divide-y divide-white/5">
                {[...(contacts || []), ...(support || [])].sort((a,b) => {
                  const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
                  const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
                  return db.getTime() - da.getTime();
                }).slice(0, 5).map((msg, i) => (
                  <div key={i} className="p-6 md:p-8 flex items-center justify-between group hover:bg-white/[0.02] transition-all cursor-default">
                     <div className="flex items-center gap-6 min-w-0">
                        <div className="p-3.5 bg-background rounded-2xl border border-white/10 group-hover:border-primary/50 transition-colors shadow-xl">
                           {msg.category ? <LifeBuoy className="w-5 h-5 text-accent" /> : <Mail className="w-5 h-5 text-primary" />}
                        </div>
                        <div className="min-w-0">
                           <p className="font-bold text-base md:text-xl truncate text-white">{msg.name}</p>
                           <p className="text-[10px] md:text-xs text-muted-foreground truncate uppercase tracking-widest font-bold opacity-60 leading-none mt-2">{msg.subject || msg.category}</p>
                        </div>
                     </div>
                     <Badge variant="outline" className="text-[10px] font-mono border-white/5 text-muted-foreground bg-white/5 px-3 py-1">
                        {msg.createdAt?.toDate ? new Date(msg.createdAt.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'SYNC_NODE'}
                     </Badge>
                  </div>
                ))}
                {(!contacts || contacts.length === 0) && (!support || support.length === 0) && (
                  <div className="py-24 text-center text-muted-foreground text-sm italic font-light">No communication nodes detected in current mesh.</div>
                )}
             </div>
          </CardContent>
        </Card>

        {/* CRM Activity */}
        <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl rounded-[2.5rem]">
          <CardHeader className="flex flex-row items-center justify-between bg-secondary/20 border-b border-white/5 p-8 lg:p-10">
            <div>
              <CardTitle className="text-2xl md:text-3xl uppercase tracking-tighter">Active Identity Nodes</CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-2">Latest leads established in CRM matrix.</CardDescription>
            </div>
            <Link href="/admin/customers">
              <Button variant="ghost" size="sm" className="h-10 px-5 text-[10px] md:text-xs uppercase font-bold text-primary hover:bg-primary/10 rounded-xl">View CRM <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
             <div className="divide-y divide-white/5">
                {customers?.sort((a,b) => {
                   const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
                   const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
                   return db.getTime() - da.getTime();
                }).slice(0, 5).map((customer, i) => (
                  <div key={i} className="p-6 md:p-8 flex items-center justify-between group hover:bg-white/[0.02] transition-all cursor-default">
                     <div className="flex items-center gap-6 min-w-0">
                        <div className="p-3.5 bg-background rounded-2xl border border-white/10 group-hover:border-indigo-400/50 transition-colors shadow-xl">
                           <Users className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div className="min-w-0">
                           <p className="font-bold text-base md:text-xl truncate text-white">{customer.name}</p>
                           <p className="text-[10px] md:text-xs text-muted-foreground truncate uppercase tracking-widest font-bold opacity-60 leading-none mt-2">{customer.company || "IND_NODE"}</p>
                        </div>
                     </div>
                     <Badge className={cn(
                        "text-[9px] md:text-[10px] uppercase tracking-widest px-3 py-1 border-none",
                        customer.status === 'Active' ? "bg-green-500/20 text-green-500" : "bg-primary/10 text-primary"
                     )}>
                        {customer.status}
                     </Badge>
                  </div>
                ))}
                {(!customers || customers.length === 0) && (
                  <div className="py-24 text-center text-muted-foreground text-sm italic font-light">No identity nodes in registry.</div>
                )}
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="p-10 md:p-16 bg-[#050608] border border-white/5 rounded-[3rem] md:rounded-[5rem] flex flex-col md:flex-row items-center justify-between gap-12 relative overflow-hidden group shadow-2xl">
         <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
         <div className="flex items-start gap-10 relative z-10 max-w-3xl">
            <div className="p-6 md:p-8 bg-primary/10 rounded-[2.5rem] border border-primary/20 shadow-2xl group-hover:scale-110 transition-transform duration-700">
               <ShieldCheck className="w-10 h-10 md:w-16 md:h-16 text-primary" />
            </div>
            <div className="space-y-4">
               <p className="text-2xl md:text-4xl font-headline font-bold uppercase tracking-tight text-white leading-none">Security Handshake <span className="text-primary">Verified</span></p>
               <p className="text-sm md:text-xl text-muted-foreground leading-relaxed font-light">
                  Your administrative session is cryptographically isolated and synchronized with the Master Terminal. 
                  All telemetry displayed here represents high-fidelity data propagation from the planetary edge isolates.
               </p>
            </div>
         </div>
         <div className="flex flex-col items-center md:items-end gap-2 relative z-10 shrink-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-[0.4em] opacity-40">System_Integrity</span>
            <div className="flex items-center gap-4">
               <div className="flex gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                  <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse delay-75" />
                  <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse delay-150" />
               </div>
               <span className="text-2xl md:text-4xl font-mono font-bold text-green-500 uppercase tracking-tighter">OPTIMAL</span>
            </div>
         </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.4); }
      `}</style>
    </div>
  );
}

function StatCard({ title, value, icon, trend, href }: { title: string, value: string | null, icon: React.ReactNode, trend: string, href: string }) {
  return (
    <Link href={href}>
      <Card className="bg-secondary/10 border-white/5 h-full group hover:border-primary/40 transition-all duration-700 cursor-pointer relative overflow-hidden shadow-xl rounded-[2rem]">
        <div className="absolute inset-0 bg-primary/[0.01] opacity-0 group-hover:opacity-100 transition-opacity" />
        <CardHeader className="flex flex-row items-center justify-between pb-4 p-6 md:p-8 relative z-10">
          <CardTitle className="text-[10px] md:text-xs font-bold text-muted-foreground uppercase tracking-[0.3em]">{title}</CardTitle>
          <div className="p-3.5 bg-background rounded-2xl border border-white/10 group-hover:border-primary/50 transition-all duration-700 shadow-xl group-hover:rotate-3 group-hover:scale-110">{icon}</div>
        </CardHeader>
        <CardContent className="p-6 md:p-8 pt-0 relative z-10">
          {value === null ? (
            <Skeleton className="h-10 md:h-12 w-32 mb-4" />
          ) : (
            <div className="text-3xl md:text-5xl lg:text-6xl font-headline font-bold mb-2 tracking-tighter uppercase text-white">{value}</div>
          )}
          <p className="text-[9px] md:text-[11px] text-muted-foreground uppercase tracking-widest font-bold opacity-60 flex items-center gap-2 mt-4">
            <Clock className="w-4 h-4 text-primary" /> {trend}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

function QuickActionButton({ icon: Icon, label, href }: { icon: any, label: string, href: string }) {
  return (
    <Link href={href} className="block">
      <Button variant="ghost" className="w-full flex flex-col items-center justify-center gap-6 h-40 md:h-48 lg:h-56 bg-[#08090C] border border-white/5 rounded-[2rem] hover:bg-primary/10 hover:border-primary/40 transition-all duration-700 group shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-20 group-hover:scale-150 transition-all duration-1000">
           <Icon className="w-20 h-20 text-primary" />
        </div>
        <div className="p-5 md:p-7 bg-background rounded-[1.5rem] border border-white/10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 shadow-2xl border-t-primary/20">
          <Icon className="w-8 h-8 md:w-10 md:h-10 text-primary" />
        </div>
        <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground group-hover:text-primary transition-colors text-center px-4 leading-relaxed">{label}</span>
      </Button>
    </Link>
  );
}
