'use client';

import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  ShieldCheck, 
  Loader2, 
  Save, 
  Server, 
  ArrowRight, 
  Key, 
  Info,
  CheckCircle2,
  Lock,
  Globe,
  Settings2,
  AlertCircle,
  Briefcase,
  Users,
  ChevronRight,
  Shield,
  Search,
  Plus,
  Zap,
  TriangleAlert,
  Terminal,
  Activity,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeMailAccount, getAuthorizedMailboxes, testMailConnectionAction } from '@/app/actions/mail-settings';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ALL_APN_ROLES } from '@/core/security/permissions';
import { Checkbox } from '@/components/ui/checkbox';

export default function MailSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [mailboxes, setMailboxes] = useState<any[]>([]);
  const [activeMailboxId, setActiveMailboxId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    id: '',
    type: 'PERSONAL' as any,
    category: 'GENERAL' as any,
    displayName: '',
    fromName: '',
    email: '',
    smtpHost: '',
    smtpPort: '587',
    smtpUsername: '',
    smtpPassword: '',
    encryption: 'TLS' as 'TLS' | 'SSL' | 'NONE',
    imapHost: '',
    imapPort: '993',
    imapPassword: '',
    authorizedRoles: [] as string[]
  });

  const loadAll = async () => {
    if (!user) return;
    setLoading(true);
    const result = await getAuthorizedMailboxes(user.uid);
    if (result.success && result.data) {
      setMailboxes(result.data);
      if (result.data.length > 0 && !activeMailboxId) {
        setActiveMailboxId(result.data[0].id);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [user]);

  useEffect(() => {
    if (activeMailboxId) {
      const active = mailboxes.find(m => m.id === activeMailboxId);
      if (active) {
        setForm({
          id: active.id,
          type: active.type || 'PERSONAL',
          category: active.category || 'GENERAL',
          displayName: active.displayName || '',
          fromName: active.fromName || active.displayName || '',
          email: active.email || '',
          smtpHost: active.smtpHost || '',
          smtpPort: active.smtpPort?.toString() || '587',
          smtpUsername: active.smtpUsername || '',
          smtpPassword: active.smtpPassword || '',
          encryption: active.encryption || 'TLS',
          imapHost: active.imapHost || '',
          imapPort: active.imapPort?.toString() || '993',
          imapPassword: active.imapPassword || '',
          authorizedRoles: active.authorizedRoles || []
        });
      }
    }
  }, [activeMailboxId, mailboxes]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeMailAccount(user.uid, form);
      if (result.success) {
        toast({ title: "Mail Registry Synchronized", description: "Your server credentials have been encrypted and stabilized." });
        await loadAll();
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTestConnection = async () => {
    if (!user) return;
    setIsProcessing('test');
    try {
      const result = await testMailConnectionAction(user.uid, form);
      if (result.success) {
        toast({ title: "Handshake Verified", description: result.message });
      } else {
        toast({ variant: "destructive", title: "Handshake Refused", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleNewNode = () => {
    setActiveMailboxId(null);
    setForm({
      id: '',
      type: 'COMPANY',
      category: 'GENERAL',
      displayName: 'New Mailbox Node',
      fromName: '',
      email: '',
      smtpHost: '',
      smtpPort: '587',
      smtpUsername: '',
      smtpPassword: '',
      encryption: 'TLS',
      imapHost: '',
      imapPort: '993',
      imapPassword: '',
      authorizedRoles: []
    });
  };

  const toggleRole = (role: string) => {
    const current = form.authorizedRoles || [];
    const updated = current.includes(role) ? current.filter(r => r !== role) : [...current, role];
    setForm({...form, authorizedRoles: updated});
  };

  if (loading && mailboxes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Mail Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Mail Integration
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Orchestrate multi-context SMTP and IMAP handshakes with forensic encryption.
          </p>
        </div>
        <Button onClick={handleNewNode} variant="outline" className="gap-2 h-12 rounded-2xl shadow-xl">
           <Plus className="w-4 h-4" /> Initialize Mailbox Node
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Mailbox Registry Sidebar */}
        <div className="lg:col-span-1 space-y-6">
           <Card className="border-none glass-card h-fit">
              <CardHeader className="p-6 border-b border-border/30">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                    <Input placeholder="Filter Nodes..." className="pl-8 h-9 text-xs rounded-xl" />
                 </div>
              </CardHeader>
              <CardContent className="p-3 space-y-1">
                 {mailboxes.map((m) => (
                   <button
                    key={m.id}
                    onClick={() => setActiveMailboxId(m.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 group",
                      activeMailboxId === m.id ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "hover:bg-secondary/10"
                    )}
                   >
                     <div className={cn(
                       "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                       activeMailboxId === m.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10"
                     )}>
                        {m.type === 'PERSONAL' ? <Mail className="w-5 h-5" /> : m.type === 'COMPANY' ? <Briefcase className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{m.displayName || m.email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className={cn("text-[7px] border-none px-1 h-3.5", activeMailboxId === m.id ? "bg-white/20 text-white" : "bg-primary/10 text-primary")}>
                            {m.category}
                          </Badge>
                          <span className={cn("text-[9px] font-medium opacity-60 truncate", activeMailboxId === m.id ? "text-white" : "")}>{m.email}</span>
                        </div>
                     </div>
                   </button>
                 ))}
                 {mailboxes.length === 0 && (
                   <p className="p-8 text-center text-[10px] font-black uppercase text-muted-foreground opacity-40">No nodes resolved.</p>
                 )}
              </CardContent>
           </Card>

           <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/50 space-y-4">
              <div className="flex items-center gap-3">
                 <Shield className="w-4 h-4 text-primary" />
                 <p className="text-[10px] font-black uppercase tracking-widest">Access Protocol</p>
              </div>
              <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                Shared mailboxes allow multiple identity nodes to participate in operational communication through a unified corporate context.
              </p>
           </div>
        </div>

        {/* Configuration Core */}
        <div className="lg:col-span-3 space-y-8 animate-fade-in-up">
          <Card className="border-none glass-card p-8">
            <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
               <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <Settings2 className="w-6 h-6 text-primary" />
               </div>
               <div>
                  <CardTitle className="text-xl font-black tracking-tight uppercase">Node Parameters</CardTitle>
                  <CardDescription className="font-medium">Define context and type for this communication gateway.</CardDescription>
               </div>
            </CardHeader>
            <CardContent className="p-0 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Account Name (Internal)</Label>
                 <Input 
                  placeholder="e.g. Sales Registry" 
                  value={form.displayName} 
                  onChange={e => setForm({...form, displayName: e.target.value})}
                 />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mailbox Type</Label>
                 <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v})}>
                    <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                       <SelectItem value="PERSONAL">Personal Officer</SelectItem>
                       <SelectItem value="COMPANY">Company System</SelectItem>
                       <SelectItem value="SHARED">Shared Resource</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Execution Category</Label>
                 <Select value={form.category} onValueChange={(v: any) => setForm({...form, category: v})}>
                    <SelectTrigger className="rounded-2xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                       <SelectItem value="CEO">Chief Executive</SelectItem>
                       <SelectItem value="CTO">Chief Technical</SelectItem>
                       <SelectItem value="CFO">Chief Financial</SelectItem>
                       <SelectItem value="COO">Chief Operational</SelectItem>
                       <SelectItem value="INFO">General Info</SelectItem>
                       <SelectItem value="SUPPORT">Technical Support</SelectItem>
                       <SelectItem value="SALES">Sales Pipeline</SelectItem>
                       <SelectItem value="GENERAL">General Office</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none glass-card p-8">
            <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
               <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <Mail className="w-6 h-6 text-primary" />
               </div>
               <div>
                  <CardTitle className="text-xl font-black tracking-tight uppercase">Identity Propagation</CardTitle>
                  <CardDescription className="font-medium">Primary sender attributes for automated dispatches.</CardDescription>
               </div>
            </CardHeader>
            <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Corporate Mail Address</Label>
                  <Input 
                   placeholder="officer@apnwebworks.com" 
                   value={form.email} 
                   onChange={e => setForm({...form, email: e.target.value})}
                  />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Public Sender Name (From)</Label>
                  <Input 
                   placeholder="e.g. APN WebWorks Support" 
                   value={form.fromName} 
                   onChange={e => setForm({...form, fromName: e.target.value})}
                  />
               </div>
            </CardContent>
          </Card>

          {/* Access Mesh Management */}
          <Card className="border-none glass-card p-8">
            <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
               <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center border border-accent/20">
                  <ShieldCheck className="w-6 h-6 text-accent" />
               </div>
               <div>
                  <CardTitle className="text-xl font-black tracking-tight uppercase">Access Mesh Protocol</CardTitle>
                  <CardDescription className="font-medium">Define which identity roles can resolve this communication node.</CardDescription>
               </div>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {ALL_APN_ROLES.map(role => (
                    <div 
                      key={role} 
                      onClick={() => toggleRole(role)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3",
                        form.authorizedRoles?.includes(role) ? "bg-primary/5 border-primary" : "bg-secondary/5 border-transparent hover:border-primary/20"
                      )}
                    >
                      <Checkbox checked={form.authorizedRoles?.includes(role)} onCheckedChange={() => toggleRole(role)} />
                      <span className="text-[9px] font-black uppercase tracking-widest">{role.replace('_', ' ')}</span>
                    </div>
                  ))}
               </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* SMTP Mesh */}
            <Card className="border-none glass-card p-8 flex flex-col h-full">
              <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
                 <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                    <Server className="w-6 h-6 text-primary" />
                 </div>
                 <div>
                    <CardTitle className="text-xl font-black tracking-tight uppercase">SMTP Dispatch</CardTitle>
                    <CardDescription className="font-medium">Outbound propagation parameters.</CardDescription>
                 </div>
              </CardHeader>
              <CardContent className="p-0 space-y-6 flex-1">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Host Gateway</Label>
                   <Input placeholder="smtp.provider.com" value={form.smtpHost} onChange={e => setForm({...form, smtpHost: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Port</Label>
                      <Input placeholder="587" value={form.smtpPort} onChange={e => setForm({...form, smtpPort: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Encryption</Label>
                      <Select value={form.encryption} onValueChange={(v: any) => setForm({...form, encryption: v})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent>
                            <SelectItem value="TLS">STARTTLS</SelectItem>
                            <SelectItem value="SSL">SSL/TLS</SelectItem>
                            <SelectItem value="NONE">None (Restricted)</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Username</Label>
                   <Input placeholder="officer-login" value={form.smtpUsername} onChange={e => setForm({...form, smtpUsername: e.target.value})} />
                </div>
                <div className="space-y-2 relative">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                     <Lock className="w-3 h-3" /> Access Secret
                   </Label>
                   <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={form.smtpPassword} 
                    onChange={e => setForm({...form, smtpPassword: e.target.value})}
                    className="bg-primary/[0.02]"
                   />
                   <p className="text-[8px] font-bold text-muted-foreground uppercase mt-2 ml-1 italic">Secrets are encrypted server-side and never returned.</p>
                </div>
              </CardContent>
            </Card>

            {/* IMAP Mesh */}
            <Card className="border-none glass-card p-8 flex flex-col h-full">
              <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
                 <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center border border-accent/20">
                    <Globe className="w-6 h-6 text-accent" />
                 </div>
                 <div>
                    <CardTitle className="text-xl font-black tracking-tight uppercase">IMAP Ingestion</CardTitle>
                    <CardDescription className="font-medium">Inbound monitoring and response sync.</CardDescription>
                 </div>
              </CardHeader>
              <CardContent className="p-0 space-y-6 flex-1">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">IMAP Host</Label>
                   <Input placeholder="imap.provider.com" value={form.imapHost} onChange={e => setForm({...form, imapHost: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">IMAP Port</Label>
                   <Input placeholder="993" value={form.imapPort} onChange={e => setForm({...form, imapPort: e.target.value})} />
                </div>
                <div className="space-y-2 pt-6">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1 flex items-center gap-2">
                     <Lock className="w-3 h-3" /> Ingestion Secret
                   </Label>
                   <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={form.imapPassword} 
                    onChange={e => setForm({...form, imapPassword: e.target.value})}
                    className="bg-primary/[0.02]"
                   />
                </div>

                <div className="mt-8 p-6 bg-secondary/10 rounded-3xl border border-border/50 flex gap-4">
                  <AlertCircle className="w-6 h-6 text-muted-foreground shrink-0" />
                  <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed tracking-widest">
                    IMAP sync is used for forensic threading of client responses directly into CRM nodes.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8">
             <Button 
              variant="outline"
              disabled={isProcessing !== null}
              onClick={handleTestConnection}
              className="h-16 px-12 rounded-[2.5rem] text-xs font-black uppercase tracking-widest gap-3"
             >
               {isProcessing === 'test' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5 text-primary" />}
               Test Connection Handshake
             </Button>

             <Button 
              disabled={isProcessing !== null}
              onClick={handleSave}
              className="h-16 px-16 rounded-[2.5rem] text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(var(--primary),0.3)] transition-all"
             >
               {isProcessing === 'save' ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
               Stabilize Active Context
             </Button>
          </div>
        </div>
      </div>

      {/* Security Metadata Footer */}
      <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex items-center justify-between gap-8">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
               <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
               <p className="font-bold text-sm">Clinical Encryption Protocol</p>
               <p className="text-xs text-muted-foreground font-medium">This interface utilizes AES-256-GCM for server-side secret management. Access rights are determined by role and explicit UID mapping.</p>
            </div>
         </div>
      </div>
    </div>
  );
}

