'use client';

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Mail, 
  Trash2, 
  ShieldCheck, 
  Loader2, 
  Download, 
  Plus, 
  MoreVertical, 
  XCircle, 
  CheckCircle2, 
  FileSearch, 
  ChevronRight, 
  Target, 
  Layers, 
  Inbox, 
  Send, 
  Zap, 
  Tag, 
  RotateCcw,
  Edit3,
  Save,
  X,
  AlertCircle,
  ShieldAlert,
  UserMinus,
  Tags,
  Play,
  Settings2,
  Clock,
  History,
  Activity,
  Code,
  Smartphone,
  Mailbox,
  Info,
  BadgeCheck,
  ShieldX
} from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeNewsletterContact, unsubscribeContact, purgeNewsletterContact } from '@/app/actions/newsletter';
import { stabilizeAutomationRule, purgeAutomationRule } from '@/app/actions/newsletter-automations';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { NewsletterSegment, NewsletterStatus, NewsletterAutomation, NewsletterAutomationTrigger } from '@/types/domain';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

const SEGMENT_MANIFEST = [
  { id: 'ALL', label: 'All Contacts', icon: Users },
  { id: 'SUBSCRIBER', label: 'Subscribers', icon: Zap },
  { id: 'LEAD', label: 'Leads', icon: Target },
  { id: 'ACTIVE_CLIENT', label: 'Active Clients', icon: ShieldCheck },
  { id: 'PREVIOUS_CLIENT', label: 'Previous Clients', icon: Inbox },
  { id: 'SUSPENDED_LEAD', label: 'Suspended Leads', icon: UserMinus },
  { id: 'LEAD_GEN', label: 'Lead Gen', icon: Layers },
  { id: 'SUPPRESSED', label: 'Suppression Ledger', icon: XCircle },
];

const TRIGGER_OPTIONS = [
  { value: 'NEW_SUBSCRIBER', label: 'New Registry Node (Subscriber)' },
  { value: 'TAG_ADDED', label: 'Technical Tag Handshake' },
  { value: 'CLIENT_STATUS_CHANGE', label: 'Client Identity Status Shift' },
];

