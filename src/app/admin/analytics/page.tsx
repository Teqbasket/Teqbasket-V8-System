'use client';

import { useFirestore, useCollection } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from "recharts";
import { 
  Users, ShoppingBag, FolderKanban, Database, 
  Activity, BarChart3, PieChart as PieChartIcon 
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const pieData = [
  { name: 'Web Dev', value: 400 },
  { name: 'Cloud', value: 300 },
  { name: 'AI/ML', value: 300 },
  { name: 'Mobile', value: 200 },
];

const COLORS = ['#1466CC', '#0CD1F7', '#6366f1', '#f43f5e'];

const monthlyGrowth = [
  { month: 'Jan', revenue: 4500, users: 120 },
  { month: 'Feb', revenue: 5200, users: 150 },
  { month: 'Mar', revenue: 4800, users: 180 },
  { month: 'Apr', revenue: 6100, users: 210 },
  { month: 'May', revenue: 5900, users: 250 },
  { month: 'Jun', revenue: 7200, users: 310 },
];

export default function AdminAnalytics() {
  const db = useFirestore();
  
  const { data: services, loading: loadingServices } = useCollection(db ? collection(db, 'services') : null);
  const { data: projects, loading: loadingProjects } = useCollection(db ? collection(db, 'projects') : null);
  const { data: products, loading: loadingProducts } = useCollection(db ? collection(db, 'marketplace') : null);
  const { data: customers, loading: loadingCustomers } = useCollection(db ? collection(db, 'customers') : null);

  const stats = [
    { 
      label: "Total Services", 
      value: services?.length || 0, 
      loading: loadingServices, 
      icon: <Database className="w-5 h-5 text-blue-500" />,
      desc: "Active offerings"
    },
    { 
      label: "Live Projects", 
      value: projects?.length || 0, 
      loading: loadingProjects, 
      icon: <FolderKanban className="w-5 h-5 text-primary" />,
      desc: "Case studies"
    },
    { 
      label: "Marketplace Assets", 
      value: products?.length || 0, 
      loading: loadingProducts, 
      icon: <ShoppingBag className="w-5 h-5 text-accent" />,
      desc: "Digital assets"
    },
    { 
      label: "Total Customers", 
      value: customers?.length || 0, 
      loading: loadingCustomers, 
      icon: <Users className="w-5 h-5 text-indigo-500" />,
      desc: "CRM entries"
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Analytics & Reports</h1>
          <p className="text-sm md:text-base text-muted-foreground">Detailed insights into your business performance.</p>
        </div>
        <div className="p-2 bg-secondary/50 border border-border rounded-lg flex items-center gap-2 text-[10px] md:text-xs font-medium w-fit">
          <Activity className="w-4 h-4 text-green-500 animate-pulse" />
          Live Data Stream Active
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="bg-secondary/10 border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 md:p-6">
              <CardTitle className="text-[10px] md:text-sm font-medium text-muted-foreground truncate mr-2">{stat.label}</CardTitle>
              <div className="p-1.5 md:p-2 bg-background rounded-lg border border-border shrink-0">{stat.icon}</div>
            </CardHeader>
            <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
              {stat.loading ? (
                <Skeleton className="h-6 md:h-8 w-12 md:w-16" />
              ) : (
                <div className="text-lg md:text-2xl font-bold mb-1">{stat.value}</div>
              )}
              <p className="text-[9px] md:text-xs text-muted-foreground truncate">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Growth Performance</CardTitle>
            </div>
            <CardDescription className="text-xs">Monthly revenue and user trends</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] md:h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyGrowth}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1466CC" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1466CC" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="month" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#15181D", border: "1px solid #333", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#1466CC" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-accent" />
              <CardTitle className="text-lg">Service Distribution</CardTitle>
            </div>
            <CardDescription className="text-xs">Breakdown of inquiries by category</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] md:h-[350px] flex flex-col md:flex-row items-center justify-center gap-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: "#15181D", border: "1px solid #333", borderRadius: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex md:flex-col flex-wrap justify-center gap-3 shrink-0 md:pr-8">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <CardTitle className="text-lg">Marketplace Velocity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {products?.slice(0, 3).map((product, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{product.name}</p>
                    <p className="text-[9px] text-muted-foreground uppercase">{product.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-accent font-bold text-sm">{product.price}</p>
                    <p className="text-[9px] text-green-500">+{Math.floor(Math.random() * 5)} sales</p>
                  </div>
                </div>
              ))}
              {(!products || products.length === 0) && <p className="text-xs text-muted-foreground italic py-4">No recent marketplace data.</p>}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Client Acquisition Map</CardTitle>
          </CardHeader>
          <CardContent className="h-[200px] md:h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey="month" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                   contentStyle={{ backgroundColor: "#15181D", border: "1px solid #333", borderRadius: "8px" }}
                />
                <Bar dataKey="users" fill="#1466CC" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
