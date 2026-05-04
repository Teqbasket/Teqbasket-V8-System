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
import { Plus, Trash2, Edit2, Globe, Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const ICON_MAP: Record<string, any> = {
  Activity, DollarSign, Truck, ShoppingBag, GraduationCap, Zap, Factory, Building, Bed, Play, Scale, Car, Sprout, Shield, Radio, Plane, Umbrella, Gamepad2, Users, Landmark
};

const ICON_OPTIONS = Object.keys(ICON_MAP);

export default function AdminIndustries() {
  const db = useFirestore();
  const { user } = useUser();
  
  const industriesQuery = useMemoFirebase(() => (db && user) ? collection(db, 'industries') : null, [db, user]);
  const { data: industries, isLoading: loading } = useCollection(industriesQuery);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingIndustry, setEditingIndustry] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    challenge: '',
    icon: 'Globe',
    priority: 0,
    status: 'Active'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const industriesRef = collection(db, 'industries');
    const data = { 
      ...formData, 
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingIndustry) {
      const docRef = doc(db, 'industries', editingIndustry.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Industry Kernel Updated" });
    } else {
      addDoc(industriesRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: industriesRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Industry Kernel Initialized" });
    }

    setIsAddOpen(false);
    setEditingIndustry(null);
    setFormData({ name: '', challenge: '', icon: 'Globe', priority: 0, status: 'Active' });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'industries', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Industry Node Terminated", variant: "destructive" });
  };

  const openEdit = (industry: any) => {
    setEditingIndustry(industry);
    setFormData({
      name: industry.name,
      challenge: industry.challenge,
      icon: industry.icon || 'Globe',
      priority: industry.priority || 0,
      status: industry.status || 'Active'
    });
    setIsAddOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Industry Mesh Manager</h1>
          <p className="text-muted-foreground">Manage specialized technical kernels for global industry verticals.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingIndustry(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Industry Kernel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingIndustry ? 'Modify Industry Node' : 'Initialize New Industry Node'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Industry Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Fintech" />
                </div>
                <div className="space-y-2">
                  <Label>Priority (Lower first)</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Kernel Logic Challenge</Label>
                <Input value={formData.challenge} onChange={(e) => setFormData({...formData, challenge: e.target.value})} required placeholder="e.g. High-frequency transaction nodes" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Technical Icon</Label>
                  <Select value={formData.icon} onValueChange={(val) => setFormData({...formData, icon: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {ICON_OPTIONS.map(icon => (
                        <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Registry Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" className="w-full h-12 text-lg font-bold">
                  {editingIndustry ? 'Propagate Updates' : 'Deploy Industry Node'}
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
                <TableHead className="w-16">Icon</TableHead>
                <TableHead>Industry / Kernel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12">Synchronizing with registry...</TableCell></TableRow>
              ) : industries?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">No industry nodes detected.</TableCell></TableRow>
              ) : [...(industries || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((ind) => {
                const Icon = ICON_MAP[ind.icon] || Globe;
                return (
                  <TableRow key={ind.id}>
                    <TableCell>
                      <div className="p-2 bg-background rounded-lg border border-border">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold">{ind.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{ind.challenge}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ind.status === 'Active' ? 'default' : 'secondary'} className={ind.status === 'Active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : ''}>
                        {ind.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs">{ind.priority}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(ind)}><Edit2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(ind.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
