'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FolderKanban, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  ChevronRight, 
  Layout, 
  ShieldCheck,
  Smartphone,
  Cloud
} from "lucide-react";

export default function PortalProjects() {
  const { user } = useUser();
  const db = useFirestore();

  const projectsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'projects'), where('customerId', '==', user.uid));
  }, [db, user]);

  const { data: projects, isLoading: loading } = useCollection(projectsQuery);

  const activeProjects = projects?.filter(p => p.status !== 'Completed') || [];
  const completedProjects = projects?.filter(p => p.status === 'Completed') || [];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Projects</h1>
        <p className="text-muted-foreground">Detailed status tracking and milestone management for your IT solutions.</p>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="active" className="gap-2">
            <Clock className="w-4 h-4" /> In Progress ({activeProjects.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            <CheckCircle2 className="w-4 h-4" /> Completed ({completedProjects.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {loading ? (
            <div className="text-center py-12">Synchronizing project data...</div>
          ) : activeProjects.length === 0 ? (
            <Card className="border-dashed py-20 bg-secondary/5">
              <CardContent className="flex flex-col items-center justify-center text-center">
                <FolderKanban className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
                <h3 className="text-xl font-bold">No projects in development</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">
                  Start a new inquiry with our AI Assistant to launch your next project.
                </p>
              </CardContent>
            </Card>
          ) : (
            activeProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          {completedProjects.length === 0 ? (
             <div className="text-center py-20 text-muted-foreground">No completed projects yet.</div>
          ) : (
            completedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProjectCard({ project }: { project: any }) {
  return (
    <Card className="bg-secondary/10 border-border overflow-hidden group hover:border-primary/50 transition-all">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-background rounded-xl border border-border">
              {project.category?.toLowerCase().includes('web') ? <Layout className="w-6 h-6 text-primary" /> :
               project.category?.toLowerCase().includes('mobile') ? <Smartphone className="w-6 h-6 text-green-500" /> :
               project.category?.toLowerCase().includes('cloud') ? <Cloud className="w-6 h-6 text-cyan-400" /> :
               <FolderKanban className="w-6 h-6 text-accent" />}
            </div>
            <div>
              <CardTitle className="text-2xl">{project.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="bg-background text-[10px] uppercase">{project.category || 'General'}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Started: {project.createdAt?.toDate ? project.createdAt.toDate().toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-2">
            <Badge className={project.status === 'Completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-primary/10 text-primary border-primary/20'}>
              {project.status}
            </Badge>
            <span className="text-xs font-mono font-bold text-muted-foreground">{project.progress}% Complete</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-8">
          <Progress value={project.progress} className="h-2" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" /> Project Milestones
            </h4>
            <div className="space-y-3">
              {(project.milestones || [
                { label: "Planning & Requirements", completed: true, date: "Completed" },
                { label: "Architecture Design", completed: project.progress > 20, date: project.progress > 20 ? "Completed" : "Next Up" },
                { label: "Core Development", completed: project.progress > 60, date: project.progress > 60 ? "Completed" : "In Progress" },
                { label: "Testing & QA", completed: project.progress > 90, date: "Upcoming" },
              ]).map((m: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className={`p-1 rounded-full ${m.completed ? 'bg-green-500/20 text-green-500' : 'bg-secondary text-muted-foreground opacity-50'}`}>
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <span className={`text-sm ${m.completed ? 'font-medium' : 'text-muted-foreground'}`}>{m.label}</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">{m.date}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Technical Assets
            </h4>
            <div className="p-4 bg-background/50 rounded-xl border border-border border-dashed flex flex-col items-center justify-center text-center gap-2 min-h-[160px]">
              <FolderKanban className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground">Assets will be available for download once testing is complete.</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}