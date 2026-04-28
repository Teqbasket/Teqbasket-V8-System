'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Users, ShoppingBag, FolderKanban, TrendingUp, ArrowUpRight, DollarSign, Database } from "lucide-react";

const data = [
  { name: "Jan", sales: 4000, projects: 24 },
  { name: "Feb", sales: 3000, projects: 13 },
  { name: "Mar", sales: 2000, projects: 98 },
  { name: "Apr", sales: 2780, projects: 39 },
  { name: "May", sales: 1890, projects: 48 },
  { name: "Jun", sales: 2390, projects: 38 },
];

export default function AdminDashboard() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Overview</h1>
          <p className="text-muted-foreground">Welcome back, Administrator.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-lg text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Status: Online
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Revenue" value="$54,230" icon={<DollarSign className="w-5 h-5 text-green-500" />} trend="+12.5%" />
        <StatCard title="Active Projects" value="28" icon={<FolderKanban className="w-5 h-5 text-primary" />} trend="+3 new" />
        <StatCard title="Marketplace Sales" value="142" icon={<ShoppingBag className="w-5 h-5 text-accent" />} trend="+18% month" />
        <StatCard title="New Leads" value="64" icon={<Users className="w-5 h-5 text-indigo-500" />} trend="+24% month" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <CardTitle>Revenue Analytics</CardTitle>
            <CardDescription>Monthly growth performance overview</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1466CC" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1466CC" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="name" stroke="#666" fontSize={12} />
                <YAxis stroke="#666" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#15181D", border: "1px solid #333" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area type="monotone" dataKey="sales" stroke="#1466CC" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system and team updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <ActivityItem 
                title="New Marketplace Purchase" 
                desc="SaaS Starter Kit bought by client-482" 
                time="2 mins ago" 
                icon={<ShoppingBag className="w-4 h-4 text-accent" />} 
              />
              <ActivityItem 
                title="Project milestone reached" 
                desc="Global Commerce Hub: Beta phase completed" 
                time="1 hour ago" 
                icon={<FolderKanban className="w-4 h-4 text-primary" />} 
              />
              <ActivityItem 
                title="System Update" 
                desc="Backup successful for CRM Database" 
                time="3 hours ago" 
                icon={<Database className="w-4 h-4 text-muted-foreground" />} 
              />
              <ActivityItem 
                title="New Support Ticket" 
                desc="Integration issue reported by user-91" 
                time="5 hours ago" 
                icon={<Users className="w-4 h-4 text-yellow-500" />} 
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="bg-secondary/10 border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-background rounded-lg border border-border">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-1">{value}</div>
        <p className="text-xs text-green-500 flex items-center gap-1">
          {trend} <TrendingUp className="w-3 h-3" />
        </p>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ title, desc, time, icon }: { title: string, desc: string, time: string, icon: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 p-2 bg-background border border-border rounded-lg">{icon}</div>
      <div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
        <p className="text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-wider">{time}</p>
      </div>
    </div>
  );
}