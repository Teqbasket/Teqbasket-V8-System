'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  ShieldCheck, 
  Mail, 
  Phone, 
  Loader2, 
  UserCircle, 
  Terminal,
  Search,
  BadgeCheck
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const ROLES = ["Founding Admin", "Project Manager", "Lead Architect", "V8 Engineer", "Security Analyst", "CRM Specialist"];

export default function StaffManagement() {
  const db = useFirestore();
  const { user } = useUser();
  
  const staffQuery = useMemoFirebase(() => (db && user) ? collection(db, 'staff_members') : null, [db, user]);
  const { data: staff, isLoading: loading } = useCollection(staffQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: 'V8 Engineer',
    isActive: true,
    profileImageUrl: ''
  });

  const filteredStaff = staff?.filter(s => 
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const data = { ...formData, updatedAt: serverTimestamp() };

    if (editingStaff) {
      const docRef = doc(db, 'staff_members', editingStaff.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Profile Propagated", description: "Node data synchronized." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setIsAddOpen(false);
          setEditingStaff(null);
        });
    } else {
      const colRef = collection(db, 'staff_members');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() })
        .then(() => toast({ title: "Node Initialized", description: "Identity registered in registry." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: colRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setIsAddOpen(false);
          setFormData({ firstName: '', lastName: '', email: '', phoneNumber: '', role: 'V8 Engineer', isActive: true, profileImageUrl: '' });
        });
    }
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'staff_members', id))
      .then(() => toast({ title: "Node Terminated", variant: "destructive" }))
      .catch(() => toast({ title: "Termination Failed", variant: "destructive" }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff Registry</h1>
          <p className="text-muted-foreground text-sm">Manage internal engineering clusters and administrative authority nodes.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingStaff(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 bg-primary font-bold">
              <Plus className="w-5 h-5" /> Initialize Identity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10">
            <DialogHeader>
              <DialogTitle>{editingStaff ? 'Modify Identity Node' : 'Register New Identity'}</DialogTitle>
              <DialogDescription>Assign technical roles and authority levels.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">First Name</Label>
                  <Input value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Last Name</Label>
                  <Input value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required className="bg-secondary/20" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Neural Inbox (Email)</Label>
                <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required className="bg-secondary/20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Authority Role</Label>
                  <Select value={formData.role} onValueChange={(val) => setFormData({...formData, role: val})}>
                    <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ROLES.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Status</Label>
                  <Select value={formData.isActive ? "Active" : "Inactive"} onValueChange={(val) => setFormData({...formData, isActive: val === "Active"})}>
                    <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active Node</SelectItem>
                      <SelectItem value="Inactive">Dormant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full h-12 font-bold uppercase tracking-widest">
                  {editingStaff ? 'Update Identity' : 'Propagate Identity'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-xl">Engineering Mesh</CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search identities..." className="pl-10 h-10 bg-background/50 border-white/5" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Identity</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Authority Role</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredStaff.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24 text-muted-foreground italic">No identities found in this mesh layer.</TableCell></TableRow>
              ) : filteredStaff.map((member) => (
                <TableRow key={member.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-white/5">
                        <AvatarImage src={member.profileImageUrl} />
                        <AvatarFallback>{member.firstName[0]}{member.lastName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{member.firstName} {member.lastName}</span>
                        <span className="text-[10px] text-muted-foreground lowercase">{member.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <BadgeCheck className="w-3.5 h-3.5 text-primary" />
                       <span className="text-xs font-medium">{member.role}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={member.isActive ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}>
                      {member.isActive ? "ACTIVE" : "DORMANT"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingStaff(member); setFormData(member); setIsAddOpen(true); }}><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(member.id)}><Trash2 className="w-4 h-4" /></Button>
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