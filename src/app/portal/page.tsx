
'use client';

import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FolderKanban, ShoppingBag, LifeBuoy, ArrowRight, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useMemo } from 'react';

export default function PortalDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const projectsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, 'projects'), where('customerId', '==', user.uid), limit(3));
  }, [db, user]);

  const ordersQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, 'orders'), where('customerId', '==', user.uid), limit(3));
  }, [db, user]);

  const { data: projects, loading: loadingProjects } = useCollection(projectsQuery);
  const { data: orders, loading: loadingOrders } = useCollection(ordersQuery);

  const activeProjects = projects?.filter(p => p.status !== 'Completed') || [];

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.displayName?.split(' ')[0]}</h1>
          <p className="text-muted-foreground text-lg">Here's a summary of your active projects and recent activity.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/portal/support">
            <Button variant="outline" className="gap-2">
              <LifeBuoy className="w-4 h-4" /> Get Help
            </Button>
          </Link>
          <Link href="/marketplace">
            <Button className="gap-2">
              <ShoppingBag className="w-4 h-4" /> Shop Marketplace
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Active Projects" 
          value={activeProjects.length.toString()} 
          icon={<FolderKanban className="w-5 h-5 text-primary" />} 
          desc="Projects currently in progress"
        />
        <StatCard 
          title="Recent Orders" 
          value={orders?.length.toString() || "0"} 
          icon={<ShoppingBag className="w-5 h-5 text-accent" />} 
          desc="Purchases from our marketplace"
        />
        <StatCard 
          title="Open Tickets" 
          value="0" 
          icon={<LifeBuoy className="w-5 h-5 text-indigo-500" />} 
          desc="Active support requests"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="bg-secondary/10 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Project Progress</CardTitle>
              <CardDescription>Real-time status of your ongoing development</CardDescription>
            </div>
            <Link href="/portal/projects">
              <Button variant="ghost" size="sm" className="gap-1">
                View All <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-6">
            {!projects || projects.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground italic">
                No active projects found.
              </div>
            ) : projects.map((project) => (
              <div key={project.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="font-bold">{project.title}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] uppercase">{project.status}</Badge>
                </div>
                <div className="flex items-center gap-4">
                  <Progress value={project.progress} className="h-2 flex-1" />
                  <span className="text-xs font-mono font-bold">{project.progress}%</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates from Teqbasket</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
             <ActivityItem 
              icon={<CheckCircle2 className="w-4 h-4 text-green-500" />}
              title="Welcome to Teqbasket Portal"
              desc="Your account is now fully set up for project management."
              time="Recently"
             />
             <ActivityItem 
              icon={<Clock className="w-4 h-4 text-primary" />}
              title="System Maintenance Scheduled"
              desc="We'll be performing database optimization on Sunday."
              time="2 days ago"
             />
             <ActivityItem 
              icon={<AlertCircle className="w-4 h-4 text-accent" />}
              title="Explore Marketplace V2"
              desc="We've added 15+ new templates and UI kits."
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
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-background rounded-lg border border-border">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold mb-1">{value}</div>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ icon, title, desc, time }: { icon: React.ReactNode, title: string, desc: string, time: string }) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 p-2 bg-background border border-border rounded-lg h-fit">{icon}</div>
      <div>
        <p className="font-bold text-sm">{title}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
        <p className="text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-widest">{time}</p>
      </div>
    </div>
  );
}
