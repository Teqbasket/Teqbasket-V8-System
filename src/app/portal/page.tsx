'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FolderKanban, ShoppingBag, LifeBuoy, ArrowRight, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function PortalDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'projects'), where('customerId', '==', user.uid), limit(3));
  }, [db, user]);

  const ordersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'orders'), where('customerId', '==', user.uid), limit(3));
  }, [db, user]);

  const { data: projects, loading: loadingProjects } = useCollection(projectsQuery);
  const { data: orders, loading: loadingOrders } = useCollection(ordersQuery);

  const activeProjects = projects?.filter(p => p.status !== 'Completed') || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome back, {user?.displayName?.split(' ')[0]}</h1>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Here's a summary of your active projects and recent activity.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/portal/support" className="flex-1 sm:flex-none">
            <Button variant="outline" className="w-full gap-2">
              <LifeBuoy className="w-4 h-4" /> Get Help
            </Button>
          </Link>
          <Link href="/marketplace" className="flex-1 sm:flex-none">
            <Button className="w-full gap-2 bg-primary">
              <ShoppingBag className="w-4 h-4" /> Shop Marketplace
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <StatCard 
          title="Active Projects" 
          value={loadingProjects ? "..." : activeProjects.length.toString()} 
          icon={<FolderKanban className="w-5 h-5 text-primary" />} 
          desc="In development"
        />
        <StatCard 
          title="Recent Orders" 
          value={loadingOrders ? "..." : orders?.length.toString() || "0"} 
          icon={<ShoppingBag className="w-5 h-5 text-accent" />} 
          desc="Marketplace assets"
        />
        <StatCard 
          title="Open Tickets" 
          value="0" 
          icon={<LifeBuoy className="w-5 h-5 text-indigo-500" />} 
          desc="Support requests"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-6">
            <div className="min-w-0">
              <CardTitle className="text-lg md:text-xl truncate">Project Progress</CardTitle>
              <CardDescription className="text-xs">Live development status</CardDescription>
            </div>
            <Link href="/portal/projects" className="shrink-0">
              <Button variant="ghost" size="sm" className="gap-1 h-8 text-xs">
                View All <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-6">
            {loadingProjects ? (
               <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : !projects || projects.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground text-sm italic">
                No active projects found.
              </div>
            ) : projects.map((project) => (
              <div key={project.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    <span className="font-bold text-sm truncate">{project.title}</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] uppercase shrink-0 px-2 py-0 h-5 leading-none">{project.status}</Badge>
                </div>
                <div className="flex items-center gap-4">
                  <Progress value={project.progress} className="h-1.5 flex-1" />
                  <span className="text-[10px] md:text-xs font-mono font-bold shrink-0">{project.progress}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Recent Activity</CardTitle>
            <CardDescription className="text-xs">Latest updates from Teqbasket</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <ActivityItem 
              icon={<CheckCircle2 className="w-4 h-4 text-green-500" />}
              title="Portal Active"
              desc="Account set up complete."
              time="Recently"
             />
             <ActivityItem 
              icon={<Clock className="w-4 h-4 text-primary" />}
              title="Optimization Scheduled"
              desc="Mesh maintenance this Sunday."
              time="2 days ago"
             />
             <ActivityItem 
              icon={<AlertCircle className="w-4 h-4 text-accent" />}
              title="New Assets"
              desc="15+ UI kits added to marketplace."
              time="1 week ago"
             />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, desc }: { title: string, value: string, icon: React.ReactNode, desc: string }) {
  return (
    <Card className="bg-secondary/10 border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2 p-4 md:p-6">
        <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-1.5 md:p-2 bg-background rounded-lg border border-border shrink-0">{icon}</div>
      </CardHeader>
      <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
        <div className="text-xl md:text-3xl font-bold mb-1">{value}</div>
        <p className="text-[10px] md:text-xs text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ icon, title, desc, time }: { icon: React.ReactNode, title: string, desc: string, time: string }) {
  return (
    <div className="flex gap-3 md:gap-4">
      <div className="mt-1 p-2 bg-background border border-border rounded-lg h-fit shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="font-bold text-sm truncate">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed truncate">{desc}</p>
        <p className="text-[9px] md:text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-widest">{time}</p>
      </div>
    </div>
  );
}
