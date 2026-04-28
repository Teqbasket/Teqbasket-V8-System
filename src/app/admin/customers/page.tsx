'use client';

import { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Edit2, User, Mail, Building, Phone, Info, Star, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { sendWelcomeEmail } from '@/ai/flows/send-welcome-email-flow';

export default function AdminCustomers() {
  const db = useFirestore();
  const { data: customers, loading } = useCollection(db ? collection(db, 'customers') : null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'Lead',
    priority: 'Medium',
    source: 'Website',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const customersRef = collection(db, 'customers');
    const passcode = Math.random().toString(36).slice(-8).toUpperCase();
    const data = { 
      ...formData, 
      passcode,
      updatedAt: serverTimestamp() 
    };

    if (editingCustomer) {
      const docRef = doc(db, 'customers', editingCustomer.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Customer Record Updated" });
    } else {
      setSendingEmail(true);
      try {
        await addDoc(customersRef, { ...data, createdAt: serverTimestamp() });
        
        // Trigger Welcome Email Flow
        const emailResult = await sendWelcomeEmail({
          customerName: formData.name,
          customerEmail: formData.email,
          passcode: passcode
        });

        toast({ 
          title: "New Customer Registered", 
          description: `Welcome email ${emailResult.status.toLowerCase()} with passcode: ${passcode}` 
        });
      } catch (e: any) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: customersRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      } finally {
        setSendingEmail(false);
      }
    }

    setIsAddOpen(false);
    setEditingCustomer(null);
    setFormData({ name: '', email: '', phone: '', company: '', status: 'Lead', priority: 'Medium', source: 'Website', notes: '' });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'customers', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Record Removed", variant: "destructive" });
  };

  const openEdit = (customer: any) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      company: customer.company || '',
      status: customer.status || 'Lead',
      priority: customer.priority || 'Medium',
      source: customer.source || 'Website',
      notes: customer.notes || ''
    });
    setIsAddOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active Client</Badge>;
      case 'Inactive': return <Badge variant="secondary" className="opacity-50">Inactive</Badge>;
      case 'Lead': return <Badge className="bg-primary/10 text-primary border-primary/20">Potential Lead</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High': return <Badge className="bg-red-500 text-white border-none flex gap-1 items-center"><Star className="w-2.5 h-2.5 fill-current" /> High</Badge>;
      case 'Medium': return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">Medium</Badge>;
      case 'Low': return <Badge variant="outline" className="text-muted-foreground opacity-60">Low</Badge>;
      default: return <Badge variant="outline">{priority}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">CRM & Leads</h1>
          <p className="text-muted-foreground">Comprehensive relationship management for clients and inbound opportunities.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingCustomer(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg">
              <Plus className="w-4 h-4" /> Add Lead / Client
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Edit CRM Record' : 'Create Relationship Record'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Contact Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} placeholder="Acme Corp" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Email</Label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required placeholder="john@company.com" />
                </div>
                <div className="space-y-2">
                  <Label>Direct Phone</Label>
                  <Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+1 (555) 000-0000" />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Current Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Lead">Lead</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Lead Priority</Label>
                  <Select value={formData.priority} onValueChange={(val) => setFormData({...formData, priority: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High Priority</SelectItem>
                      <SelectItem value="Medium">Medium Priority</SelectItem>
                      <SelectItem value="Low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Acquisition Source</Label>
                  <Input value={formData.source} onChange={(e) => setFormData({...formData, source: e.target.value})} placeholder="e.g. LinkedIn" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Info className="w-3 h-3 text-muted-foreground" /> Internal CRM Notes</Label>
                <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Notes about budget, requirements, or last meeting..." rows={4} />
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" disabled={sendingEmail} className="w-full h-12 text-lg font-bold shadow-primary/20 shadow-md">
                  {sendingEmail ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                  {editingCustomer ? 'Update CRM Entry' : 'Create & Send Welcome Email'}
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
                <TableHead>Client / Entity</TableHead>
                <TableHead>Communication</TableHead>
                <TableHead>Status / Source</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12">Synchronizing customer data...</TableCell></TableRow>
              ) : customers?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">No relationship records found in the system.</TableCell></TableRow>
              ) : customers?.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/10">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">{customer.name}</span>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
                          <Building className="w-2.5 h-2.5" /> {customer.company || "Individual"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors cursor-default">
                        <Mail className="w-3 h-3" /> {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="w-3 h-3" /> {customer.phone}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5 items-start">
                      {getStatusBadge(customer.status)}
                      <span className="text-[9px] text-muted-foreground bg-background px-1.5 py-0.5 rounded border border-border">Source: {customer.source || "Unknown"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getPriorityBadge(customer.priority)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(customer)} className="hover:bg-primary/10 hover:text-primary">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(customer.id)} className="text-destructive hover:bg-destructive/10">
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
