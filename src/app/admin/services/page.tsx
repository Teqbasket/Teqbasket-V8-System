
'use client';

import { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Edit2, Database, Code, Cloud, Shield, Smartphone, Layout } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminServices() {
  const db = useFirestore();
  const { data: services, loading } = useCollection(db ? collection(db, 'services') : null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    icon: 'Code',
    color: 'text-blue-500'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const servicesRef = collection(db, 'services');
    const data = { ...formData, updatedAt: serverTimestamp() };

    if (editingService) {
      const docRef = doc(db, 'services', editingService.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Service Updated", description: "The service has been updated successfully." });
    } else {
      addDoc(servicesRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: servicesRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Service Added", description: "New service has been created." });
    }

    setIsAddOpen(false);
    setEditingService(null);
    setFormData({ title: '', description: '', category: '', icon: 'Code', color: 'text-blue-500' });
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
      category: service.category || '',
      icon: service.icon || 'Code',
      color: service.color || 'text-blue-500'
    });
    setIsAddOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Services Management</h1>
          <p className="text-muted-foreground">Define and organize Teqbasket's service offerings.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingService(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={formData.title} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input 
                  value={formData.category} 
                  onChange={(e) => setFormData({...formData, category: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <select 
                    className="w-full h-10 px-3 bg-background border border-input rounded-md"
                    value={formData.icon}
                    onChange={(e) => setFormData({...formData, icon: e.target.value})}
                  >
                    <option value="Code">Code</option>
                    <option value="Cloud">Cloud</option>
                    <option value="Database">Database</option>
                    <option value="Shield">Shield</option>
                    <option value="Smartphone">Smartphone</option>
                    <option value="Layout">Layout</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Color Class</Label>
                  <Input 
                    value={formData.color} 
                    onChange={(e) => setFormData({...formData, color: e.target.value})} 
                    placeholder="text-blue-500"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{editingService ? 'Save Changes' : 'Create Service'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Icon</TableHead>
                <TableHead>Service Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="max-w-xs">Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading services...</TableCell></TableRow>
              ) : services?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">No services found. Add your first service.</TableCell></TableRow>
              ) : services?.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className={`p-2 bg-background rounded-md w-fit ${service.color}`}>
                      {service.icon === 'Code' && <Code className="w-4 h-4" />}
                      {service.icon === 'Cloud' && <Cloud className="w-4 h-4" />}
                      {service.icon === 'Database' && <Database className="w-4 h-4" />}
                      {service.icon === 'Shield' && <Shield className="w-4 h-4" />}
                      {service.icon === 'Smartphone' && <Smartphone className="w-4 h-4" />}
                      {service.icon === 'Layout' && <Layout className="w-4 h-4" />}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{service.title}</TableCell>
                  <TableCell>{service.category}</TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{service.description}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(service)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)} className="text-destructive">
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
    </div>
  );
}