export default function NewsletterHub() {
  const [activeTab, setActiveTab] = useState('mesh');
  const [activeSegment, setActiveSegment] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog States
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isAutomationDialogOpen, setIsAutomationDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [selectedAutomation, setSelectedAutomation] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const canReadContacts = hasPermission(APN_PERMISSIONS.NEWSLETTER_CONTACTS_READ);
  const canManageContacts = hasPermission(APN_PERMISSIONS.NEWSLETTER_CONTACTS_MANAGE);
  const canManageAutomation = hasPermission(APN_PERMISSIONS.NEWSLETTER_AUTOMATION_MANAGE);

  const { data: contacts, loading: loadingContacts } = useQueryMesh<any>('newsletter_contacts', [], 500, canReadContacts);
  const { data: suppressions, loading: loadingSuppressions } = useQueryMesh<any>('newsletter_suppressions', [], 500, canReadContacts);
  const { data: automations, loading: loadingAutomations } = useQueryMesh<NewsletterAutomation>('newsletter_automations', [], 100, canManageAutomation);
  const { data: templates } = useQueryMesh<any>('newsletterTemplates', [], 100, canManageAutomation);
  const { data: mailboxes } = useQueryMesh<any>('mail_accounts', [], 100, canManageAutomation);

  // Forms
  const [contactForm, setContactForm] = useState({
    email: '', name: '', segment: 'SUBSCRIBER' as NewsletterSegment,
    status: 'active' as NewsletterStatus, tags: '', source: 'manual', notes: ''
  });

  const [automationForm, setAutomationForm] = useState({
    name: '',
    trigger: 'NEW_SUBSCRIBER' as NewsletterAutomationTrigger,
    conditions: { tag: '', clientStatus: '', segment: '' },
    templateId: '',
    mailboxId: '',
    isActive: true,
    cooldownHours: 24,
    maxSendsPerContact: 1
  });

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    contacts.forEach(c => {
      if (Array.isArray(c.tags)) c.tags.forEach(t => tagSet.add(t.toUpperCase()));
    });
    return Array.from(tagSet).sort();
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    let list = activeSegment === 'SUPPRESSED' ? suppressions : contacts;
    if (activeSegment !== 'ALL' && activeSegment !== 'SUPPRESSED') {
      list = list.filter(c => c.segment === activeSegment);
    }
    if (searchQuery && activeTab === 'mesh') {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => c.email.toLowerCase().includes(q) || c.name?.toLowerCase().includes(q));
    }
    return list;
  }, [contacts, suppressions, activeSegment, searchQuery, activeTab]);

  const filteredAutomations = useMemo(() => {
    if (activeTab !== 'automations') return [];
    if (!searchQuery) return automations;
    return automations.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [automations, searchQuery, activeTab]);

  const handleOpenContactDialog = (contact: any = null) => {
    if (!canManageContacts) return;
    if (contact) {
      setSelectedContact(contact);
      setContactForm({
        email: contact.email, name: contact.name || '', segment: contact.segment || 'SUBSCRIBER',
        status: contact.status || 'active', tags: Array.isArray(contact.tags) ? contact.tags.join(', ') : '',
        source: contact.source || 'manual', notes: contact.notes || ''
      });
    } else {
      setSelectedContact(null);
      setContactForm({ email: '', name: '', segment: 'SUBSCRIBER', status: 'active', tags: '', source: 'manual', notes: '' });
    }
    setIsContactDialogOpen(true);
  };

  const handleOpenAutomationDialog = (auto: any = null) => {
    if (!canManageAutomation) return;
    if (auto) {
      setSelectedAutomation(auto);
      setAutomationForm({
        name: auto.name,
        trigger: auto.trigger,
        conditions: auto.conditions || { tag: '', clientStatus: '', segment: '' },
        templateId: auto.templateId,
        mailboxId: auto.mailboxId,
        isActive: auto.isActive,
        cooldownHours: auto.cooldownHours || 24,
        maxSendsPerContact: auto.maxSendsPerContact || 1
      });
    } else {
      setSelectedAutomation(null);
      setAutomationForm({
        name: '', trigger: 'NEW_SUBSCRIBER', conditions: { tag: '', clientStatus: '', segment: '' },
        templateId: templates[0]?.id || '', mailboxId: mailboxes[0]?.id || '',
        isActive: true, cooldownHours: 24, maxSendsPerContact: 1
      });
    }
    setIsAutomationDialogOpen(true);
  };

  const handleSaveContact = async () => {
    if (!user) return;
    setIsProcessing('save_contact');
    try {
      const result = await stabilizeNewsletterContact(user.uid, {
        ...contactForm,
        tags: contactForm.tags.split(',').map(t => t.trim()).filter(Boolean)
      });
      if (result.success) {
        toast({ title: "Contact Synchronized" });
        setIsContactDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveAutomation = async () => {
    if (!user) return;
    setIsProcessing('save_auto');
    try {
      const result = await stabilizeAutomationRule(user.uid, {
        ...automationForm,
        id: selectedAutomation?.id
      });
      if (result.success) {
        toast({ title: "Automation Registry Stabilized" });
        setIsAutomationDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUnsubscribe = async (email: string) => {
    if (!canManageContacts) return;
    if (!confirm('Execute clinical suppression?')) return;
    const res = await unsubscribeContact(email, 'manual');
    if (res.success) toast({ title: "Contact Suppressed" });
  };

  if (!permissionsLoaded) return <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Newsletter Hub</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">Compliant audience mesh and event-driven automation Lab.</p>
        </div>
        <div className="flex gap-4">
           {activeTab === 'mesh' && canManageContacts && (
             <Button onClick={() => handleOpenContactDialog()} className="h-14 px-8 rounded-[2rem] shadow-2xl bg-primary font-black uppercase text-xs tracking-widest gap-3">
               <Plus className="w-5 h-5" /> Add Identity Node
             </Button>
           )}
           {activeTab === 'automations' && canManageAutomation && (
             <Button onClick={() => handleOpenAutomationDialog()} className="h-14 px-8 rounded-[2rem] shadow-2xl bg-primary font-black uppercase text-xs tracking-widest gap-3">
                <Zap className="w-5 h-5" /> Initialize Automation
             </Button>
           )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto">
             <TabsTrigger value="mesh" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><Users className="w-4 h-4" /> Audience Mesh</TabsTrigger>
             <TabsTrigger value="automations" className="px-8 py-3 rounded-[1.5rem] font-bold gap-2"><Zap className="w-4 h-4" /> Logic Automations</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Search Registry..." className="pl-12 h-12 rounded-2xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value="mesh" className="animate-fade-in-up space-y-10">
           {!canReadContacts ? (
             <EmptyState icon={ShieldX} title="Access Denied" description="Your identity node lacks permission to read the Audience Mesh." />
           ) : (
             <Tabs value={activeSegment} onValueChange={setActiveSegment} className="space-y-8">
                <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 h-auto inline-flex flex-wrap overflow-x-auto">
                  {SEGMENT_MANIFEST.map(seg => (
                    <TabsTrigger key={seg.id} value={seg.id} className="px-6 py-2.5 rounded-[1.2rem] font-bold gap-2 text-xs">
                      <seg.icon className="w-3.5 h-3.5" /> {seg.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value={activeSegment} className="animate-fade-in-up">
                  {loadingContacts ? (
                    <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
                  ) : filteredContacts.length === 0 ? (
                    <EmptyState icon={Users} title="Segment Quiescent" description="No identity nodes resolved in this registry segment." />
                  ) : (
                    <Card className="border-none glass-card overflow-hidden">
                        <Table>
                          <TableHeader><TableRow><TableHead>Identity Node</TableHead><TableHead>Tags</TableHead><TableHead>Source</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                          <TableBody>
                            {filteredContacts.map((contact: any) => (
                              <TableRow key={contact.email} className="group hover:bg-secondary/5 transition-all">
                                <TableCell>
                                  <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20"><Mail className="w-5 h-5 text-primary" /></div>
                                      <div><p className="font-bold text-sm">{contact.name || 'Unknown'}</p><p className="text-[9px] font-mono opacity-60 uppercase">{contact.email}</p></div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-wrap gap-1">
                                      {contact.tags?.map((t: string) => <Badge key={t} variant="outline" className="text-[7px] border-primary/20 text-primary">{t}</Badge>)}
                                  </div>
                                </TableCell>
                                <TableCell><Badge variant="secondary" className="text-[8px] uppercase tracking-widest">{contact.source}</Badge></TableCell>
                                <TableCell><StatusIndicator status={contact.status} label={contact.status} /></TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                      {canManageContacts ? (
                                        <>
                                          <Button variant="ghost" size="icon" onClick={() => handleOpenContactDialog(contact)} className="h-9 w-9 rounded-lg"><Edit3 className="w-4 h-4" /></Button>
                                          <Button variant="ghost" size="icon" onClick={() => handleUnsubscribe(contact.email)} className="h-9 w-9 rounded-lg text-destructive"><XCircle className="w-4 h-4" /></Button>
                                        </>
                                      ) : (
                                        <Badge variant="outline" className="text-[7px] opacity-40">READ-ONLY</Badge>
                                      )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                    </Card>
                  )}
                </TabsContent>
             </Tabs>
           )}
        </TabsContent>

        <TabsContent value="automations" className="animate-fade-in-up space-y-12">
           {!canManageAutomation ? (
             <EmptyState icon={ShieldX} title="Access Denied" description="Your identity node lacks permission to manage Logic Automations." />
           ) : (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {loadingAutomations ? (
                  <div className="col-span-full py-24 flex justify-center"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
                ) : automations.length === 0 ? (
                  <div className="col-span-full"><EmptyState icon={Zap} title="No Logic Nodes" description="Engineering required. Initialize your first automation rule." onAction={() => handleOpenAutomationDialog()} actionLabel="Initialize Rule" /></div>
                ) : (
                  automations.map((auto: NewsletterAutomation) => {
                    const template = templates.find((t: any) => t.id === auto.templateId);
                    return (
                      <Card key={auto.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative">
                        <CardHeader className="p-10 pb-6 border-b border-border/10 bg-secondary/5 flex flex-row items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                  <Badge variant="outline" className="text-primary border-primary/20 uppercase font-black text-[8px]">{auto.displayId}</Badge>
                                  <StatusIndicator status={auto.isActive ? 'success' : 'pending'} label={auto.isActive ? 'ACTIVE' : 'IDLE'} showDot={true} />
                              </div>
                              <CardTitle className="text-2xl font-black mt-2">{auto.name}</CardTitle>
                            </div>
                            <button onClick={() => handleOpenAutomationDialog(auto)} className="p-3 rounded-2xl bg-background border border-border/50 hover:border-primary/40 transition-all shadow-sm">
                              <Settings2 className="w-5 h-5 text-primary" />
                            </button>
                        </CardHeader>
                        <CardContent className="p-10 space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                              <div className="space-y-1.5">
                                  <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Trigger Mechanism</p>
                                  <div className="flex items-center gap-2 font-bold text-xs">
                                    <Play className="w-3.5 h-3.5 text-primary fill-current" /> {auto.trigger?.replace(/_/g, ' ')}
                                  </div>
                              </div>
                              <div className="space-y-1.5">
                                  <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Linked Blueprint</p>
                                  <div className="flex items-center gap-2 font-bold text-xs truncate">
                                    <FileText className="w-3.5 h-3.5 text-accent" /> {template?.name || 'Resolving...'}
                                  </div>
                              </div>
                            </div>

                            <div className="pt-8 border-t border-border/10 flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {auto.cooldownHours}h Cooldown</span>
                              <span className="flex items-center gap-1.5"><RefreshCcw className="w-3.5 h-3.5" /> Max {auto.maxSendsPerContact}x per Node</span>
                            </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
             </div>
           )}
        </TabsContent>
      </Tabs>

      {/* Automation Architect Dialog */}
      <Dialog open={isAutomationDialogOpen} onOpenChange={setIsAutomationDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Zap className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center">Automation Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Engineer event-driven communication nodes for the Newsletter mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Logic Node Designation (Name)</Label>
                   <Input placeholder="e.g. Welcome Series: All Verticals" value={automationForm.name} onChange={e => setAutomationForm({...automationForm, name: e.target.value})} className="h-12 rounded-xl font-bold" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Trigger Event</Label>
                      <Select value={automationForm.trigger} onValueChange={(v: any) => setAutomationForm({...automationForm, trigger: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {TRIGGER_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Execution Template</Label>
                      <Select value={automationForm.templateId} onValueChange={v => setAutomationForm({...automationForm, templateId: v})}>
                         <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Dispatch Mailbox</Label>
                   <Select value={automationForm.mailboxId} onValueChange={v => setAutomationForm({...automationForm, mailboxId: v})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Source Node" /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {mailboxes.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.displayName || m.email}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             {/* Condition Mesh */}
             <div className="p-8 bg-secondary/10 rounded-[2rem] border border-border/50 space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Target className="w-4 h-4" /> Trigger Logic Mesh</h4>
                
                {automationForm.trigger === 'TAG_ADDED' && (
                  <div className="space-y-2 animate-fade-in-up">
                     <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Required Technical Tag</Label>
                     <Select value={automationForm.conditions.tag} onValueChange={v => setAutomationForm({...automationForm, conditions: {...automationForm.conditions, tag: v}})}>
                        <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue placeholder="Select Trigger Tag" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {allTags.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                )}

                {automationForm.trigger === 'CLIENT_STATUS_CHANGE' && (
                  <div className="space-y-2 animate-fade-in-up">
                     <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Target Identity Status</Label>
                     <Select value={automationForm.conditions.clientStatus} onValueChange={v => setAutomationForm({...automationForm, conditions: {...automationForm.conditions, clientStatus: v}})}>
                        <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue placeholder="Select Target Status" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                           <SelectItem value="PLANNED">PLANNED</SelectItem>
                           <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                        </SelectContent>
                     </Select>
                  </div>
                )}

                <div className="p-5 bg-background/50 border border-border/30 rounded-2xl flex items-center justify-between">
                   <div className="space-y-0.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Active State</Label>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase">Enable this logic node in the ecosystem mesh.</p>
                   </div>
                   <Switch checked={automationForm.isActive} onCheckedChange={c => setAutomationForm({...automationForm, isActive: c})} />
                </div>
             </div>

             {/* Safety & Performance Mesh */}
             <div className="space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Safety & Cooldown Protocol</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Temporal Cooldown (Hours)</Label>
                      <div className="relative">
                         <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                         <Input type="number" value={automationForm.cooldownHours} onChange={e => setAutomationForm({...automationForm, cooldownHours: parseInt(e.target.value) || 0})} className="h-11 pl-12 rounded-xl" />
                      </div>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1">Hours to wait before re-triggering for the same identity.</p>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase opacity-60 ml-1">Max Propagation Quota</Label>
                      <div className="relative">
                         <RotateCcw className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
                         <Input type="number" value={automationForm.maxSendsPerContact} onChange={e => setAutomationForm({...automationForm, maxSendsPerContact: parseInt(e.target.value) || 1})} className="h-11 pl-12 rounded-xl" />
                      </div>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase ml-1">Maximum lifetime dispatches per unique identity node.</p>
                   </div>
                </div>
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex gap-4">
                <Info className="w-5 h-5 text-primary shrink-0" />
                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                  This automation utilize the Idempotency Safety Ledger. It forensicially prevents duplicate sends and maintains zero-trust communication integrity.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsAutomationDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-12">Abort</Button>
             <Button onClick={handleSaveAutomation} disabled={isProcessing !== null || !automationForm.name || !automationForm.templateId} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary">
                {isProcessing === 'save_auto' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Logic Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contact Dialog */}
      <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               {selectedContact ? <Edit3 className="w-8 h-8 text-primary" /> : <UserPlus className="w-8 h-8 text-primary" />}
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">{selectedContact ? 'Edit Contact' : 'Add Contact'}</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-6 max-h-[50vh] overflow-y-auto custom-scrollbar pr-2">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</Label>
              <Input placeholder="officer@entity.com" value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} disabled={!!selectedContact} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Name</Label>
              <Input placeholder="Full Legal Name" value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Contact Type</Label>
                <Select value={contactForm.segment} onValueChange={(v: any) => setContactForm({...contactForm, segment: v})}>
                  <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="SUBSCRIBER">SUBSCRIBER</SelectItem>
                    <SelectItem value="LEAD">LEAD</SelectItem>
                    <SelectItem value="ACTIVE_CLIENT">ACTIVE CLIENT</SelectItem>
                    <SelectItem value="PREVIOUS_CLIENT">PREVIOUS CLIENT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Status</Label>
                <Select value={contactForm.status} onValueChange={(v: any) => setContactForm({...contactForm, status: v})}>
                  <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="active">ACTIVE</SelectItem>
                    <SelectItem value="unsubscribed">UNSUBSCRIBED</SelectItem>
                    <SelectItem value="bounced">BOUNCED</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Tags</Label>
              <Input placeholder="SAAS, ENTERPRISE (Comma separated)" value={contactForm.tags} onChange={e => setContactForm({...contactForm, tags: e.target.value})} />
            </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsContactDialogOpen(false)} className="rounded-xl h-12">Abort</Button>
            <Button onClick={handleSaveContact} disabled={isProcessing !== null} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary">
              {isProcessing === 'save_contact' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Stabilize Contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
