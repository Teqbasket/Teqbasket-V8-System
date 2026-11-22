'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Plus, 
  Search, 
  Loader2, 
  Play, 
  Edit3, 
  ShieldCheck, 
  Code, 
  Bell, 
  Mail, 
  Smartphone, 
  ClipboardCheck, 
  FileText, 
  RefreshCcw, 
  Layers, 
  History, 
  X, 
  Save,
  Info,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  RotateCcw,
  PlusCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
import { stabilizeAutomationRule } from '@/app/actions/automation-kernel';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

const TRIGGER_OPTIONS = [
  { value: 'PROJECT_CREATED', label: 'Project Created' },
  { value: 'PROJECT_ACTIVATED', label: 'Project Started' },
  { value: 'PROJECT_COMPLETED', label: 'Project Finished' },
  { value: 'TASK_ASSIGNED', label: 'Task Assigned' },
  { value: 'TASK_OVERDUE', label: 'Task Overdue' },
  { value: 'CLIENT_ACTIVATED', label: 'Client Joined' },
  { value: 'INVOICE_DUE', label: 'Invoice Due' },
  { value: 'PAYMENT_RECEIVED', label: 'Payment Received' },
  { value: 'REVIEW_RECEIVED', label: 'Review Received' },
  { value: 'DOMAIN_EXPIRING', label: 'Domain Expiring' },
  { value: 'SSL_EXPIRING', label: 'SSL Expiring' }
];

const ACTION_OPTIONS = [
  { value: 'CREATE_NOTIFICATION', label: 'Send App Alert', icon: Bell },
  { value: 'SEND_EMAIL', label: 'Send Email', icon: Mail },
  { value: 'SEND_SMS', label: 'Send Text Message', icon: Smartphone },
  { value: 'CREATE_TASK', label: 'Create New Task', icon: ClipboardCheck },
  { value: 'UPDATE_STATUS', label: 'Update Status', icon: RefreshCcw },
  { value: 'CREATE_DOCUMENT', label: 'Create Document', icon: FileText }
];

