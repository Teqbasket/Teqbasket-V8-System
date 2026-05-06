'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  ExternalLink, 
  Tag, 
  Briefcase, 
  Calendar, 
  Star, 
  LayoutGrid, 
  Loader2, 
  Zap,
  Info
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const PROJECT_CATEGORIES = [
  "E-commerce",
  "Fintech",
  "Healthtech",
  "Edtech",
  "SaaS",
  "Enterprise Solutions",
  "Artificial Intelligence",
  "Blockchain",
  "Social Networking",
  "Logistics"
];

export default function AdminProjects() {
  const db = useFirestore();
  const { user } = useUser();
  
  const projectsQuery = useMemoFirebase(() => (db && user) ? collection(db, 'projects') : null, [db, user]);
  const { data: projects, isLoading: loading } = useCollection(projectsQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'E-commerce',
    tags: '',
    imageUrl: '',
    externalLink: '',
    status: 'Completed',
    client: '',
    completionDate: '',
    isFeatured: false,
    isActive: true,
    priority: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    const data = { 
      ...formData, 
      tags: tagsArray,
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingProject) {
      const docRef = doc(db, 'projects', editingProject.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Project Updated" }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: data
          }));
        });
    } else {
      const colRef = collection(db, 'projects');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() })
        .then(() => toast({ title: "Project Added" }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: colRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        });
    }

    setIsAddOpen(false);
    setEditingProject(null);
    setFormData({ 
      title: '', 
      description: '', 
      category: 'E-commerce', 
      tags: '', 
      imageUrl: '', 
      externalLink: '', 
      status: 'Completed', 
      client: '', 
      completionDate: '', 
      isFeatured: false, 
      isActive: true,
      priority: 0 
    });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'projects', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Project Deleted", variant: "destructive" });
  };

  const openEdit = (project: any) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      category: project.category || 'E-commerce',
      tags: project.tags?.join(', ') || '',
      imageUrl: project.imageUrl || '',
      externalLink: project.externalLink || '',
      status: project.status || 'Completed',
      client: project.client || '',
      completionDate: project.completionDate || '',
      isFeatured: project.isFeatured || false,
      isActive: project.isActive ?? true,
      priority: project.priority || 0
    });
    setIsAddOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Completed</Badge>;
      case 'Ongoing': return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Ongoing</Badge>;
      case 'Planned': return <Badge variant="outline" className="text-muted-foreground">Planned</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Projects Portfolio</h1>
          <p className="text-muted-foreground">Manage showcase projects, case studies, and client work.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingProject(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Project
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingProject ? 'Edit Project Entry' : 'Add New Project'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Project Title</Label>
                  <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="e.g., Global E-commerce Hub" />
                </div>
                <div className="space-y-2">
                  <Label>Project Category</Label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {PROJECT_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Ongoing">Ongoing</SelectItem>
                      <SelectItem value="Planned">Planned</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Client Name</Label>
                  <Input value={formData.client} onChange={(e) => setFormData({...formData, client: e.target.value})} placeholder="e.g. Acme Corp" />
                </div>
                <div className="space-y-2">
                  <Label>Completion Date</Label>
                  <Input type="date" value={formData.completionDate} onChange={(e) => setFormData({...formData, completionDate: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Summary & Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required rows={3} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tags (comma separated)</Label>
                  <Input value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="React, Next.js, AI" />
                </div>
                <div className="space-y-2">
                  <Label>Display Priority</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Hero Image URL</Label>
                  <Input value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>Case Study / External Link</Label>
                  <Input value={formData.externalLink} onChange={(e) => setFormData({...formData, externalLink: e.target.value})} placeholder="https://..." />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 bg-secondary/20 border border-border rounded-xl">
                  <div className="space-y-1">
                    <Label className="flex items-center gap-2"><Star className="w-3 h-3 text-accent" /> Featured</Label>
                    <p className="text-[8px] text-muted-foreground uppercase">Homepage Showcase</p>
                  </div>
                  <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData({...formData, isFeatured: val})} />
                </div>
                <div className="flex items-center justify-between p-4 bg-secondary/20 border border-border rounded-xl">
                  <div className="space-y-1">
                    <Label className="flex items-center gap-2"><Zap className="w-3 h-3 text-primary" /> Active</Label>
                    <p className="text-[8px] text-muted-foreground uppercase">Visible in Mesh</p>
                  </div>
                  <Switch checked={formData.isActive} onCheckedChange={(val) => setFormData({...formData, isActive: val})} />
                </div>
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" className="w-full h-12 text-lg font-bold">
                  {editingProject ? 'Save Project Details' : 'Publish to Portfolio'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-border overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Project / Client</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registry</TableHead>
                <TableHead className="text-center">Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : !projects || projects.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-24 text-muted-foreground italic">No projects found in the registry.</TableCell></TableRow>
              ) : [...projects].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((project) => (
                <TableRow key={project.id} className={project.isFeatured ? "bg-accent/5" : ""}>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{project.title}</span>
                        {project.isFeatured && <Star className="w-3 h-3 text-accent fill-current" />}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-widest">
                        <Briefcase className="w-2 h-2" /> {project.client || "Self-Initiated"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="outline" className="w-fit text-[9px] uppercase font-bold px-2 py-0 border-primary/30 text-primary">
                        {project.category || 'Standard'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(project.status)}</TableCell>
                  <TableCell>
                    {project.isActive ? <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active_Node</Badge> : <Badge variant="outline" className="opacity-50">Dormant</Badge>}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="font-mono text-[10px]">{project.priority || 0}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(project)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(project.id)} className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="mt-8 p-6 bg-secondary/5 border border-white/5 rounded-2xl flex items-start gap-4">
         <div className="p-2 bg-primary/10 rounded-lg">
            <Info className="w-5 h-5 text-primary" />
         </div>
         <div className="space-y-1">
            <p className="text-sm font-bold uppercase tracking-tight">Static Generation Note</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-light">
              This platform uses an elite V8 Static Export architecture. Newly initialized projects or case study nodes will not be accessible via their unique ID URLs until a system build and mesh propagation (deployment) has been completed.
            </p>
         </div>
      </div>
    </div>
  );
}
