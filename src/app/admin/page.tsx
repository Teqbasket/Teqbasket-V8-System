'use client';

import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, ShoppingBag, FolderKanban, TrendingUp, DollarSign, Database, Loader2, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

const chartData = [
  { name: "Jan", sales: 4000 },
  { name: "Feb", sales: 3000 },
  { name: "Mar", sales: 2000 },
  { name: "Apr", sales: 2780 },
  { name: "May", sales: 1890 },
  { name: "Jun", sales: 2390 },
];

export default function AdminDashboard() {
  const db = useFirestore();
  const { user } = useUser();
  
  // Gate queries by user authentication to prevent permission errors on initial hydration
  const projectsQuery = useMemoFirebase(() => (db && user) ? collection(db, 'projects') : null, [db, user]);
  const marketplaceQuery = useMemoFirebase(() => (db && user) ? collection(db, 'marketplace') : null, [db, user]);
  const customersQuery = useMemoFirebase(() => (db && user) ? collection(db, 'customers') : null, [db, user]);

  const { data: projects, loading: loadingProjects } = useCollection(projectsQuery);
  const { data: products, loading: loadingProducts } = useCollection(marketplaceQuery);
  const { data: customers, loading: loadingCustomers } = useCollection(customersQuery);

  const totalSalesCount = products?.reduce((acc, curr) => acc + (Number(curr.sales) || 0), 0) || 0;
  const leadCount = customers?.filter(c => c.status === 'Lead').length || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-sm md:text-base text-muted-foreground">Welcome back, Administrator.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-secondary/50 border border-border rounded-lg text-xs md:text-sm w-fit">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Live Sync: Active
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Link href="/admin/marketplace" className="block transition-transform hover:-translate-y-1">
          <StatCard 
            title="Marketplace Sales" 
            value={loadingProducts ? null : totalSalesCount.toString()} 
            icon={<ShoppingBag className="w-5 h-5 text-accent" />} 
            trend="+12% vs last month" 
          />
        </Link>
        <Link href="/admin/projects" className="block transition-transform hover:-translate-y-1">
          <StatCard 
            title="Active Projects" 
            value={loadingProjects ? null : projects?.length.toString()} 
            icon={<FolderKanban className="w-5 h-5 text-primary" />} 
            trend={`${projects?.length || 0} total entries`} 
          />
        </Link>
        <Link href="/admin/customers" className="block transition-transform hover:-translate-y-1">
          <StatCard 
            title="CRM & Leads" 
            value={loadingCustomers ? null : customers?.length.toString()} 
            icon={<Users className="w-5 h-5 text-indigo-500" />} 
            trend={`${leadCount} potential leads`} 
          />
        </Link>
        <StatCard 
          title="Platform Revenue" 
          value={loadingProducts ? null : `$${(totalSalesCount * 45).toLocaleString()}`} 
          icon={<DollarSign className="w-5 h-5 text-green-500" />} 
          trend="Estimated gross" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Revenue Analytics</CardTitle>
            <CardDescription className="text-xs md:text-sm">Monthly growth performance overview</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] md:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="sales" stroke="#1466CC" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl">Recent CRM Activity</CardTitle>
              <CardDescription className="text-xs md:text-sm">Latest leads from your database</CardDescription>
            </div>
            <Link href="/admin/customers">
              <button className="text-[10px] uppercase font-bold text-primary hover:text-accent flex items-center gap-1 transition-colors">
                View CRM <ArrowRight className="w-3 h-3" />
              </button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-5 md:space-y-6">
              {loadingProjects && loadingProducts && loadingCustomers ? (
                <div className="flex items-center justify-center py-12">
                   <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {customers?.[0] && (
                    <ActivityItem 
                      title="New Lead Captured" 
                      desc={`Client ${customers[0].name} registered from ${customers[0].source || 'Website'}`} 
                      time="Recently" 
                      icon={<Users className="w-4 h-4 text-indigo-500" />} 
                    />
                  )}
                  {products?.[0] && (
                    <ActivityItem 
                      title="Asset Catalog Update" 
                      desc={`New asset listed: ${products[0].name}`} 
                      time="Recently" 
                      icon={<ShoppingBag className="w-4 h-4 text-accent" />} 
                    />
                  )}
                  {projects?.[0] && (
                    <ActivityItem 
                      title="Portfolio Update" 
                      desc={`Case study added: ${projects[0].title}`} 
                      time="Recently" 
                      icon={<FolderKanban className="w-4 h-4 text-primary" />} 
                    />
                  )}
                  <ActivityItem 
                    title="System Health Check" 
                    desc="All systems nominal" 
                    time="Now" 
                    icon={<Database className="w-4 h-4 text-muted-foreground" />} 
                  />
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string | null, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="bg-secondary/10 border-border h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-background rounded-lg border border-border">{icon}</div>
      </CardHeader>
      <CardContent>
        {value === null ? (
          <Skeleton className="h-8 w-20 mb-1" />
        ) : (
          <div className="text-xl md:text-2xl font-bold mb-1">{value}</div>
        )}
        <p className="text-[9px] md:text-[10px] text-muted-foreground flex items-center gap-1 uppercase tracking-wider">
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ title, desc, time, icon }: { title: string, desc: string, time: string, icon: React.ReactNode }) {
  return (
    <div className="flex gap-3 md:gap-4">
      <div className="mt-1 p-2 bg-background border border-border rounded-lg h-fit shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="font-medium text-sm truncate">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{desc}</p>
        <p className="text-[9px] md:text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-wider">{time}</p>
      </div>
    </div>
  );
}