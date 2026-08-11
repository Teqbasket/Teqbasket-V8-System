
'use client';

import React, { useState } from 'react';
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
  Tag as TagIcon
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
import type { Client, ClientStatus, ClientContact } from '@/types/domain';

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState('clients');
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  // Client Dialog State
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    address: '',
    status: 'PLANNED' as ClientStatus,
    notes: '',
    tags: [] as string[],
    contacts: [] as ClientContact[]
  });

  const { data: clients, loading: loadingClients } = useQueryMesh<Client>('clients');
  const { data: leads, loading: loadingLeads } = useQueryMesh<any>('leads');

  const handleOpenClientDialog = (client: Client | null = null) => {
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
        toast({ title: 'Client Stabilized', description: 'Entity registry updated.' });
      } else {
        await addDoc(collection(db, 'clients'), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          isDeleted: false
        });
        toast({ title: 'Client Propagated', description: 'New entity added to registry.' });
      }
      setIsClientDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Operation Failed', description: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Are you sure you want to clinically remove this client from the registry?')) return;
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, 'clients', id), {
        isDeleted: true,
        updatedAt: serverTimestamp()
      });
      toast({ title: 'Client Purged', description: 'The entity has been soft-deleted.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.displayId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Client Relations Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Synchronized lead propagation and client lifecycle management.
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
            New Entity
          </button>
        </div>
      </div>

      <Tabs defaultValue="clients" className="space-y-8" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
            <TabsTrigger value="clients" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Active Clients
            </TabsTrigger>
            <TabsTrigger value="leads" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all">
              Sales Pipeline
            </TabsTrigger>
          </TabsList>
          
          <div className="relative w-64 hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder={`Search ${activeTab}...`} 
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
              {filteredClients.map((client) => (
                <Card key={client.id} className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden">
                  <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between space-y-0">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform duration-500">
                      <BadgeCheck className="w-6 h-6 text-primary" />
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
                      <p className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/70">
                        {client.displayId}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Industry</p>
                        <p className="text-sm font-bold">{client.name}</p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Status</p>
                        <StatusIndicator status={client.status === 'ACTIVE' ? 'success' : client.status === 'PLANNED' ? 'info' : 'warning'} label={client.status} showDot={false} />
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                       <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                        <Mail className="w-3.5 h-3.5" /> {client.email}
                      </div>
                      {client.phone && (
                        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                          <Phone className="w-3.5 h-3.5" /> {client.phone}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-border/20">
                      <div className="flex flex-wrap gap-1">
                        {client.tags?.slice(0, 2).map(tag => (
                          <Badge key={tag} variant="outline" className="text-[8px]">{tag}</Badge>
                        ))}
                      </div>
                      <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 hover:translate-x-1 transition-transform">
                        Open Profile <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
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
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Lead Entity</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Primary Contact</th>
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
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedClient ? 'Edit Client Node' : 'Initialize Client Node'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a clinical enterprise relationship for the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Client Full Name</label>
                <Input 
                  placeholder="e.g. Solis Energy Hub" 
                  value={clientForm.company} 
                  onChange={e => setClientForm({...clientForm, company: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Industry / Sector</label>
                <Input 
                  placeholder="e.g. Sustainable Infrastructure" 
                  value={clientForm.name} 
                  onChange={e => setClientForm({...clientForm, name: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Primary Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="contact@client.com" 
                    className="pl-12"
                    value={clientForm.email} 
                    onChange={e => setClientForm({...clientForm, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Corporate Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="+1 (555) 000-0000" 
                    className="pl-12"
                    value={clientForm.phone} 
                    onChange={e => setClientForm({...clientForm, phone: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Ecosystem Status</label>
              <Select 
                value={clientForm.status} 
                onValueChange={(v: ClientStatus) => setClientForm({...clientForm, status: v})}
              >
                <SelectTrigger className="rounded-2xl h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="PLANNED">PLANNED NODE</SelectItem>
                  <SelectItem value="ACTIVE">ACTIVE ENTITY</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE NODE</SelectItem>
                  <SelectItem value="ARCHIVED">ARCHIVED REGISTRY</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Physical Location (Optional)</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
                <Textarea 
                  placeholder="Headquarters address..." 
                  className="pl-12 min-h-[80px]"
                  value={clientForm.address}
                  onChange={e => setClientForm({...clientForm, address: e.target.value})}
                />
              </div>
            </div>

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
                      <Input 
                        placeholder="Contact Name" 
                        value={contact.name} 
                        onChange={e => {
                          const newC = [...clientForm.contacts];
                          newC[idx].name = e.target.value;
                          setClientForm({...clientForm, contacts: newC});
                        }}
                      />
                      <Input 
                        placeholder="Role / Designation" 
                        value={contact.role} 
                        onChange={e => {
                          const newC = [...clientForm.contacts];
                          newC[idx].role = e.target.value;
                          setClientForm({...clientForm, contacts: newC});
                        }}
                      />
                      <Input 
                        placeholder="Email" 
                        value={contact.email} 
                        onChange={e => {
                          const newC = [...clientForm.contacts];
                          newC[idx].email = e.target.value;
                          setClientForm({...clientForm, contacts: newC});
                        }}
                      />
                      <Input 
                        placeholder="Phone" 
                        value={contact.phone} 
                        onChange={e => {
                          const newC = [...clientForm.contacts];
                          newC[idx].phone = e.target.value;
                          setClientForm({...clientForm, contacts: newC});
                        }}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Discovery Tags</label>
              <div className="flex gap-2 mb-2">
                <TagIcon className="w-4 h-4 text-muted-foreground mt-3 ml-1" />
                <Input 
                  placeholder="Add tag and press Enter" 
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
              <div className="flex flex-wrap gap-2">
                {clientForm.tags.map(tag => (
                  <Badge key={tag} className="gap-1">
                    {tag}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setClientForm({...clientForm, tags: clientForm.tags.filter(t => t !== tag)})} />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Registry Narrative (Internal Notes)</label>
              <Textarea 
                placeholder="Strategic notes on the relationship..." 
                className="min-h-[120px]"
                value={clientForm.notes}
                onChange={e => setClientForm({...clientForm, notes: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsClientDialogOpen(false)} disabled={isProcessing}>Abort Handshake</Button>
            <Button onClick={handleSaveClient} disabled={isProcessing || !clientForm.company || !clientForm.name} className="px-12 shadow-2xl">
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <BadgeCheck className="w-4 h-4 mr-2" />}
              {selectedClient ? 'Stabilize Entity' : 'Propagate Entity'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
