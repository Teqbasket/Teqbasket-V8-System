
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
import { Plus, Trash2, Edit2, Database, Code, Cloud, Shield, Smartphone, Layout, Star, ArrowUpDown, Loader2 } from "lucide-react";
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
  
  // Explicitly gate queries by user authentication state to prevent permission errors on initial hydration
  const servicesQuery = useMemoFirebase(() => (db && user) ? collection(db, 'services') : null, [db, user]);
  const { data: services, loading } = useCollection(servicesQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    icon: 'Code',
    color: 'text-blue-500',
    status: 'Active',
    pricing: '',
    priority: 0,
    isFeatured: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const servicesRef = collection(db, 'services');
    const data = { 
      ...formData, 
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingService) {
      const docRef = doc(db, 'services', editingService.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Service Updated" });
    } else {
      addDoc(servicesRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: servicesRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Service Added" });
    }

    setIsAddOpen(false);
    setEditingService(null);
    setFormData({ 
      title: '', 
      description: '', 
      category: 'Web Development', 
      icon: 'Code', 
      color: 'text-blue-500', 
      status: 'Active', 
      pricing: '', 
      priority: 0, 
      isFeatured: false 
    });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'services', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Service Deleted", variant: "destructive" });
  };

  const openEdit = (service: any) => {
    setEditingService(service);
    setFormData({
      title: service.title,
      description: service.description,
      category: service.category || 'Web Development',
      icon: service.icon || 'Code',
      color: service.color || 'text-blue-500',
      status: service.status || 'Active',
      pricing: service.pricing || '',
      priority: service.priority || 0,
      isFeatured: service.isFeatured || false
    });
    setIsAddOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active</Badge>;
      case 'Draft': return <Badge variant="outline" className="text-muted-foreground">Draft</Badge>;
      case 'Archived': return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">Archived</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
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
            <Button className="gap-2 w-full md:w-auto">
              <Plus className="w-4 h-4" /> Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingService ? 'Edit Service Offering' : 'Add New Service Offering'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Service Title</Label>
                  <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required placeholder="e.g. Cloud Migration" />
                </div>
                <div className="space-y-2">
                  <Label>Service Category</Label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger>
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
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Pricing Info</Label>
                  <Input value={formData.pricing} onChange={(e) => setFormData({...formData, pricing: e.target.value})} placeholder="e.g. From $99/mo" />
                </div>
                <div className="space-y-2">
                  <Label>Display Priority</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required rows={3} />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Visual Representation</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {ICON_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setFormData({...formData, icon: opt.value})}
                          className={`p-3 border rounded-lg flex items-center justify-center transition-all ${formData.icon === opt.value ? 'bg-primary/20 border-primary' : 'bg-background hover:bg-secondary'}`}
                        >
                          <opt.icon className={`w-5 h-5 ${formData.icon === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Tailwind Color Class</Label>
                    <Input value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} placeholder="text-blue-500" />
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between p-4 bg-secondary/20 border border-border rounded-xl">
                    <div className="space-y-1">
                      <Label className="flex items-center gap-2"><Star className="w-3 h-3 text-accent" /> Featured Service</Label>
                      <p className="text-[10px] text-muted-foreground uppercase">Highlight on homepage</p>
                    </div>
                    <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData({...formData, isFeatured: val})} />
                  </div>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" className="w-full h-12 text-lg font-bold bg-primary shadow-lg shadow-primary/20">
                  {editingService ? 'Save Service Updates' : 'Publish New Service'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-border overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[80px]">Icon</TableHead>
                  <TableHead>Service / Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pricing</TableHead>
                  <TableHead className="text-center">Priority</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12">Loading services...</TableCell></TableRow>
                ) : services?.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No service records found.</TableCell></TableRow>
                ) : [...(services || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((service) => (
                  <TableRow key={service.id} className={service.isFeatured ? "bg-accent/5" : ""}>
                    <TableCell>
                      <div className={`p-3 bg-background rounded-xl border border-border w-fit ${service.color || 'text-primary'}`}>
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
                        <Badge variant="secondary" className="w-fit text-[9px] uppercase font-bold tracking-wider px-2 py-0">
                          {service.category || 'Uncategorized'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(service.status)}</TableCell>
                    <TableCell>
                      <span className="text-xs font-medium text-accent whitespace-nowrap">{service.pricing || 'Inquiry'}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="font-mono text-[10px]">{service.priority || 0}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 md:gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(service)} className="h-8 w-8 hover:bg-primary/10 hover:text-primary">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)} className="h-8 w-8 text-destructive hover:bg-destructive/10">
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
    </div>
  );
}
