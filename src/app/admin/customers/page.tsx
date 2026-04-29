'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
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
  PieChart as PieChartIcon, 
  BarChart3, 
  TrendingUp, 
  Zap, 
  Globe,
  Search,
  Filter,
  ArrowRight
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";
import { sendWelcomeEmail } from '@/ai/flows/send-welcome-email-flow';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';

const COLORS = ['#1466CC', '#0CD1F7', '#6366f1', '#f43f5e'];

export default function CRMDashboard() {
  const db = useFirestore();
  const { data: customers, loading } = useCollection(db ? collection(db, 'customers') : null);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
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
    if (!customers) return { total: 0, active: 0, leads: 0, inactive: 0, velocity: 0 };
    return {
      total: customers.length,
      active: customers.filter(c => c.status === 'Active').length,
      leads: customers.filter(c => c.status === 'Lead').length,
      inactive: customers.filter(c => c.status === 'Inactive').length,
      velocity: Math.round((customers.filter(c => c.status === 'Active').length / (customers.length || 1)) * 100)
    };
  }, [customers]);

  const pieData = useMemo(() => {
    if (!customers) return [];
    return [
      { name: 'Active', value: stats.active },
      { name: 'Leads', value: stats.leads },
      { name: 'Inactive', value: stats.inactive },
    ].filter(d => d.value > 0);
  }, [stats]);

  const sourceData = useMemo(() => {
    if (!customers) return [];
    const counts: Record<string, number> = {};
    customers.forEach(c => {
      const src = c.source || 'Unknown';
      counts[src] = (counts[src] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [customers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const customersRef = collection(db, 'customers');
    const passcode = Math.random().toString(36).slice(-8).toUpperCase();
    const data = { 
      ...formData, 
      passcode: editingCustomer ? (editingCustomer.passcode || null) : passcode,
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
      toast({ title: "Node Updated" });
    } else {
      setSendingEmail(true);
      try {
        await addDoc(customersRef, { ...data, createdAt: serverTimestamp(), portalActivated: false });
        await sendWelcomeEmail({ customerName: formData.name, customerEmail: formData.email, passcode });
        toast({ title: "Node Deployed", description: "Welcome email synchronized." });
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

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tighter">CRM Intelligence Hub</h1>
          <p className="text-xs md:text-sm text-muted-foreground">Comprehensive relationship mesh and lead propagation analytics.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingCustomer(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-11 md:h-12 bg-primary">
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
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Contact Identity</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Enterprise</Label>
                  <Input value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} className="bg-secondary/20" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Neural Inbox</Label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Pipeline Status</Label>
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
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Strategic Notes</Label>
                <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={3} className="bg-secondary/20" />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit" disabled={sendingEmail} className="w-full h-12">
                  {sendingEmail ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                  Deploy Node
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        {[
          { label: "Total Records", value: stats.total, icon: Users, color: "text-blue-400" },
          { label: "Active Nodes", value: stats.active, icon: Globe, color: "text-green-400" },
          { label: "Potential Leads", value: stats.leads, icon: TrendingUp, color: "text-primary" },
          { label: "Mesh Velocity", value: `${stats.velocity}%`, icon: Zap, color: "text-accent" },
          { label: "Dormant", value: stats.inactive, icon: Trash2, color: "text-muted-foreground" }
        ].map((stat, i) => (
          <Card key={i} className="bg-secondary/10 border-white/5">
            <CardContent className="p-4 md:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 bg-background rounded-xl border border-white/5 ${stat.color}`}>
                  <stat.icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl md:text-3xl font-bold mb-1 tracking-tighter">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stat.value}</div>
              <p className="text-[8px] md:text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>Relationship Registry</CardTitle>
            <div className="flex gap-3">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search mesh..." className="pl-10 h-10 bg-background/50" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] h-10 bg-background/50"><SelectValue placeholder="Filter" /></SelectTrigger>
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
                  <TableCell className="text-xs text-muted-foreground"><Mail className="w-3 h-3 inline mr-2 opacity-50" /> {customer.email}</TableCell>
                  <TableCell>{getStatusBadge(customer.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => { setEditingCustomer(customer); setFormData(customer); setIsAddOpen(true); }}><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive h-9 w-9" onClick={() => handleDelete(customer.id)}><Trash2 className="w-4 h-4" /></Button>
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