'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useUser, useMemoFirebase } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  User, 
  Mail, 
  Star, 
  Loader2, 
  Users, 
  Zap, 
  Globe,
  Search,
  TrendingUp,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { sendWelcomeEmail } from '@/ai/flows/send-welcome-email-flow';

export default function CRMDashboard() {
  const db = useFirestore();
  const { user } = useUser();
  
  const customersQuery = useMemoFirebase(() => (db && user) ? collection(db, 'customers') : null, [db, user]);
  const { data: customers, isLoading: loading, error } = useCollection(customersQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const filteredCustomers = useMemo(() => {
    if (!customers) return [];
    return customers.filter(c => {
      const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           c.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [customers, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    if (!customers) return { total: 0, active: 0, leads: 0, inactive: 0 };
    return {
      total: customers.length,
      active: customers.filter(c => c.status === 'Active').length,
      leads: customers.filter(c => c.status === 'Lead').length,
      inactive: customers.filter(c => c.status === 'Inactive').length,
    };
  }, [customers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    const customersRef = collection(db, 'customers');
    const passcode = Math.random().toString(36).slice(-8).toUpperCase();
    const data = { 
      ...formData, 
      passcode: editingCustomer ? (editingCustomer.passcode || null) : passcode,
      updatedAt: serverTimestamp() 
    };

    if (editingCustomer) {
      const docRef = doc(db, 'customers', editingCustomer.id);
      updateDoc(docRef, data)
      .then(() => toast({ title: "Node Updated", description: "Registry data synchronized." }))
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
    } else {
      addDoc(customersRef, { ...data, createdAt: serverTimestamp(), portalActivated: false })
      .then(() => {
        sendWelcomeEmail({ customerName: formData.name, customerEmail: formData.email, passcode });
        toast({ title: "Node Deployed", description: "Relationship handshake initialized." });
      })
      .catch(async (e: any) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: customersRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
    }
    
    setIsAddOpen(false);
    setEditingCustomer(null);
    setFormData({ name: '', email: '', phone: '', company: '', status: 'Lead', priority: 'Medium', source: 'Website', notes: '' });
    setSubmitting(false);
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
    toast({ title: "Node Terminated", variant: "destructive" });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active Node</Badge>;
      case 'Inactive': return <Badge variant="secondary" className="opacity-50">Dormant</Badge>;
      case 'Lead': return <Badge className="bg-primary/10 text-primary border-primary/20">Unlinked Lead</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
        <div className="p-6 bg-destructive/10 rounded-full border border-destructive/20">
          <AlertCircle className="w-16 h-16 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-muted-foreground max-w-sm">
            The global mesh has rejected your request to view the relationship registry. Ensure you are signed in as an admin node.
          </p>
        </div>
        <Button onClick={() => window.location.reload()} variant="outline">Retry Handshake</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl md:text-4xl font-bold tracking-tighter uppercase">CRM Intelligence</h1>
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] uppercase">Secure_Matrix</Badge>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground">Comprehensive relationship mesh and lead propagation analytics.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingCustomer(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-11 md:h-12 bg-primary hover:bg-accent transition-all font-bold">
              <Plus className="w-5 h-5" /> Initialize Node
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Modify Relationship Node' : 'Initialize New Relationship'}</DialogTitle>
              <DialogDescription>Input unrefined contact data for mesh ingestion.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5 pt-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Contact Identity</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Enterprise</Label>
                  <Input value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} className="bg-secondary/20" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Neural Inbox</Label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Pipeline Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Lead">Lead</SelectItem>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Strategic Notes</Label>
                <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={3} className="bg-secondary/20" />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" disabled={submitting} className="w-full h-12 font-bold uppercase tracking-widest">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                  Deploy Node to Mesh
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: "Total Registry", value: stats.total, icon: Users, color: "text-blue-400" },
          { label: "Active Nodes", value: stats.active, icon: Globe, color: "text-green-400" },
          { label: "Potential Leads", value: stats.leads, icon: TrendingUp, color: "text-primary" },
          { label: "Dormant", value: stats.inactive, icon: Trash2, color: "text-muted-foreground" }
        ].map((stat, i) => (
          <Card key={i} className="bg-secondary/10 border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-10 transition-opacity" />
            <CardContent className="p-4 md:p-6 relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 bg-background rounded-xl border border-white/5 ${stat.color}`}>
                  <stat.icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl md:text-3xl font-bold mb-1 tracking-tighter">
                {loading ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : stat.value}
              </div>
              <p className="text-[8px] md:text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              Relationship Registry
            </CardTitle>
            <div className="flex gap-3">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search mesh..." className="pl-10 h-10 bg-background/50 border-white/5" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] h-10 bg-background/50 border-white/5"><SelectValue placeholder="Filter" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Nodes</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Inactive">Dormant</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Neural Identity</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Neural Inbox</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredCustomers.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic">No relationship nodes found in this mesh layer.</TableCell></TableRow>
              ) : filteredCustomers.map((customer) => (
                <TableRow key={customer.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{customer.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase truncate">{customer.company || "Individual"}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <Mail className="w-3 h-3 inline mr-2 opacity-50" /> {customer.email}
                  </TableCell>
                  <TableCell>{getStatusBadge(customer.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => { setEditingCustomer(customer); setFormData(customer); setIsAddOpen(true); }}><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive h-9 w-9 hover:bg-destructive/10" onClick={() => handleDelete(customer.id)}><Trash2 className="w-4 h-4" /></Button>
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
