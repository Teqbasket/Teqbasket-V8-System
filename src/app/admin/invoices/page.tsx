'use client';

import { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  FileText, 
  DollarSign, 
  Calendar, 
  User, 
  Loader2, 
  Search, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Clock,
  ArrowRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminInvoices() {
  const db = useFirestore();
  const { data: invoices, loading: loadingInvoices } = useCollection(db ? collection(db, 'invoices') : null);
  const { data: customers } = useCollection(db ? collection(db, 'customers') : null);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    status: 'Pending',
    issuedDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`
  });

  const filteredInvoices = invoices?.filter(inv => 
    inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const selectedCustomer = customers?.find(c => c.id === formData.customerId);
    const data = {
      ...formData,
      customerName: selectedCustomer?.name || 'Unknown',
      customerEmail: selectedCustomer?.email || '',
      updatedAt: serverTimestamp()
    };

    if (editingInvoice) {
      const docRef = doc(db, 'invoices', editingInvoice.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Invoice Propagated", description: "V8 financial mesh updated." });
    } else {
      const colRef = collection(db, 'invoices');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Invoice Initialized", description: "Billing node deployed." });
    }

    setIsAddOpen(false);
    setEditingInvoice(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Verified Paid</Badge>;
      case 'Overdue': return <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20">Overdue Node</Badge>;
      case 'Pending': return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Awaiting Sync</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial Matrix</h1>
          <p className="text-muted-foreground text-sm">Manage enterprise billing cycles and financial propagation.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingInvoice(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5" /> Initialize Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10">
            <DialogHeader>
              <DialogTitle>Deploy Billing Node</DialogTitle>
              <DialogDescription>Link financial liability to a specific customer node.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Customer Node</Label>
                <Select value={formData.customerId} onValueChange={(val) => setFormData({...formData, customerId: val})}>
                  <SelectTrigger className="bg-secondary/20"><SelectValue placeholder="Select Customer" /></SelectTrigger>
                  <SelectContent>
                    {customers?.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.company || 'Ind'})</SelectItem>)}
                  </SelectContent>
                </RoundedSelect>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Liability Amount</Label>
                  <Input value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="$1,500.00" required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Issued Date</Label>
                  <Input type="date" value={formData.issuedDate} onChange={(e) => setFormData({...formData, issuedDate: e.target.value})} className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} className="bg-secondary/20" />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" className="w-full h-12 font-bold">{editingInvoice ? 'Propagate Update' : 'Deploy Invoice'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard label="Total Billables" value={`$${filteredInvoices.reduce((acc, inv) => acc + (parseFloat(inv.amount?.replace(/[^0-9.]/g, '')) || 0), 0).toLocaleString()}`} icon={<DollarSign className="text-primary" />} />
        <StatCard label="Overdue Mesh" value={filteredInvoices.filter(i => i.status === 'Overdue').length.toString()} icon={<AlertCircle className="text-red-500" />} />
        <StatCard label="Verified Paid" value={filteredInvoices.filter(i => i.status === 'Paid').length.toString()} icon={<CheckCircle2 className="text-green-500" />} />
        <StatCard label="Sync Pending" value={filteredInvoices.filter(i => i.status === 'Pending').length.toString()} icon={<Clock className="text-yellow-500" />} />
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-xl">Invoicing Registry</CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search registry..." 
                className="pl-10 h-10 bg-background/50 border-white/5" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">ID / Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Financial Load</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Sync Status</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Deadline</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingInvoices ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredInvoices.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No financial records detected.</TableCell></TableRow>
              ) : filteredInvoices.map((inv) => (
                <TableRow key={inv.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{inv.invoiceNumber}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{inv.customerName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono font-bold text-primary">{inv.amount}</TableCell>
                  <TableCell>{getStatusBadge(inv.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" /> {inv.dueDate}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/20"><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/20" onClick={() => {
                        if (db) deleteDoc(doc(db, 'invoices', inv.id));
                      }}><Trash2 className="w-4 h-4" /></Button>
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

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-background rounded-lg border border-white/5">{icon}</div>
        </div>
        <div className="text-2xl font-bold mb-1 tracking-tight">{value}</div>
        <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{label}</p>
      </CardContent>
    </Card>
  );
}
