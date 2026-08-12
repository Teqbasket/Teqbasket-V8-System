'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Zap, 
  Plus, 
  Search, 
  MoreVertical, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Play,
  Settings2,
  Trash2,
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
  ArrowRight,
  History,
  Info,
  X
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
import { stabilizeAutomationRule } from '@/app/actions/automation-kernel';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';

const TRIGGER_OPTIONS = [
  { value: 'PROJECT_CREATED', label: 'Mission Initialized' },
  { value: 'PROJECT_ACTIVATED', label: 'Mission Activated' },
  { value: 'PROJECT_COMPLETED', label: 'Mission Stabilized' },
  { value: 'TASK_ASSIGNED', label: 'Task Assignment' },
  { value: 'CLIENT_ACTIVATED', label: 'Client Identity Online' },
  { value: 'PAYMENT_RECEIVED', label: 'Capital Node Verified' },
  { value: 'REVIEW_RECEIVED', label: 'Reputation Node Captured' },
  { value: 'DOMAIN_EXPIRING', label: 'Asset Terminus Adjacency' }
];

const ACTION_OPTIONS = [
  { value: 'CREATE_NOTIFICATION', label: 'Propagate In-App Alert', icon: Bell },
  { value: 'SEND_EMAIL', label: 'Dispatch Corporate Mail', icon: Mail },
  { value: 'SEND_SMS', label: 'Trigger Mobile Handshake', icon: Smartphone },
  { value: 'CREATE_TASK', label: 'Initialize Follow-up Task', icon: ClipboardCheck },
  { value: 'UPDATE_STATUS', label: 'Synchronize Registry Status', icon: RefreshCcw },
  { value: 'CREATE_DOCUMENT', label: 'Synthesize Registry Artifact', icon: FileText }
];

export default function AutomationLab() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: rules, loading } = useQueryMesh<any>('automationRules');

  const [form, setForm] = useState({
    name: '',
    trigger: 'PROJECT_CREATED' as any,
    actions: [{ type: 'CREATE_NOTIFICATION', params: {} }],
    isActive: true
  });

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await stabilizeAutomationRule(user.uid, form);
      if (result.success) {
        toast({ title: "Automation Stabilized", description: "Event-driven orchestration node synchronized." });
        setIsDialogOpen(false);
        setForm({ name: '', trigger: 'PROJECT_CREATED', actions: [{ type: 'CREATE_NOTIFICATION', params: {} }], isActive: true });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const addAction = () => {
    setForm({ ...form, actions: [...form.actions, { type: 'CREATE_NOTIFICATION', params: {} }] });
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Automation Lab
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate event-driven logic nodes and ecosystem dispatches.
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/settings/automation/logs">
            <Button variant="outline" className="gap-2 h-14 rounded-2xl border-primary/20 text-primary">
              <History className="w-5 h-5" /> View Ledger
            </Button>
          </Link>
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-14 rounded-2xl shadow-2xl shadow-primary/30">
            <Zap className="w-5 h-5" /> Initialize Rule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/10">
            <Zap className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{rules.filter(r => r.isActive).length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Logic Nodes</p>
         </Card>
         <Card className="border-none glass-card p-8">
            <Layers className="w-8 h-8 text-accent mb-6" />
            <p className="text-4xl font-black tracking-tighter">{rules.reduce((acc, curr) => acc + (curr.actions?.length || 0), 0)}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Action Propagation Count</p>
         </Card>
         <Card className="border-none glass-card p-8">
            <RefreshCcw className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">Live</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Engine Synchronized</p>
         </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="flex justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : rules.length === 0 ? (
          <EmptyState icon={Zap} title="No Orchestrations" description="The ecosystem is currently running on manual baseline protocols." />
        ) : (
          rules.map((rule: any) => (
            <Card key={rule.id} className="border-none glass-card overflow-hidden group">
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
                           <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors">{rule.name}</h3>
                           <Badge variant="outline" className="font-mono text-[8px] opacity-60 uppercase">{rule.displayId}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                           <span className="flex items-center gap-1.5"><Code className="w-3.5 h-3.5" /> Trigger: {rule.trigger}</span>
                           <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> {rule.actions?.length || 0} Actions</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-6">
                     <div className="flex items-center gap-3 mr-4">
                        <Label className="text-[9px] font-black uppercase opacity-60">Status</Label>
                        <Switch checked={rule.isActive} />
                     </div>
                     <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50 group-hover:bg-primary/5 transition-all"><Edit3 className="w-4 h-4" /></Button>
                  </div>
               </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">Automation Orchestrator</DialogTitle>
            <DialogDescription className="text-lg font-medium">Define event-driven logic nodes for ecosystem stabilization.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Rule Designation (Name)</label>
                <Input placeholder="e.g. Welcome Protocol: Activated Clients" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 text-lg font-bold" />
             </div>

             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">System Trigger Mesh</label>
                <Select value={form.trigger} onValueChange={v => setForm({...form, trigger: v})}>
                   <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                   <SelectContent className="rounded-xl">
                      {TRIGGER_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                   </SelectContent>
                </Select>
             </div>

             <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Action Propagation Mesh</h4>
                   <Button variant="ghost" size="sm" onClick={addAction} className="text-[9px] font-black uppercase tracking-widest gap-2">
                      <Plus className="w-3 h-3" /> Ingest Action
                   </Button>
                </div>
                <div className="space-y-4">
                   {form.actions.map((action, idx) => (
                     <Card key={idx} className="p-6 bg-secondary/5 border-border/50 relative overflow-visible">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="space-y-2">
                              <label className="text-[9px] font-black uppercase tracking-widest opacity-60">Action Logic</label>
                              <Select value={action.type} onValueChange={v => { const a = [...form.actions]; a[idx].type = v as any; setForm({...form, actions: a}); }}>
                                 <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                 <SelectContent>
                                    {ACTION_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                                 </SelectContent>
                              </Select>
                           </div>
                           <div className="flex items-end pb-1 text-[9px] font-bold text-muted-foreground italic">
                              <Info className="w-3 h-3 mr-2" /> Context variables enabled for this action.
                           </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setForm({...form, actions: form.actions.filter((_, i) => i !== idx)})} className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-background border border-border shadow-lg">
                           <X className="w-4 h-4" />
                        </Button>
                     </Card>
                   ))}
                </div>
             </div>

             <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-4">
                <div className="flex items-center gap-3">
                   <ShieldCheck className="w-5 h-5 text-primary" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary">Execution Protocol</p>
                </div>
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed uppercase tracking-wider">
                   Automations are processed in zero-latency server cycles. Forensic logs are generated for every propagation.
                </p>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Abort Mission</Button>
             <Button onClick={handleSave} disabled={isProcessing || !form.name} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-[0.1em]">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Logic Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
