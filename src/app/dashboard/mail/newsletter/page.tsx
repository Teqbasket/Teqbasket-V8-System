'use client';

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Mail, 
  ShieldCheck, 
  Loader2, 
  Plus, 
  MoreVertical, 
  XCircle, 
  Target, 
  Zap, 
  RotateCcw,
  Edit3,
  Save,
  Info,
  Filter,
  CheckCircle2,
  Lock,
  UserX,
  UserCheck,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RefreshCcw
} from 'lucide-react';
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
import { stabilizeNewsletterContact, unsubscribeContact } from '@/app/actions/newsletter';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { NewsletterSegment, NewsletterStatus } from '@/types/domain';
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
import { where, orderBy } from 'firebase/firestore';

const SEGMENTS: { id: NewsletterSegment | 'ALL' | 'SUPPRESSED'; label: string; icon: any }[] = [
  { id: 'ALL', label: 'All Contacts', icon: Users },
  { id: 'SUBSCRIBER', label: 'Subscribers', icon: Zap },
  { id: 'LEAD', label: 'Leads', icon: Target },
  { id: 'ACTIVE_CLIENT', label: 'Active Clients', icon: UserCheck },
  { id: 'SUPPRESSED', label: 'Suppression Ledger', icon: XCircle },
];

/**
 * APN Newsletter Hub - REGISTRY STABILIZED v21.0
 * 
 * Clinical viewport for high-fidelity audience management. 
 * Orchestrates real-time monitoring with advanced diagnostic reporting.
 */
