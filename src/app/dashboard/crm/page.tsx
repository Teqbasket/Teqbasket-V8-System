'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Globe,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Briefcase,
  Plus,
  X,
  Loader2,
  Trash2,
  Edit3,
  MapPin,
  Tag as TagIcon,
  ShieldAlert,
  CalendarDays,
  StickyNote,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { generateAPNId } from '@/lib/id-generator';
import { useQueryMesh } from '@/hooks/use-db-client';
import { db } from '@/core/firebase/client';
import { collection, addDoc, updateDoc, doc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { promoteClientToActive } from '@/app/actions/client-management';
import type { Client, ClientStatus, ClientContact } from '@/types/domain';

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState('clients');
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  // Client Dialog State
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    address: '',
    status: 'PLANNED' as ClientStatus,
    notes: '',
    internalNotes: '',
    followUpDate: '',
    tags: [] as string[],
    contacts: [] as ClientContact[]
  });

  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients');
  const { data: leads, loading: loadingLeads } = useQueryMesh<any>('leads');

  const handleOpenClientDialog = (client: any | null = null) => {
    if (client) {
      setSelectedClient(client);
      setClientForm({
        name: client.name,
        company: client.company,
        email: client.email,
        phone: client.phone,
        address: client.address || '',
        status: client.status,
        notes: client.notes || '',
        internalNotes: client.internalNotes || '',
        followUpDate: client.followUpDate || '',
        tags: client.tags || [],
        contacts: client.contacts || []
      });
    } else {
      setSelectedClient(null);
      setClientForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        address: '',
        status: 'PLANNED',
        notes: '',
        internalNotes: '',
        followUpDate: '',
        tags: [],
        contacts: []
      });
    }
    setIsClientDialogOpen(true);
  };

  const handleSaveClient = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = selectedClient ? selectedClient.displayId : generateAPNId('CL', serial);
      
      const payload = {
        ...clientForm,
        displayId,
        updatedAt: serverTimestamp()
      };

      if (selectedClient) {
        await updateDoc(doc(db, 'clients', selectedClient.id), payload);
        toast({ title: 'Client Registry Synchronized', description: 'Internal node updated.' });
      } else {
        await addDoc(collection(db, 'clients'), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          isDeleted: false
        });
        toast({ title: 'Client Node Propagated', description: 'New entity added to internal mesh.' });
      }
      setIsClientDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Registry Error', description: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePromote = async (clientId: string) => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await promoteClientToActive(clientId, user.uid);
      if (result.success) {
        toast({ title: 'Promotion Success', description: 'Invitation node propagated and welcome email dispatched.' });
        setIsClientDialogOpen(false);
      } else {
        toast({ variant: 'destructive', title: 'Promotion Failed', description: result.error });
      }
    } catch (err: any) {
       toast({ variant: 'destructive', title: 'System Error', description: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Are you sure you want to clinically remove this client node?')) return;
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, 'clients', id), {
        isDeleted: true,
        updatedAt: serverTimestamp()
      });
      toast({ title: 'Node Purged', description: 'The registry entry has been clinically removed.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredClients = clients.filter((c: any) => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Client Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Unified registry for internal pipeline nodes and active corporate entities.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="inline-flex items-center px-6 py-3 border border-border/50 glass-card hover:bg-secondary/80 transition-all text-sm font-bold rounded-2xl soft-shadow group">
            <Filter className="w-4 h-4 mr-2 text-primary" />
            Filter Nodes
          </button>
          <button 
            onClick={() => handleOpenClientDialog()}
            className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25"
          >
            <UserPlus className="w-5 h-5" />
            Initialize Node
          </button>
        </div>
      </div>

      <Tabs defaultValue="clients" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
            <TabsTrigger value="clients" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Enterprise Nodes
            </TabsTrigger>
            <TabsTrigger value="leads" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Sales Pipeline
            </TabsTrigger>
          </TabsList>
          
          <div className="relative w-64 hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder={`Search Registry...`} 
              className="pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="clients" className="animate-fade-in-up">
          {loadingClients ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filteredClients.length === 0 ? (
            <Card className="border-none glass-card p-24 text-center">
              <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No client nodes synchronized.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredClients.map((client: any) => (
                <Card key={client.id} className={cn(
                  "border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden relative",
                  client.status === 'PLANNED' && "border-l-4 border-primary/40"
                )}>
                  <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-500",
                      client.status === 'PLANNED' ? "bg-secondary/10 border-border/50" : "bg-primary/10 border-primary/20 group-hover:scale-110"
                    )}>
                      {client.status === 'PLANNED' ? <Clock className="w-6 h-6 text-muted-foreground" /> : <BadgeCheck className="w-6 h-6 text-primary" />}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenClientDialog(client)} className="p-2 rounded-xl hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-colors">
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDeleteClient(client.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8 pt-0">
                    <div className="space-y-1 mb-6">
                      <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{client.company}</h3>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/70">
                          {client.displayId}
                        </p>
                        {client.status === 'PLANNED' && (
                          <Badge variant="outline" className="text-[8px] bg-primary/5 border-primary/20 text-primary">Internal Only</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Sector</p>
                        <p className="text-sm font-bold truncate">{client.name}</p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Status</p>
                        <StatusIndicator status={client.status === 'ACTIVE' ? 'success' : client.status === 'PLANNED' ? 'pending' : 'warning'} label={client.status} showDot={client.status !== 'PLANNED'} />
                      </div>
                    </div>

                    <div className="space-y-3 mb-8">
                       <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                        <Mail className="w-3.5 h-3.5" /> {client.email}
                      </div>
                      {client.followUpDate && (
                         <div className="flex items-center gap-2 text-[10px] font-black uppercase text-primary tracking-widest bg-primary/5 p-2 rounded-xl">
                            <CalendarDays className="w-3.5 h-3.5" /> Follow-up: {new Date(client.followUpDate).toLocaleDateString()}
                         </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-border/20">
                      <div className="flex flex-wrap gap-1">
                        {client.tags?.slice(0, 2).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[8px]">{tag}</Badge>
                        ))}
                      </div>
                      {client.status === 'PLANNED' ? (
                        <button 
                          onClick={() => handlePromote(client.id)} 
                          disabled={isProcessing}
                          className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50"
                        >
                          {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <>Activate Portal <Zap className="w-3.5 h-3.5 fill-primary" /></>}
                        </button>
                      ) : (
                        <Link 
                          href={`/dashboard/crm/${client.id}`}
                          className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 hover:translate-x-1 transition-transform"
                        >
                          Open Profile <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="leads" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/10">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entity</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Primary Handshake</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Propagation Stage</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {loadingLeads ? (
                    <tr><td colSpan={5} className="p-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></td></tr>
                  ) : leads.length === 0 ? (
                    <tr><td colSpan={5} className="p-12 text-center text-xs font-black uppercase tracking-widest text-muted-foreground">No leads synchronizing.</td></tr>
                  ) : (
                    leads.map((lead: any) => (
                      <tr key={lead.id} className="group hover:bg-secondary/20 transition-all cursor-pointer">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                              <Briefcase className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-bold group-hover:text-primary transition-colors">{lead.name}</p>
                              <p className="text-[9px] font-mono text-muted-foreground">{lead.displayId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <p className="font-semibold text-sm">{lead.contact}</p>
                          <p className="text-xs text-muted-foreground">{lead.email}</p>
                        </td>
                        <td className="p-6">
                          <Badge variant="default">{lead.status}</Badge>
                        </td>
                        <td className="p-6 text-right">
                          <button className="p-2 rounded-xl hover:bg-background/50 transition-all">
                            <MoreVertical className="w-5 h-5 text-muted-foreground" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Client Architect Dialog */}
      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedClient ? 'Modify Entity node' : 'Initialize Entity Node'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a clinical enterprise relationship for the APN internal mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Entity Name</label>
                <Input 
                  placeholder="e.g. Solis Energy Hub" 
                  value={clientForm.company} 
                  onChange={e => setClientForm({...clientForm, company: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Market Sector</label>
                <Input 
                  placeholder="e.g. Infrastructure" 
                  value={clientForm.name} 
                  onChange={e => setClientForm({...clientForm, name: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Propagation Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="contact@entity.com" 
                    className="pl-12"
                    value={clientForm.email} 
                    onChange={e => setClientForm({...clientForm, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Registry Status</label>
                <Select 
                  value={clientForm.status} 
                  onValueChange={(v: ClientStatus) => setClientForm({...clientForm, status: v})}
                >
                  <SelectTrigger className="rounded-2xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="PLANNED">INTERNAL (PLANNED)</SelectItem>
                    <SelectItem value="ACTIVE">ACTIVE ENTITY</SelectItem>
                    <SelectItem value="INACTIVE">INACTIVE NODE</SelectItem>
                    <SelectItem value="ARCHIVED">ARCHIVED REGISTRY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {clientForm.status === 'PLANNED' && (
              <div className="bg-primary/5 p-8 rounded-[2rem] border border-primary/20 space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Planned Client Orchestration
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Follow-up Target</label>
                    <Input 
                      type="date" 
                      value={clientForm.followUpDate} 
                      onChange={e => setClientForm({...clientForm, followUpDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Sales Propagation Tags</label>
                     <Input 
                        placeholder="WARM, ENTERPRISE, Q4" 
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = e.currentTarget.value.trim().toUpperCase();
                            if (val && !clientForm.tags.includes(val)) {
                              setClientForm({...clientForm, tags: [...clientForm.tags, val]});
                              e.currentTarget.value = '';
                            }
                          }
                        }}
                      />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Internal Registry Narrative (Confidential)</label>
                  <Textarea 
                    placeholder="Document strategic pipeline data..." 
                    className="bg-background min-h-[100px]"
                    value={clientForm.internalNotes}
                    onChange={e => setClientForm({...clientForm, internalNotes: e.target.value})}
                  />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contact Mesh</label>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setClientForm({...clientForm, contacts: [...clientForm.contacts, { name: '', email: '', phone: '', role: '' }]})}
                  className="text-[10px] font-black uppercase tracking-widest"
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Contact
                </Button>
              </div>
              <div className="space-y-4">
                {clientForm.contacts.map((contact, idx) => (
                  <Card key={idx} className="p-6 bg-secondary/5 border-border/50 relative">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => setClientForm({...clientForm, contacts: clientForm.contacts.filter((_, i) => i !== idx)})}
                      className="absolute top-2 right-2 rounded-full h-8 w-8"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input placeholder="Full Name" value={contact.name} onChange={e => { const c = [...clientForm.contacts]; c[idx].name = e.target.value; setClientForm({...clientForm, contacts: c}); }} />
                      <Input placeholder="Designation" value={contact.role} onChange={e => { const c = [...clientForm.contacts]; c[idx].role = e.target.value; setClientForm({...clientForm, contacts: c}); }} />
                      <Input placeholder="Email" value={contact.email} onChange={e => { const c = [...clientForm.contacts]; c[idx].email = e.target.value; setClientForm({...clientForm, contacts: c}); }} />
                      <Input placeholder="Phone" value={contact.phone} onChange={e => { const c = [...clientForm.contacts]; c[idx].phone = e.target.value; setClientForm({...clientForm, contacts: c}); }} />
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Registry Discovery Tags</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {clientForm.tags.map(tag => (
                  <Badge key={tag} className="gap-1 bg-secondary/30 text-muted-foreground border-border/50">
                    {tag}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setClientForm({...clientForm, tags: clientForm.tags.filter(t => t !== tag)})} />
                  </Badge>
                ))}
              </div>
              <Input 
                  placeholder="Inject tag and press Enter" 
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = e.currentTarget.value.trim().toUpperCase();
                      if (val && !clientForm.tags.includes(val)) {
                        setClientForm({...clientForm, tags: [...clientForm.tags, val]});
                        e.currentTarget.value = '';
                      }
                    }
                  }}
                />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <div className="flex w-full justify-between items-center">
              {selectedClient && selectedClient.status === 'PLANNED' ? (
                 <Button 
                    variant="outline" 
                    onClick={() => handlePromote(selectedClient.id)} 
                    disabled={isProcessing}
                    className="gap-2 border-primary/40 text-primary hover:bg-primary/10 rounded-2xl"
                  >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />} Stabilize as Active Node
                 </Button>
              ) : <div />}
              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setIsClientDialogOpen(false)} disabled={isProcessing}>Abort Handshake</Button>
                <Button onClick={handleSaveClient} disabled={isProcessing || !clientForm.company} className="px-12 shadow-2xl">
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <BadgeCheck className="w-4 h-4 mr-2" />}
                  {selectedClient ? 'Synchronize Registry' : 'Propagate Registry'}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
