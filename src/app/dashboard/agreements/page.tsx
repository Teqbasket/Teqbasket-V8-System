
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  FileSignature, 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  ArrowUpRight,
  MoreVertical,
  Clock,
  Trash2,
  Edit3,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Users,
  Briefcase,
  Target,
  Send,
  Eye,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { createAgreementNode, sendAgreementToClient } from '@/app/actions/agreement-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

export default function AgreementRegistry() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useUser();
  const { toast } = useToast();

  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements');
  const { data: templates } = useQueryMesh<any>('agreementTemplates');
  const { data: clients } = useQueryMesh<any>('clients');
  const { data: projects } = useQueryMesh<any>('projects');

  const [form, setForm] = useState({
    title: '',
    clientId: '',
    projectId: '',
    templateId: '',
    sections: {
      scope: '',
      deliverables: '',
      timeline: '',
      paymentTerms: '',
      revisions: '',
      maintenance: '',
      confidentiality: 'Standard APN Confidentiality terms apply. All technical descubery nodes, business logic, and capital parameters remain strictly restricted.',
      ipOwnership: 'Upon capital stabilization (full payment), all rights to the production node propagate to the Client identity.',
      termination: '30-day clinical notice required for mission termination by either party.',
      serviceTerms: 'Standard APN Global Service Level Agreements synchronized.'
    }
  });

  const handleCreate = async () => {
    if (!user) return;
    setIsProcessing('create');
    try {
      const result = await createAgreementNode(user.uid, form);
      if (result.success) {
        toast({ title: "Agreement Initialized", description: `Instrument ${result.displayId} propagated to registry.` });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Propagation Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSend = async (id: string) => {
    if (!user) return;
    setIsProcessing(id);
    try {
      const result = await sendAgreementToClient(user.uid, id);
      if (result.success) {
        toast({ title: "Document Propagated", description: "Agreement node sent for client execution." });
      } else {
        toast({ variant: "destructive", title: "Dispatch Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t.id === templateId);
    if (template) {
      setForm({
        ...form,
        templateId,
        sections: { ...template.defaultSections }
      });
    }
  };

  const filteredAgreements = agreements.filter((a: any) => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Agreement Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Central command node for legal instruments and strategic contracts.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="relative w-64">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Search Registry..." className="pl-12" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
           <Button onClick={() => setIsDialogOpen(true)} className="gap-2 shadow-2xl">
             <Plus className="w-5 h-5" /> Initialize Agreement
           </Button>
        </div>
      </div>

      {loadingAgreements ? (
        <div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : filteredAgreements.length === 0 ? (
        <EmptyState icon={FileSignature} title="Registry Empty" description="No strategic agreements have been initialized." actionLabel="Create First Node" onAction={() => setIsDialogOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredAgreements.map((agr: any) => (
            <Card key={agr.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative">
               <CardHeader className="p-10 pb-4 flex flex-row items-start justify-between space-y-0">
                  <div className="space-y-1">
                     <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{agr.displayId}</p>
                     <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{agr.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusIndicator status={['COMPLETED', 'SIGNED'].includes(agr.status) ? 'success' : agr.status === 'DECLINED' ? 'error' : 'pending'} label={agr.status} />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 rounded-2xl glass-card p-2">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-2">Node Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-border/50" />
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/agreements/${agr.id}`)} className="rounded-xl px-4 py-2 font-bold gap-2">
                           <Eye className="w-4 h-4" /> View Instrument
                        </DropdownMenuItem>
                        {agr.status === 'DRAFT' && (
                          <DropdownMenuItem onClick={() => handleSend(agr.id)} className="rounded-xl px-4 py-2 font-bold gap-2 text-primary">
                            <Send className="w-4 h-4" /> Propagate to Client
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-2 text-destructive">
                           <XCircle className="w-4 h-4" /> Void Node
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
               </CardHeader>
               <CardContent className="p-10 pt-6">
                  <div className="grid grid-cols-2 gap-8 mb-8">
                     <div className="space-y-1">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Entity Hub</p>
                        <p className="text-sm font-bold truncate">{clients.find((c: any) => c.id === agr.clientId)?.company || 'Resolving...'}</p>
                     </div>
                     <div className="space-y-1 text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Production Link</p>
                        <p className="text-sm font-bold truncate">{projects.find((p: any) => p.id === agr.projectId)?.title || 'Direct Service'}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between pt-8 border-t border-border/20">
                     <div className="flex items-center gap-3">
                        {agr.signatures?.client ? (
                          <Badge variant="success" className="gap-1.5"><ShieldCheck className="w-3 h-3" /> Client Signed</Badge>
                        ) : agr.status === 'SENT' ? (
                          <Badge variant="warning" className="gap-1.5 animate-pulse">Awaiting Signature</Badge>
                        ) : agr.status === 'VIEWED' ? (
                          <Badge variant="warning" className="gap-1.5">Viewed by Client</Badge>
                        ) : (
                          <Badge variant="outline" className="opacity-50">Pending Execution</Badge>
                        )}
                     </div>
                     <Link href={`/dashboard/agreements/${agr.id}`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
                        Control Node <ArrowUpRight className="w-4 h-4" />
                     </Link>
                  </div>
               </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Agreement Initiation</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a branded legal instrument for the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Document Title</label>
                   <Input placeholder="e.g. Scope of Work: V8 Kernel" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Select Template Node</label>
                   <Select value={form.templateId} onValueChange={handleTemplateSelect}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Standard Blueprint" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Entity (Client)</label>
                   <Select value={form.clientId} onValueChange={v => setForm({...form, clientId: v})}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Select Client" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production Node</label>
                   <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                      <SelectTrigger className="rounded-2xl"><SelectValue placeholder="Project Link" /></SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="DIRECT">Direct Service (No Project)</SelectItem>
                         {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Dynamic Field Mesh</h4>
                <div className="grid grid-cols-1 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission Scope</label>
                      <Textarea placeholder="Define technical objectives..." value={form.sections.scope} onChange={e => setForm({...form, sections: {...form.sections, scope: e.target.value}})} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">High-Fidelity Deliverables</label>
                      <Textarea placeholder="List specific technical outputs..." value={form.sections.deliverables} onChange={e => setForm({...form, sections: {...form.sections, deliverables: e.target.value}})} />
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Timeline Parameters</label>
                         <Textarea placeholder="Define cycles and milestones..." value={form.sections.timeline} onChange={e => setForm({...form, sections: {...form.sections, timeline: e.target.value}})} />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Payment Structure</label>
                         <Textarea placeholder="Define capital stabilization steps..." value={form.sections.paymentTerms} onChange={e => setForm({...form, sections: {...form.sections, paymentTerms: e.target.value}})} />
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort Mission</Button>
            <Button onClick={handleCreate} disabled={isProcessing !== null || !form.title || !form.clientId} className="px-12 shadow-2xl">
              {isProcessing === 'create' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileSignature className="w-4 h-4 mr-2" />}
              Propagate Agreement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
