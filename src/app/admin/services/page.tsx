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
import { Plus, Trash2, Edit2, Database, Code, Cloud, Shield, Smartphone, Layout, Star, ArrowUpDown, Loader2, Zap, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const ICON_OPTIONS = [
  { value: 'Code', icon: Code },
  { value: 'Cloud', icon: Cloud },
  { value: 'Database', icon: Database },
  { value: 'Shield', icon: Shield },
  { value: 'Smartphone', icon: Smartphone },
  { value: 'Layout', icon: Layout },
];

const SERVICE_CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "Cloud Solutions",
  "AI & Data Science",
  "Cybersecurity",
  "UI/UX Design",
  "IT Consulting",
  "DevOps"
];

export default function AdminServices() {
  const db = useFirestore();
  const { user } = useUser();
  
  const servicesQuery = useMemoFirebase(() => (db && user) ? collection(db, 'services') : null, [db, user]);
  const { data: services, isLoading: loading } = useCollection(servicesQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    icon: 'Code',
    color: '#1466CC',
    isActive: true,
    pricing: '',
    priority: 0,
    isFeatured: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const data = { 
      ...formData, 
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingService) {
      const docRef = doc(db, 'services', editingService.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Service Updated", description: "V8 Registry synchronized." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: data
          }));
        });
    } else {
      const colRef = collection(db, 'services');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() })
        .then(() => toast({ title: "Service Published", description: "Node deployed to mesh." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: colRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        });
    }

    setIsAddOpen(false);
    setEditingService(null);
    setFormData({ 
      title: '', 
      description: '', 
      category: 'Web Development', 
      icon: 'Code', 
      color: '#1466CC', 
      isActive: true, 
      pricing: '', 
      priority: 0, 
      isFeatured: false 
    });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'services', id);
    deleteDoc(docRef)
      .then(() => toast({ title: "Service Terminated", variant: "destructive" }))
      .catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete'
        }));
      });
  };

  const openEdit = (service: any) => {
    setEditingService(service);
    setFormData({
      title: service.title,
      description: service.description,
      category: service.category || 'Web Development',
      icon: service.icon || 'Code',
      color: service.color || '#1466CC',
      isActive: service.isActive ?? true,
      pricing: service.pricing || '',
      priority: service.priority || 0,
      isFeatured: service.isFeatured || false
    });
    setIsAddOpen(true);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Services Catalog</h1>
          <p className="text-sm text-muted-foreground">Define your expert offerings and specialized IT solutions.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingService(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 w-full md:w-auto h-12 bg-primary font-bold">
              <Plus className="w-4 h-4" /> Add Service Node
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh] bg-background/95 backdrop-blur-xl border-white/10">
            <DialogHeader>
              <DialogTitle>{editingService ? 'Modify Service Node' : 'Initialize New Service Node'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Service Title</Label>
                  <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="e.g. Cloud Migration" className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Service Category</Label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger className="bg-secondary/20">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICE_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center justify-between p-3 border border-white/5 rounded-lg bg-secondary/10">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Active Node</Label>
                  <Switch checked={formData.isActive} onCheckedChange={(val) => setFormData({...formData, isActive: val})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Pricing Node</Label>
                  <Input value={formData.pricing} onChange={(e) => setFormData({...formData, pricing: e.target.value})} placeholder="e.g. From $99/mo" className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Mesh Priority</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} className="bg-secondary/20" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Registry Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required rows={3} className="bg-secondary/20" />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Visual Representation</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {ICON_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFormData({...formData, icon: opt.value})}
                          className={`p-3 border rounded-lg flex items-center justify-center transition-all ${formData.icon === opt.value ? 'bg-primary/20 border-primary' : 'bg-secondary/20 border-white/5 hover:bg-secondary/40'}`}
                        >
                          <opt.icon className={`w-5 h-5 ${formData.icon === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Icon Color (Hex/HSL)</Label>
                    <Input value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} placeholder="#1466CC" className="bg-secondary/20 font-mono" />
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-xl">
                    <div className="space-y-1">
                      <Label className="flex items-center gap-2 text-primary font-bold"><Star className="w-3 h-3 text-accent fill-current" /> Featured Service</Label>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Highlight on public mesh</p>
                    </div>
                    <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData({...formData, isFeatured: val})} />
                  </div>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-white/5">
                <Button type="submit" className="w-full h-12 text-lg font-bold bg-primary shadow-lg shadow-primary/20 uppercase tracking-widest">
                  {editingService ? 'Propagate Node Update' : 'Deploy Service Node'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="w-[80px] text-[10px] uppercase font-bold tracking-widest">Node</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Capability / Matrix</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Rate</TableHead>
                  <TableHead className="text-center text-[10px] uppercase font-bold tracking-widest">Priority</TableHead>
                  <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-24"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                ) : services?.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-24 text-muted-foreground italic">No service nodes detected in the mesh.</TableCell></TableRow>
                ) : [...(services || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((service) => (
                  <TableRow key={service.id} className={service.isFeatured ? "bg-primary/5 border-white/5" : "border-white/5 hover:bg-white/5 transition-colors group"}>
                    <TableCell>
                      <div className={`p-3 bg-background rounded-xl border border-white/10 w-fit`} style={{ color: service.color || '#1466CC' }}>
                        {service.icon === 'Code' && <Code className="w-5 h-5" />}
                        {service.icon === 'Cloud' && <Cloud className="w-5 h-5" />}
                        {service.icon === 'Database' && <Database className="w-5 h-5" />}
                        {service.icon === 'Shield' && <Shield className="w-5 h-5" />}
                        {service.icon === 'Smartphone' && <Smartphone className="w-5 h-5" />}
                        {service.icon === 'Layout' && <Layout className="w-5 h-5" />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm md:text-base">{service.title}</span>
                          {service.isFeatured && <Star className="w-3 h-3 text-accent fill-current" />}
                        </div>
                        <Badge variant="secondary" className="w-fit text-[9px] uppercase font-bold tracking-wider px-2 py-0 border-white/5">
                          {service.category || 'Standard'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                       {service.isActive ? <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active Node</Badge> : <Badge variant="outline" className="opacity-50">Dormant</Badge>}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono font-bold text-accent whitespace-nowrap">{service.pricing || 'Inquiry'}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="font-mono text-[10px] bg-background/50">{service.priority || 0}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 md:gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(service)} className="h-9 w-9 hover:bg-white/10">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)} className="h-9 w-9 text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 p-6 bg-secondary/5 border border-white/5 rounded-2xl flex items-start gap-4">
         <div className="p-2 bg-primary/10 rounded-lg">
            <Info className="w-5 h-5 text-primary" />
         </div>
         <div className="space-y-1">
            <p className="text-sm font-bold uppercase tracking-tight">Static Generation Note</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-light">
              This platform uses an elite V8 Static Export architecture. Newly initialized services or capability nodes will not be accessible via their unique ID URLs until a system build and mesh propagation (deployment) has been completed.
            </p>
         </div>
      </div>
    </div>
  );
}