export default function NewsletterHub() {
  const [activeSegment, setActiveSegment] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');
  const canRead = hasPermission(APN_PERMISSIONS.NEWSLETTER_CONTACTS_READ);
  const canManage = hasPermission(APN_PERMISSIONS.NEWSLETTER_CONTACTS_MANAGE);

  // --- REGISTRY HANDSHAKE MESH ---
  // Using index-aligned constraints to prevent sync interruptions
  const constraints = useMemo(() => {
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    return base;
  }, []);

  const { data: contacts, loading: loadingContacts, error: contactsError } = useQueryMesh<any>(
    'newsletter_contacts', 
    constraints, 
    500, 
    canRead
  );

  const { data: suppressions, loading: loadingSuppressions, error: suppressionsError } = useQueryMesh<any>(
    'newsletter_suppressions', 
    [where('isDeleted', '==', false), orderBy('createdAt', 'desc')], 
    500, 
    canRead
  );

  const [form, setForm] = useState({
    email: '',
    name: '',
    segment: 'SUBSCRIBER' as NewsletterSegment,
    status: 'active' as NewsletterStatus,
    tags: '',
    source: 'manual',
    notes: ''
  });

  const filteredContacts = useMemo(() => {
    let list = activeSegment === 'SUPPRESSED' ? suppressions : contacts;
    if (activeSegment !== 'ALL' && activeSegment !== 'SUPPRESSED') {
      list = list.filter(c => c.segment === activeSegment);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => c.email.toLowerCase().includes(q) || c.name?.toLowerCase().includes(q));
    }
    return list;
  }, [contacts, suppressions, activeSegment, searchQuery]);

  const handleOpenDialog = (contact: any = null) => {
    if (!canManage) return;
    if (contact) {
      setSelectedContact(contact);
      setForm({
        email: contact.email,
        name: contact.name || '',
        segment: contact.segment || 'SUBSCRIBER',
        status: contact.status || 'active',
        tags: Array.isArray(contact.tags) ? contact.tags.join(', ') : '',
        source: contact.source || 'manual',
        notes: contact.notes || ''
      });
    } else {
      setSelectedContact(null);
      setForm({ email: '', name: '', segment: 'SUBSCRIBER', status: 'active', tags: '', source: 'manual', notes: '' });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeNewsletterContact(user.uid, {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      });
      if (result.success) {
        toast({ title: "Registry Node Stabilized", description: "Identity node updated in the subscriber mesh." });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Action Refused", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUnsubscribe = async (email: string) => {
    if (!canManage) return;
    if (!confirm('EXECUTE CLINICAL SUPPRESSION?')) return;
    const res = await unsubscribeContact(email, 'Administrative Manual Action');
    if (res.success) {
       toast({ title: "Node Suppressed" });
    }
  };

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const msg = error.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (error as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/50 rounded-xl border border-destructive/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (!permissionsLoaded) return <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;

  if (!canRead) {
    return <EmptyState icon={Lock} title="Access Denied" description="Insufficient clearance for audience discovery." />;
  }

  const anyError = contactsError || suppressionsError;

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Subscribers</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Clinical registry of identities explicitly opted into the corporate communication mesh.</p>
        </div>
        <div className="flex gap-4">
           {canManage && (
             <Button onClick={() => handleOpenDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-3">
               <Plus className="w-5 h-5" /> Add Subscriber
             </Button>
           )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
         <div className="flex overflow-x-auto no-scrollbar gap-2 p-1.5 bg-secondary/30 rounded-[2rem] border border-border/50 backdrop-blur-sm" role="tablist">
            {SEGMENTS.map(seg => (
              <button
                key={seg.id}
                onClick={() => setActiveSegment(seg.id)}
                className={cn(
                  "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all gap-2 flex items-center shrink-0 border-2",
                  activeSegment === seg.id ? "bg-primary text-white border-primary shadow-xl" : "bg-transparent border-transparent text-muted-foreground hover:bg-secondary/50"
                )}
              >
                <seg.icon className="w-3.5 h-3.5" /> {seg.label}
              </button>
            ))}
         </div>
         <div className="relative w-full lg:max-w-md">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
           <Input 
            placeholder="Search registry..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50" 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
           />
         </div>
      </div>

      <div className="space-y-4">
        {loadingContacts || loadingSuppressions ? (
          <div className="flex flex-col items-center justify-center p-24 gap-4">
             <Loader2 className="w-12 h-12 animate-spin text-primary" />
             <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing Mesh...</p>
          </div>
        ) : anyError ? (
          <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
             <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
             <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground">The technical discovery mesh for subscribers could not be established.</p>
             </div>
             {renderDiagnosticPanel(anyError)}
             <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                <RefreshCcw className="w-4 h-4" /> Retry Handshake
             </Button>
          </div>
        ) : filteredContacts.length === 0 ? (
          <EmptyState icon={Users} title="Registry Quiescent" description="No identity nodes resolved in this segment." />
        ) : (
          <Card className="border-none glass-card overflow-hidden shadow-2xl">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Identity Node / ID</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Consent Date</TableHead>
                  <TableHead>Origin / Source</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.map((contact: any) => (
                  <TableRow key={contact.email} className="group hover:bg-secondary/5 transition-all">
                    <TableCell>
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                           <Mail className="w-6 h-6 text-primary" />
                         </div>
                         <div className="min-w-0">
                            <p className="font-bold text-sm truncate">{contact.name || 'Anonymous'}</p>
                            <p className="text-[10px] font-mono opacity-60 uppercase truncate">{contact.email}</p>
                         </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[8px] font-black uppercase bg-secondary/5 border-border/50">
                        {contact.segment}
                      </Badge>
                    </TableCell>
                    <TableCell>
                       <span className="text-[10px] font-bold text-muted-foreground">
                         {contact.createdAt ? format(contact.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}
                       </span>
                    </TableCell>
                    <TableCell>
                       <span className="text-[10px] font-black uppercase text-primary/60 tracking-widest">{contact.source || 'MANUAL'}</span>
                    </TableCell>
                    <TableCell><StatusIndicator status={contact.status} label={contact.status} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                         {canManage && (
                           <>
                             <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(contact)} className="h-10 w-10 rounded-xl hover:bg-primary/10 text-primary">
                               <Edit3 className="w-4 h-4" />
                             </Button>
                             {activeSegment !== 'SUPPRESSED' && (
                               <Button variant="ghost" size="icon" onClick={() => handleUnsubscribe(contact.email)} className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/5">
                                 <UserX className="w-4 h-4" />
                               </Button>
                             )}
                           </>
                         )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Plus className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black uppercase tracking-tight text-center">
               {selectedContact ? 'Modify Identity' : 'Initialize Node'}
             </DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define parameters for the communication node.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[50vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <Label htmlFor="nodeEmail" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</Label>
                <Input id="nodeEmail" placeholder="officer@entity.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} disabled={!!selectedContact} className="h-12 rounded-xl" />
             </div>
             <div className="space-y-2">
                <Label htmlFor="nodeName" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name / Alias</Label>
                <Input id="nodeName" placeholder="Identity Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 rounded-xl" />
             </div>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Segment</Label>
                   <Select value={form.segment} onValueChange={(v: any) => setForm({...form, segment: v})}>
                      <SelectTrigger className="rounded-xl h-12 bg-secondary/10 border-border/50"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="SUBSCRIBER">SUBSCRIBER</SelectItem>
                        <SelectItem value="LEAD">LEAD</SelectItem>
                        <SelectItem value="ACTIVE_CLIENT">ACTIVE CLIENT</SelectItem>
                        <SelectItem value="PREVIOUS_CLIENT">PREVIOUS CLIENT</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Current Status</Label>
                   <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                      <SelectTrigger className="rounded-xl h-12 bg-secondary/10 border-border/50"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         <SelectItem value="active">ACTIVE</SelectItem>
                         <SelectItem value="unsubscribed">UNSUBSCRIBED</SelectItem>
                         <SelectItem value="bounced">BOUNCED</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>
             <div className="space-y-2">
                <Label htmlFor="nodeTags" className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Tags (Comma separated)</Label>
                <Input id="nodeTags" placeholder="TAG_1, TAG_2" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} className="h-12 rounded-xl" />
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20 gap-3">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl h-14 px-8 font-black uppercase text-[10px]">Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.email} className="flex-1 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Registry
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
