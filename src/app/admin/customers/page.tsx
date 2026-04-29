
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
  Globe 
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

  // Intelligence Mappings
  const stats = useMemo(() => {
    if (!customers) return { total: 0, active: 0, leads: 0, inactive: 0 };
    return {
      total: customers.length,
      active: customers.filter(c => c.status === 'Active').length,
      leads: customers.filter(c => c.status === 'Lead').length,
      inactive: customers.filter(c => c.status === 'Inactive').length,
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
      toast({ title: "Relationship Updated" });
    } else {
      setSendingEmail(true);
      try {
        await addDoc(customersRef, { ...data, createdAt: serverTimestamp() });
        
        const emailResult = await sendWelcomeEmail({
          customerName: formData.name,
          customerEmail: formData.email,
          passcode: passcode
        });

        toast({ 
          title: "Lead Captured & Synchronized", 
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
    toast({ title: "Record Terminated", variant: "destructive" });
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
      case 'High': return <Badge className="bg-red-500 text-white border-none flex gap-1 items-center shadow-lg shadow-red-500/20"><Star className="w-2.5 h-2.5 fill-current" /> High Priority</Badge>;
      case 'Medium': return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">Medium</Badge>;
      case 'Low': return <Badge variant="outline" className="text-muted-foreground opacity-60">Low</Badge>;
      default: return <Badge variant="outline">{priority}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* CRM Intelligence Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">CRM Intelligence</h1>
          <p className="text-muted-foreground">Comprehensive relationship mesh and lead propagation analytics.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-secondary/50 border border-border rounded-lg flex items-center gap-2 text-xs font-mono">
            <Zap className="w-3.5 h-3.5 text-primary animate-pulse" />
            V8_RELATIONSHIP_MESH: ACTIVE
          </div>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open);
            if (!open) setEditingCustomer(null);
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4" /> Initialize Lead
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh] bg-background/95 backdrop-blur-xl border-white/10">
              <DialogHeader>
                <DialogTitle>{editingCustomer ? 'Modify Relationship Node' : 'Initialize New Relationship'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Contact Identity</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label>Enterprise/Company</Label>
                    <Input value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} placeholder="Acme Corp" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Neural Inbox (Email)</Label>
                    <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required placeholder="john@enterprise.io" />
                  </div>
                  <div className="space-y-2">
                    <Label>Direct Protocol (Phone)</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="+1 (555) 000-0000" />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Pipeline Status</Label>
                    <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lead">Lead</SelectItem>
                        <SelectItem value="Active">Active Client</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Service Priority</Label>
                    <Select value={formData.priority} onValueChange={(val) => setFormData({...formData, priority: val})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Source Node</Label>
                    <Input value={formData.source} onChange={(e) => setFormData({...formData, source: e.target.value})} placeholder="e.g. LinkedIn" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Info className="w-3 h-3 text-muted-foreground" /> Strategic Internal Notes</Label>
                  <Textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Project constraints, budget telemetry, or meeting summaries..." rows={4} />
                </div>

                <DialogFooter className="pt-4 border-t border-white/5">
                  <Button type="submit" disabled={sendingEmail} className="w-full h-12 text-lg font-bold">
                    {sendingEmail ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {editingCustomer ? 'Propagate Updates' : 'Capture & Deploy Portal Access'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* KPI Intelligence Mesh */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Mesh Records", value: stats.total, icon: Users, color: "text-blue-400", desc: "Global relationship nodes" },
          { label: "Active Nodes", value: stats.active, icon: Globe, color: "text-green-400", desc: "Production-phase clients" },
          { label: "Potential Leads", value: stats.leads, icon: TrendingUp, color: "text-primary", desc: "Inbound opportunities" },
          { label: "Terminated/Inactive", value: stats.inactive, icon: Trash2, color: "text-muted-foreground", desc: "Archived relationship nodes" }
        ].map((stat, i) => (
          <Card key={i} className="bg-secondary/10 border-white/5 group hover:border-primary/30 transition-colors">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 bg-background rounded-lg border border-white/5 ${stat.color}`}>
                  <stat.icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground/60 uppercase tracking-widest">KPI_{i+1}</span>
              </div>
              <div className="text-2xl font-bold mb-1">{loading ? <Loader2 className="w-5 h-5 animate-spin" /> : stat.value}</div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">{stat.label}</p>
              <p className="text-[8px] text-muted-foreground/40 mt-1 italic">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Visualizers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-secondary/10 border-white/5">
          <CardHeader>
            <div className="flex items-center gap-2 text-primary">
              <PieChartIcon className="w-5 h-5" />
              <CardTitle className="text-lg">Pipeline Distribution</CardTitle>
            </div>
            <CardDescription className="text-xs">Relationship status breakdown across the entire mesh.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loading ? (
               <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
            ) : pieData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground italic text-xs">No pipeline data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: "#0A0C10", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-secondary/10 border-white/5">
          <CardHeader>
             <div className="flex items-center gap-2 text-accent">
              <BarChart3 className="w-5 h-5" />
              <CardTitle className="text-lg">Acquisition Sources</CardTitle>
            </div>
            <CardDescription className="text-xs">Lead propagation origin analysis.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {loading ? (
               <div className="w-full h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>
            ) : sourceData.length === 0 ? (
               <div className="w-full h-full flex items-center justify-center text-muted-foreground italic text-xs">No source telemetry found.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: "#0A0C10", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  />
                  <Bar dataKey="value" fill="#1466CC" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* CRM Record Management */}
      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 border-b border-white/5 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Relationship Registry</CardTitle>
              <CardDescription className="text-xs">Manage active nodes and synchronization status.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Client / Identity</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Protocol / Secure Email</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Status / Node Origin</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Priority</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic animate-pulse">Syncing registry nodes...</TableCell></TableRow>
              ) : customers?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">No relationship records detected in the mesh.</TableCell></TableRow>
              ) : customers?.map((customer) => (
                <TableRow key={customer.id} className="border-white/5 hover:bg-white/5 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 shadow-lg shadow-primary/5">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{customer.name}</span>
                        <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground uppercase tracking-widest font-mono">
                          <Building className="w-2.5 h-2.5" /> {customer.company || "Individual_Node"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5 text-[11px]">
                      <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                        <Mail className="w-3 h-3" /> {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground/60">
                          <Phone className="w-3 h-3" /> {customer.phone}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-2 items-start">
                      {getStatusBadge(customer.status)}
                      <span className="text-[8px] text-muted-foreground/60 font-mono uppercase tracking-tighter">Origin: {customer.source || "External"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getPriorityBadge(customer.priority)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(customer)} className="hover:bg-primary/10 hover:text-primary h-8 w-8">
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(customer.id)} className="text-destructive hover:bg-destructive/10 h-8 w-8">
                        <Trash2 className="w-3.5 h-3.5" />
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
