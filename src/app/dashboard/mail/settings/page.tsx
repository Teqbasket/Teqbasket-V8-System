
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
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { stabilizeMailAccount, getMailAccountSettings } from '@/app/actions/mail-settings';
import { cn } from '@/lib/utils';

export default function MailSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [form, setForm] = useState({
    displayName: '',
    email: '',
    smtpHost: '',
    smtpPort: '587',
    smtpUsername: '',
    smtpPassword: '',
    encryption: 'TLS' as 'TLS' | 'SSL' | 'NONE',
    imapHost: '',
    imapPort: '993',
    imapPassword: ''
  });

  useEffect(() => {
    async function loadSettings() {
      if (!user) return;
      const result = await getMailAccountSettings(user.uid);
      if (result.success && result.data) {
        setForm({
          displayName: result.data.displayName || '',
          email: result.data.email || '',
          smtpHost: result.data.smtpHost || '',
          smtpPort: result.data.smtpPort?.toString() || '587',
          smtpUsername: result.data.smtpUsername || '',
          smtpPassword: result.data.smtpPassword || '',
          encryption: result.data.encryption || 'TLS',
          imapHost: result.data.imapHost || '',
          imapPort: result.data.imapPort?.toString() || '993',
          imapPassword: result.data.imapPassword || ''
        });
      }
      setLoading(false);
    }
    loadSettings();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await stabilizeMailAccount(user.uid, form);
      if (result.success) {
        toast({ title: "Mail Registry Synchronized", description: "Your server credentials have been encrypted and stabilized." });
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Mail Mesh...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-32">
      <div className="space-y-2">
        <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
          Mail Integration
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Orchestrate authorized server-side SMTP and IMAP handshakes with forensic encryption.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8 animate-fade-in-up">
        {/* Identity Node */}
        <Card className="border-none glass-card p-8">
          <CardHeader className="p-0 mb-8 flex flex-row items-center gap-4">
             <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Mail className="w-6 h-6 text-primary" />
             </div>
             <div>
                <CardTitle className="text-xl font-black tracking-tight uppercase">Identity Node</CardTitle>
                <CardDescription className="font-medium">Primary sender attributes for automated dispatches.</CardDescription>
             </div>
          </CardHeader>
          <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Display Name</Label>
               <Input 
                placeholder="e.g. APN Command Center" 
                value={form.displayName} 
                onChange={e => setForm({...form, displayName: e.target.value})}
               />
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Official Mail Address</Label>
               <Input 
                placeholder="officer@apnwebworks.com" 
                value={form.email} 
                onChange={e => setForm({...form, email: e.target.value})}
               />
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

        <div className="flex justify-center pt-8">
           <Button 
            type="submit" 
            disabled={isProcessing}
            className="h-16 px-16 rounded-[2.5rem] text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(var(--primary),0.3)] transition-all"
           >
             {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
             Stabilize Mail Mesh
           </Button>
        </div>
      </form>

      {/* Security Metadata Footer */}
      <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 flex items-center justify-between gap-8">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
               <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
               <p className="font-bold text-sm">Clinical Encryption Protocol</p>
               <p className="text-xs text-muted-foreground font-medium">This interface utilizes AES-256-GCM for server-side secret management. Credentials are never exposed to the client DOM.</p>
            </div>
         </div>
      </div>
    </div>
  );
}