export default function AutomationLab() {
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: rules, loading, error: queryError } = useQueryMesh<any>('automationRules');

  const [form, setForm] = useState({
    name: '',
    trigger: 'PROJECT_CREATED' as any,
    actions: [{ type: 'CREATE_NOTIFICATION', params: {} }],
    isActive: true
  });

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeAutomationRule(user.uid, form);
      if (result.success) {
        toast({ title: "Rule Saved", description: "Your automation rule is now active." });
        setIsDialogOpen(false);
        setForm({ name: '', trigger: 'PROJECT_CREATED', actions: [{ type: 'CREATE_NOTIFICATION', params: {} }], isActive: true });
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const addAction = () => {
    setForm({ ...form, actions: [...form.actions, { type: 'CREATE_NOTIFICATION', params: {} }] });
  };

  const filteredRules = useMemo(() => {
    if (!searchQuery) return rules;
    return rules.filter((r: any) => 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [rules, searchQuery]);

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
             <Button 
              onClick={() => window.open(indexUrl, '_blank')}
              className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2"
             >
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button 
            variant="outline" 
            onClick={() => {
              const payload = JSON.stringify({ code: errorCode, message: error.message }, null, 2);
              navigator.clipboard.writeText(payload);
              toast({ title: "Diagnostics Copied" });
            }}
            className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest"
           >
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const openNodeDialog = (rule: any = null) => {
    if (rule) {
      setForm({
        name: rule.name || '',
        trigger: rule.trigger || 'PROJECT_CREATED',
        actions: rule.actions || [{ type: 'CREATE_NOTIFICATION', params: {} }],
        isActive: rule.isActive ?? true
      });
    } else {
      setForm({ name: '', trigger: 'PROJECT_CREATED', actions: [{ type: 'CREATE_NOTIFICATION', params: {} }], isActive: true });
    }
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Workflow Rules
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Set up automatic tasks and alerts for your business.
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/settings/automation/logs">
            <Button variant="outline" className="gap-2 h-14 rounded-2xl border-primary/20 text-primary">
              <History className="w-5 h-5" /> View History
            </Button>
          </Link>
          <Button onClick={() => openNodeDialog()} className="gap-2 h-14 rounded-2xl shadow-2xl shadow-primary/30">
            <Plus className="w-5 h-5" /> Create Rule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5">
            <Zap className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{rules.filter((r: any) => r.isActive).length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Rules</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-accent">
            <Layers className="w-8 h-8 text-accent mb-6" />
            <p className="text-4xl font-black tracking-tighter">{rules.reduce((acc: number, curr: any) => acc + (curr.actions?.length || 0), 0)}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Actions</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-green-500">
            <RefreshCcw className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">Online</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Status</p>
         </Card>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="relative w-full max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or ID..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-24 gap-4">
             <Loader2 className="w-12 h-12 animate-spin text-primary" />
             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Registry Node...</p>
          </div>
        ) : queryError ? (
          <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
             <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
             <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing automation discovery.</p>
             </div>
             {renderDiagnosticPanel(queryError)}
             <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                <RotateCcw className="w-4 h-4" /> Retry Handshake
             </Button>
          </div>
        ) : filteredRules.length === 0 ? (
          <EmptyState icon={Zap} title="No Rules Found" description={searchQuery ? "No rules match your search." : "Start by creating your first automatic rule."} />
        ) : (
          filteredRules.map((rule: any) => (
            <Card key={rule.id} className="border-none glass-card overflow-hidden group hover:scale-[1.005] transition-all duration-300">
               <CardContent className="p-8 flex items-center justify-between">
                  <div className="flex items-center gap-8">
                     <div className={cn(
                       "w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500",
                       rule.isActive ? "bg-primary/10 border-primary/20 text-primary group-hover:scale-110" : "bg-secondary/10 border-border/50 text-muted-foreground"
                     )}>
                        <Play className="w-6 h-6 fill-current" />
                     </div>
                     <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                           <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors uppercase">{rule.name}</h3>
                           <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{rule.displayId}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                           <span className="flex items-center gap-1.5"><Code className="w-3.5 h-3.5" /> When: {rule.trigger?.replace(/_/g, ' ')}</span>
                           <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> {rule.actions?.length || 0} Actions</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-6">
                     <div className="flex items-center gap-3 mr-4">
                        <Label className="text-[9px] font-black uppercase opacity-60">Status</Label>
                        <Switch checked={rule.isActive} />
                     </div>
                     <Button variant="ghost" size="icon" onClick={() => openNodeDialog(rule)} className="rounded-xl h-12 w-12 border border-border/50 group-hover:bg-primary/5 transition-all"><Edit3 className="w-4 h-4" /></Button>
                  </div>
               </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <DialogHeader className="space-y-4 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Zap className="w-10 h-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight uppercase">Automation Architect</DialogTitle>
            <DialogDescription className="text-lg font-medium">Engineer event-driven communication nodes for the ecosystem mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Logic Node Designation (Name)</Label>
                   <Input placeholder="e.g. Welcome Series: All Verticals" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 rounded-xl font-bold" />
                </div>

                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Trigger Event (When this happens)</Label>
                   <Select value={form.trigger} onValueChange={v => setForm({...form, trigger: v})}>
                      <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                         {TRIGGER_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label.toUpperCase()}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="space-y-6 pt-6 border-t border-border/10">
                <div className="flex items-center justify-between">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary">Actions Mesh (Do this)</h4>
                   <Button variant="ghost" size="sm" onClick={addAction} className="text-[9px] font-black uppercase tracking-widest gap-2">
                      <PlusCircle className="w-4 h-4" /> Add Logic Node
                   </Button>
                </div>
                <div className="space-y-4">
                   {form.actions.map((action, idx) => (
                     <Card key={idx} className="p-6 bg-secondary/5 border-border/50 relative overflow-visible rounded-2xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                           <div className="space-y-2">
                              <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Action Type</Label>
                              <Select value={action.type} onValueChange={v => { const a = [...form.actions]; a[idx].type = v as any; setForm({...form, actions: a}); }}>
                                 <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                                 <SelectContent className="rounded-xl">
                                    {ACTION_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label.toUpperCase()}</SelectItem>)}
                                 </SelectContent>
                              </Select>
                           </div>
                           <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-xl border border-primary/10">
                              <Info className="w-4 h-4 text-primary shrink-0" />
                              <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase tracking-wider">
                                All mission parameters will be forensicially synchronized upon execution.
                              </p>
                           </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setForm({...form, actions: form.actions.filter((_, i) => i !== idx)})} className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-background border border-border shadow-lg text-destructive hover:bg-destructive/5">
                           <X className="w-4 h-4" />
                        </Button>
                     </Card>
                   ))}
                </div>
             </div>

             <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-4">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-5 h-5 text-primary" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary">Safe Execution Mesh</p>
                </div>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                   Rules are processed in the secure server runtime. Every successful or failed execution is logged to the forensic audit ledger.
                </p>
                <div className="flex items-center gap-3 pt-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest">Rule Status</Label>
                   <Switch checked={form.isActive} onCheckedChange={c => setForm({...form, isActive: c})} />
                   <Badge variant={form.isActive ? 'success' : 'secondary'} className="text-[8px] font-black">{form.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl px-8">Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.name || form.actions.length === 0} className="px-16 shadow-2xl h-14 rounded-[2rem] font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Logic Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
