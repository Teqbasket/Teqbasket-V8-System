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
  X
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
import { stabilizeNewsletterContact, unsubscribeContact, purgeNewsletterContact } from '@/app/actions/newsletter';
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

const SEGMENT_MANIFEST = [
  { id: 'ALL', label: 'All Contacts', icon: Users },
  { id: 'SUBSCRIBER', label: 'Subscribers', icon: Zap },
  { id: 'LEAD', label: 'Leads', icon: Target },
  { id: 'ACTIVE_CLIENT', label: 'Active Clients', icon: ShieldCheck },
  { id: 'PREVIOUS_CLIENT', label: 'Previous Clients', icon: Inbox },
  { id: 'SUPPRESSED', label: 'Suppression Ledger', icon: XCircle },
];

export default function NewsletterHub() {
  const [activeSegment, setActiveSegment] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission } = usePermissions();

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  const { data: contacts, loading: loadingContacts } = useQueryMesh<any>('newsletter_contacts');
  const { data: suppressions, loading: loadingSuppressions } = useQueryMesh<any>('newsletter_suppressions');

  const [form, setForm] = useState({
    email: '',
    name: '',
    segment: 'SUBSCRIBER' as NewsletterSegment,
    tags: '',
    source: 'manual'
  });

  const filteredContacts = useMemo(() => {
    let list = activeSegment === 'SUPPRESSED' ? suppressions : contacts;
    
    if (activeSegment !== 'ALL' && activeSegment !== 'SUPPRESSED') {
      list = list.filter(c => c.segment === activeSegment);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.email.toLowerCase().includes(q) || 
        c.name?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [contacts, suppressions, activeSegment, searchQuery]);

  const handleOpenDialog = (contact: any = null) => {
    if (contact) {
      setSelectedContact(contact);
      setForm({
        email: contact.email,
        name: contact.name || '',
        segment: contact.segment || 'SUBSCRIBER',
        tags: Array.isArray(contact.tags) ? contact.tags.join(', ') : '',
        source: contact.source || 'manual'
      });
    } else {
      setSelectedContact(null);
      setForm({ email: '', name: '', segment: 'SUBSCRIBER', tags: '', source: 'manual' });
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
        toast({ title: "Identity Synchronized", description: "Audience node propagated to registry." });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleUnsubscribe = async (email: string) => {
    if (!confirm('Execute clinical suppression for this identity?')) return;
    setIsProcessing(email);
    try {
      const result = await unsubscribeContact(email, 'manual');
      if (result.success) {
        toast({ title: "Compliance Handshake Complete", description: "Identity node moved to suppression ledger." });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (email: string) => {
    if (!confirm('Execute clinical purge of this identity node? This is immutable.')) return;
    setIsProcessing(email);
    try {
      const result = await purgeNewsletterContact(user!.uid, email);
      if (result.success) {
        toast({ title: "Identity Purged" });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Audience Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Compliant subscriber management and strategic segment orchestration.
          </p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2 h-12 rounded-2xl shadow-xl border-border/50">
            <Download className="w-4 h-4" /> Export Node
          </Button>
          {canManage && (
            <Button onClick={() => handleOpenDialog()} className="gap-2 h-12 rounded-2xl shadow-2xl">
              <Plus className="w-5 h-5" /> Initialize Contact
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Audience Registry..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="ALL" value={activeSegment} onValueChange={setActiveSegment} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {SEGMENT_MANIFEST.map(seg => (
            <TabsTrigger 
              key={seg.id} 
              value={seg.id} 
              className={cn(
                "px-6 py-3 rounded-[1.5rem] font-bold transition-all gap-2 text-xs",
                "data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl",
                seg.id === 'SUPPRESSED' && "data-[state=active]:text-destructive"
              )}
            >
              <seg.icon className="w-4 h-4" /> {seg.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeSegment} className="animate-fade-in-up">
          {loadingContacts || loadingSuppressions ? (
            <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
          ) : filteredContacts.length === 0 ? (
            <EmptyState 
              icon={SEGMENT_MANIFEST.find(s => s.id === activeSegment)?.icon || Users} 
              title={`${activeSegment.replace('_', ' ')} Registry Empty`} 
              description="No identity nodes have been synchronized for the current segment parameters."
            />
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Identity Node</TableHead>
                    <TableHead>Source / Origin</TableHead>
                    <TableHead>Segment Mesh</TableHead>
                    <TableHead>Stabilized</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.map((contact: any) => (
                    <TableRow key={contact.email} className="group hover:bg-secondary/5">
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-110",
                            activeSegment === 'SUPPRESSED' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/10 border-primary/20 text-primary"
                          )}>
                            {activeSegment === 'SUPPRESSED' ? <XCircle className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="font-black text-sm group-hover:text-primary transition-colors">{contact.name || 'Anonymous Node'}</p>
                            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-[0.2em] mt-0.5">{contact.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[8px] uppercase tracking-widest bg-secondary/10 border-border/50 font-black">
                          {contact.source || contact.reason || 'manual'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[8px] font-black bg-primary/5 text-primary border-primary/10 px-2 py-0.5">
                          {contact.segment || contact.originalSegment}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                          {contact.createdAt ? format(contact.createdAt.toDate(), 'MMM dd, yyyy') : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                           {canManage && activeSegment !== 'SUPPRESSED' && (
                             <>
                               <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(contact)} className="rounded-xl h-9 w-9">
                                 <Edit3 className="w-4 h-4" />
                               </Button>
                               <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleUnsubscribe(contact.email)} 
                                disabled={isProcessing === contact.email}
                                className="rounded-xl h-9 w-9 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                               >
                                 {isProcessing === contact.email ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                               </Button>
                             </>
                           )}
                           {canManage && activeSegment === 'SUPPRESSED' && (
                             <Button 
                               variant="ghost" 
                               size="icon" 
                               onClick={() => handlePurge(contact.email)}
                               disabled={isProcessing === contact.email}
                               className="rounded-xl h-9 w-9 text-destructive hover:bg-destructive/10"
                             >
                               {isProcessing === contact.email ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                             </Button>
                           )}
                           <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button>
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

      {/* Initialize Contact Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-lg rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               {selectedContact ? <Edit3 className="w-8 h-8 text-primary" /> : <UserPlus className="w-8 h-8 text-primary" />}
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">
              {selectedContact ? 'Synchronize Identity' : 'Identity Injection'}
            </DialogTitle>
            <DialogDescription className="text-center font-medium">Orchestrate a new or existing audience node for newsletter propagation.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Node</label>
              <Input 
                placeholder="officer@entity.com" 
                value={form.email} 
                onChange={e => setForm({...form, email: e.target.value})}
                disabled={!!selectedContact}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Identity Name</label>
              <Input 
                placeholder="Full Legal Name" 
                value={form.name} 
                onChange={e => setForm({...form, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Segment Mapping</label>
              <Select value={form.segment} onValueChange={(v: any) => setForm({...form, segment: v})}>
                <SelectTrigger className="rounded-2xl h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="SUBSCRIBER">SUBSCRIBER</SelectItem>
                  <SelectItem value="LEAD">PIPELINE LEAD</SelectItem>
                  <SelectItem value="ACTIVE_CLIENT">ACTIVE CLIENT</SelectItem>
                  <SelectItem value="CUSTOM">CUSTOM LIST</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Discovery Tags (Comma Separated)</label>
              <Input 
                placeholder="SAAS, ENTERPRISE, Q4" 
                value={form.tags} 
                onChange={e => setForm({...form, tags: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl">Abort Mission</Button>
            <Button onClick={handleSave} disabled={isProcessing !== null || !form.email} className="px-12 shadow-2xl h-14 rounded-2xl">
              {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              {selectedContact ? 'Synchronize Node' : 'Stabilize Node'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
