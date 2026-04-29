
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
  Building, 
  Phone, 
  Info, 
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
      toast({ title: "Relationship Updated", description: "V8 mesh status propagated." });
    } else {
      setSendingEmail(true);
      try {
        await addDoc(customersRef, { ...data, createdAt: serverTimestamp(), portalActivated: false });
        
        await sendWelcomeEmail({
          customerName: formData.name,
          customerEmail: formData.email,
          passcode: passcode
        });

        toast({ 
          title: "Lead Captured", 
          description: `Neural handshake successful. Portal credentials dispatched.` 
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
    toast({ title: "Node Terminated", variant: "destructive" });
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
      case 'Active': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active Node</Badge>;
      case 'Inactive': return <Badge variant="secondary" className="opacity-50">Dormant</Badge>;
      case 'Lead': return <Badge className="bg-primary/10 text-primary border-primary/20">Unlinked Lead</Badge>;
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
    <div className="space-y-6 md:space-y-8">
      {/* CRM Intelligence Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tighter">CRM Intelligence Hub</h1>
          <p className="text-xs md:text-sm text-muted-foreground">Comprehensive relationship mesh and lead propagation analytics.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex p-2.5 bg-primary/10 border border-primary/20 rounded-xl items-center gap-3">
            <div className="flex -space-x-2">
              {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full bg-secondary border border-background" />)}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Mesh_Active</span>
          </div>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open);
            if (!open) setEditingCustomer(null);
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-xl shadow-primary/20 h-11 md:h-12 bg-primary hover:bg-accent transition-all px-6">
                <Plus className="w-5 h-5" /> Initialize Node
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh] bg-background/95 backdrop-blur-xl border-white/10">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight">
                  {editingCustomer ? 'Modify Relationship Node' : 'Initialize New Relationship'}
                </DialogTitle>
                <DialogDescription>Input unrefined contact data for mesh ingestion.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6 pt-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Contact Identity</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Alex Quantum" className="bg-secondary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Enterprise/Company</Label>
                    <Input value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} placeholder="Quantum Logic" className="bg-secondary/20" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Neural Inbox (Email)</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required placeholder="alex@v8isolates.tech" className="bg-secondary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Direct Protocol (Phone)</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+1 (555) 000-0000" className="bg-secondary/20" />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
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
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Priority Level</Label>
                    <Select value={formData.priority} onValueChange={(val) => setFormData({...formData, priority: val})}>
                      <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Source Node</Label>
                    <Input value={formData.source} onChange={(e) => setFormData({...formData, source: e.target.value})} placeholder="e.g. LinkedIn" className="bg-secondary/20" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-muted-foreground"><Info className="w-3 h-3" /> Strategic Internal Notes</Label>
                  <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Project constraints, budget telemetry, unrefined uncaptured leads..." rows={4} className="bg-secondary/20" />
                </div>

                <DialogFooter className="pt-6 border-t border-white/5">
                  <Button type="submit" disabled={sendingEmail} className="w-full h-14 text-lg font-bold shadow-2xl">
                    {sendingEmail ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                    {editingCustomer ? 'Propagate Updates' : 'Deploy Relationship Kernel'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* KPI Intelligence Mesh */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
        {[
          { label: "Total Records", value: stats.total, icon: Users, color: "text-blue-400" },
          { label: "Active Nodes", value: stats.active, icon: Globe, color: "text-green-400" },
          { label: "Potential Leads", value: stats.leads, icon: TrendingUp, color: "text-primary" },
          { label: "Mesh Velocity", value: `${stats.velocity}%`, icon: Zap, color: "text-accent" },
          { label: "Dormant", value: stats.inactive, icon: Trash2, color: "text-muted-foreground" }
        ].map((stat, i) => (
          <Card key={i} className="bg-secondary/10 border-white/5 group hover:border-primary/30 transition-all hover:bg-secondary/20">
            <CardContent className="p-4 md:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 bg-background rounded-xl border border-white/5 ${stat.color} shadow-inner`}>
                  <stat.icon className="w-4 h-4" />
                </div>
                <span className="text-[8px] font-mono text-muted-foreground/30 uppercase tracking-tighter">NODE_0{i+1}</span>
              </div>
              <div className="text-xl md:text-3xl font-bold mb-1 tracking-tighter">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stat.value}</div>
              <p className="text-[8px] md:text-[9px] uppercase font-bold text-muted-foreground tracking-[0.2em]">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Visualizers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <Card className="bg-secondary/10 border-white/5 lg:col-span-5 h-[400px]">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-primary">
              <PieChartIcon className="w-5 h-5" />
              <CardTitle className="text-lg tracking-tight uppercase">Pipeline Distribution</CardTitle>
            </div>
            <CardDescription className="text-xs uppercase tracking-widest text-muted-foreground">Relationship status breakdown.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {loading ? (
               <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
            ) : pieData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground italic text-xs">No telemetry.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={8} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: "#0A0C10", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-white/5 lg:col-span-7 h-[400px]">
          <CardHeader className="pb-2">
             <div className="flex items-center gap-2 text-accent">
              <BarChart3 className="w-5 h-5" />
              <CardTitle className="text-lg tracking-tight uppercase">Acquisition Origins</CardTitle>
            </div>
            <CardDescription className="text-xs uppercase tracking-widest text-muted-foreground">Lead propagation source analysis.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {loading ? (
               <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
            ) : sourceData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground italic text-xs">Waiting for data stream...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="name" stroke="#555" fontSize={9} axisLine={false} tickLine={false} />
                  <YAxis stroke="#555" fontSize={9} axisLine={false} tickLine={false} />
                  <RechartsTooltip contentStyle={{ backgroundColor: "#0A0C10", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }} />
                  <Bar dataKey="value" fill="#1466CC" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Record Management Terminal */}
      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 border-b border-white/5 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold tracking-tight">Relationship Registry</CardTitle>
              <CardDescription className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/60">Manage active nodes and synchronization status.</CardDescription>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search mesh..." 
                  className="pl-10 h-10 bg-background/50 border-white/5 rounded-xl text-xs" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] h-10 bg-background/50 border-white/5 rounded-xl text-xs">
                   <Filter className="w-3 h-3 mr-2" />
                   <SelectValue placeholder="Filter Mesh" />
                </SelectTrigger>
                <SelectContent>
                   <SelectItem value="all">All Status</SelectItem>
                   <SelectItem value="Active">Active</SelectItem>
                   <SelectItem value="Lead">Lead</SelectItem>
                   <SelectItem value="Inactive">Dormant</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest min-w-[200px] h-12">Neural Identity</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest min-w-[180px]">Neural Inbox</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest min-w-[140px]">Mesh Status</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest min-w-[120px]">Priority</TableHead>
                  <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24"><div className="flex flex-col items-center gap-3"><Loader2 className="w-10 h-10 animate-spin text-primary" /><span className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground animate-pulse">Syncing nodes...</span></div></TableCell></TableRow>
                ) : filteredCustomers.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-32 text-muted-foreground italic"><Users className="w-12 h-12 mx-auto mb-4 opacity-10" /><p className="text-lg font-headline font-bold">No nodes detected in filtered mesh.</p></TableCell></TableRow>
                ) : filteredCustomers.map((customer) => (
                  <TableRow key={customer.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm truncate">{customer.name}</span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-widest truncate">{customer.company || "Individual Operator"}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <div className="text-[11px] md:text-xs text-muted-foreground truncate max-w-[200px] flex items-center gap-2">
                           <Mail className="w-3 h-3 opacity-50" /> {customer.email}
                        </div>
                        <div className="text-[9px] text-muted-foreground/40 font-mono italic">SOURCE: {customer.source || "Unknown"}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(customer.status)}</TableCell>
                    <TableCell>{getPriorityBadge(customer.priority)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(customer)} className="h-9 w-9 rounded-xl hover:bg-primary/20"><Edit2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(customer.id)} className="text-destructive h-9 w-9 rounded-xl hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Strategic Synergy Tip */}
      <div className="p-8 bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
         <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/20 blur-[80px] rounded-full group-hover:bg-primary/30 transition-colors" />
         <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-background border border-primary/20 rounded-3xl flex items-center justify-center shadow-2xl">
               <Zap className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <div>
               <h3 className="text-xl font-headline font-bold">Autonomous CRM Scaling</h3>
               <p className="text-sm text-muted-foreground max-w-md">Our AI agents are constantly monitoring lead propagation cycles to ensure 100% mesh synchronization across all customer nodes.</p>
            </div>
         </div>
         <Button variant="outline" className="h-14 px-8 rounded-full border-primary/20 bg-background/50 hover:bg-primary hover:text-white transition-all group/btn relative z-10 font-bold uppercase tracking-widest text-xs">
            Protocol Documentation <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
         </Button>
      </div>
    </div>
  );
}
