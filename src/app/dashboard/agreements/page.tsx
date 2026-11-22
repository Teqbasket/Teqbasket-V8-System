'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  FileSignature, 
  Plus, 
  Search, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  ArrowUpRight,
  MoreVertical,
  Clock,
  Trash2,
  Edit3,
  ShieldCheck,
  ChevronRight,
  Users,
  Briefcase,
  Target,
  Send,
  Eye,
  XCircle,
  FileEdit,
  History,
  Save,
  PlusCircle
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
import { Label } from '@/components/ui/label';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { createAgreementNode, sendAgreementToClient } from '@/app/actions/agreement-management';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where } from 'firebase/firestore';

/**
 * APN Agreement Hub - COMPLIANCE HARDENED v3.0
 * Manage strategic instruments and legal compliance.
 */
export default function AgreementRegistry() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isClient = profile?.roles?.includes('CLIENT');

  // --- IDENTITY ISOLATION MESH ---
  const clientConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)]; 
    return isClient ? [where('clientId', '==', user.uid)] : [];
  }, [isClient, user?.uid, permissionsLoaded]);

  const { data: agreements, loading: loadingAgreements } = useQueryMesh<any>('agreements', clientConstraints, 100, permissionsLoaded);
  const { data: templates, loading: loadingTemplates } = useQueryMesh<any>('agreementTemplates', [], 100, permissionsLoaded);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && !isClient);
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('projects', clientConstraints, 100, permissionsLoaded);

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
      confidentiality: 'Standard confidentiality terms apply. All technical details, business logic, and financial parameters remain strictly confidential.',
      ipOwnership: 'Upon full payment, all rights to the project deliverables transfer to the Client.',
      termination: '30-day notice required for project termination by either party.',
      serviceTerms: 'Standard APN WebWorks service terms apply.'
    }
  });

  const handleCreate = async () => {
    if (!user) return;
    setIsProcessing('create');
    try {
      const result = await createAgreementNode(user.uid, form);
      if (result.success) {
        toast({ title: "Agreement Created", description: `Agreement ${result.displayId} has been added to the registry.` });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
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
        toast({ title: "Agreement Sent", description: "The agreement has been sent to the client." });
      } else {
        toast({ variant: "destructive", title: "Error", description: result.error });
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

  const handleClientSelectLocal = (v: string) => {
    setForm({...form, clientId: v, projectId: ''});
  };

  const filteredAgreements = useMemo(() => {
    return agreements.filter((a: any) => 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [agreements, searchQuery]);

  const isLoading = !permissionsLoaded || loadingAgreements || loadingTemplates || (loadingClients && !isClient) || loadingProjects;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Registry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Agreements Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            {isClient ? 'Review and sign your project agreements.' : 'Manage client contracts and legal instruments.'}
          </p>
        </div>
        <div className="flex gap-4">
           <div className="relative w-64">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input 
              placeholder="Search agreements..." 
              className="pl-12 rounded-2xl h-12 bg-background/50" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
             />
           </div>
           {!isClient && hasPermission(APN_PERMISSIONS.AGREEMENTS_CREATE) && (
             <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-12 rounded-2xl shadow-2xl px-8 font-black uppercase text-xs">
               <Plus className="w-5 h-5" /> Initialize Node
             </Button>
           )}
        </div>
      </div>

      {filteredAgreements.length === 0 ? (
        <EmptyState 
          icon={FileSignature} 
          title="No Agreements Found" 
          description={isClient ? "You have no agreements pending or completed at this time." : "No agreements have been clinically stabilized yet."} 
          actionLabel={!isClient ? "Initialize First Instrument" : undefined}
          onAction={!isClient ? () => setIsDialogOpen(true) : undefined} 
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredAgreements.map((agr: any) => (
            <Card key={agr.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 overflow-hidden relative border-l-4 border-transparent hover:border-primary/40">
               <CardHeader className="p-10 pb-4 flex flex-row items-start justify-between space-y-0">
                  <div className="space-y-1">
                     <p className="text-[10px] font-bold font-mono text-primary/70 uppercase tracking-[0.2em]">{agr.displayId}</p>
                     <CardTitle className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors uppercase">{agr.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusIndicator status={['COMPLETED', 'SIGNED'].includes(agr.status) ? 'success' : agr.status === 'DECLINED' ? 'error' : 'pending'} label={agr.status} />
                    {!isClient && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 border border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 rounded-2xl glass-card p-2">
                          <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2 opacity-60">Registry Ops</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-border/50" />
                          <DropdownMenuItem asChild className="rounded-xl px-4 py-3 font-bold gap-3 cursor-pointer">
                             <Link href={`/dashboard/agreements/${agr.id}`}><Eye className="w-4 h-4" /> View Artifact</Link>
                          </DropdownMenuItem>
                          {agr.status === 'DRAFT' && (
                            <DropdownMenuItem onClick={() => handleSend(agr.id)} disabled={isProcessing === agr.id} className="rounded-xl px-4 py-3 font-bold gap-3 text-primary cursor-pointer">
                              {isProcessing === agr.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} 
                              Send to Client
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator className="bg-border/50" />
                          <DropdownMenuItem className="rounded-xl px-4 py-3 font-bold gap-3 text-destructive cursor-pointer">
                             <XCircle className="w-4 h-4" /> Void Instrument
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
               </CardHeader>
               <CardContent className="p-10 pt-6">
                  <div className="grid grid-cols-2 gap-8 mb-8">
                     <div className="space-y-1">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Identity Node</p>
                        <p className="text-sm font-bold truncate">
                          {isClient ? profile?.company || profile?.name : (clients.find((c: any) => c.id === agr.clientId)?.company || 'Resolving...')}
                        </p>
                     </div>
                     <div className="space-y-1 text-right">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Project</p>
                        <p className="text-sm font-bold truncate">{projects.find((p: any) => p.id === agr.projectId)?.title || 'NO MISSION LINK'}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between pt-8 border-t border-border/10">
                     <div className="flex items-center gap-3">
                        {agr.signatures?.client ? (
                          <Badge variant="success" className="gap-1.5 px-3 py-1 font-black text-[8px]"><ShieldCheck className="w-3 h-3" /> EXECUTED</Badge>
                        ) : (agr.status === 'SENT' || agr.status === 'VIEWED') ? (
                          <Badge variant="warning" className="gap-1.5 px-3 py-1 font-black text-[8px] animate-pulse">AWAITING EXECUTION</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[8px] font-black opacity-50">DRAFT NODE</Badge>
                        )}
                     </div>
                     <Link href={`/dashboard/agreements/${agr.id}`} className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all group/link">
                        Open Instrument <ChevronRight className="w-4 h-4 group/link:translate-x-1.5 transition-transform" />
                     </Link>
                  </div>
               </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Initiation Dialog */}
      {!isClient && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="glass-card border-none max-w-4xl rounded-[3rem] p-12">
            <DialogHeader className="space-y-4">
              <DialogTitle className="text-4xl font-black tracking-tight leading-none">New Instrument</DialogTitle>
              <DialogDescription className="text-lg font-medium text-muted-foreground">Initialize a new contract or strategic agreement.</DialogDescription>
            </DialogHeader>

            <div className="py-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-6 space-y-10">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instrument Designation</Label>
                     <Input placeholder="e.g. Master Service Agreement" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 font-bold" />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Blueprint Template</Label>
                     <Select value={form.templateId} onValueChange={handleTemplateSelect}>
                        <SelectTrigger className="rounded-xl h-12 bg-secondary/5"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-primary/5 rounded-[2rem] border border-primary/10">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Engagement Entity (Client)</Label>
                     <Select value={form.clientId} onValueChange={handleClientSelectLocal}>
                        <SelectTrigger className="rounded-xl h-12 bg-background/50 border-border/50">
                          <SelectValue placeholder="Select Client" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                           {clients.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Association</Label>
                     <Select value={form.projectId} onValueChange={v => setForm({...form, projectId: v})}>
                        <SelectTrigger className="rounded-xl h-12 bg-background/50 border-border/50">
                          <SelectValue placeholder="Select Project" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                           <SelectItem value="DIRECT">STANDALONE AGREEMENT</SelectItem>
                           {projects.filter((p: any) => p.clientId === form.clientId).map((p: any) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
               </div>

               <div className="space-y-8 pt-8 border-t border-border/10">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                    <Target className="w-4 h-4" /> Strategic Narrative Mesh
                  </h4>
                  <div className="grid grid-cols-1 gap-8">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Project Scope</Label>
                        <Textarea placeholder="Define technical boundaries..." value={form.sections.scope} onChange={e => setForm({...form, sections: {...form.sections, scope: e.target.value}})} className="min-h-[100px] rounded-2xl" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">High-Fidelity Deliverables</Label>
                        <Textarea placeholder="List mission artifacts..." value={form.sections.deliverables} onChange={e => setForm({...form, sections: {...form.sections, deliverables: e.target.value}})} className="min-h-[100px] rounded-2xl" />
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Propagation Timeline</Label>
                           <Textarea placeholder="Define temporal steps..." value={form.sections.timeline} onChange={e => setForm({...form, sections: {...form.sections, timeline: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Capital Terms</Label>
                           <Textarea placeholder="Define payment node..." value={form.sections.paymentTerms} onChange={e => setForm({...form, sections: {...form.sections, paymentTerms: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Revisions Policy</Label>
                           <Textarea value={form.sections.revisions} onChange={e => setForm({...form, sections: {...form.sections, revisions: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Maintenance & Support</Label>
                           <Textarea value={form.sections.maintenance} onChange={e => setForm({...form, sections: {...form.sections, maintenance: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Data Secrecy (Confidentiality)</Label>
                           <Textarea value={form.sections.confidentiality} onChange={e => setForm({...form, sections: {...form.sections, confidentiality: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">IP Ownership Registry</Label>
                           <Textarea value={form.sections.ipOwnership} onChange={e => setForm({...form, sections: {...form.sections, ipOwnership: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Operational Terminus (Termination)</Label>
                           <Textarea value={form.sections.termination} onChange={e => setForm({...form, sections: {...form.sections, termination: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Master Service Conditions</Label>
                           <Textarea value={form.sections.serviceTerms} onChange={e => setForm({...form, sections: {...form.sections, serviceTerms: e.target.value}})} className="min-h-[80px] rounded-2xl" />
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            <DialogFooter className="pt-10 border-t border-border/20">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="px-8 h-12 rounded-xl">Cancel</Button>
              <Button onClick={handleCreate} disabled={isProcessing !== null || !form.title || !form.clientId} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'create' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Instrument
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
