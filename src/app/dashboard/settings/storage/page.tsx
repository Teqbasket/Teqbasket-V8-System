
'use client';

import React, { useState, useEffect } from 'react';
import { 
  HardDrive, 
  ShieldCheck, 
  Loader2, 
  Save, 
  Server, 
  Lock, 
  Globe, 
  Plus, 
  RefreshCcw, 
  Search,
  Database,
  Cloud,
  ChevronRight,
  Settings2,
  Trash2,
  Edit3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useQueryMesh } from '@/hooks/use-db-client';
import { stabilizeStorageAccount } from '@/app/actions/storage-management';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { StatusIndicator } from '@/components/shared/status-indicator';

export default function StorageSettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);

  const { data: accounts, loading } = useQueryMesh<any>('storage_accounts');

  const [form, setForm] = useState({
    id: '',
    type: 'SFTP' as 'SFTP' | 'S3' | 'FTP',
    host: '',
    port: 22,
    username: '',
    password: '',
    bucket: '',
    baseUrl: '',
    isActive: true
  });

  useEffect(() => {
    if (activeAccountId) {
      const active = accounts.find(a => a.id === activeAccountId);
      if (active) {
        setForm({
          id: active.id,
          type: active.type,
          host: active.host || '',
          port: active.port || (active.type === 'SFTP' ? 22 : 21),
          username: active.username || '',
          password: active.password ? '••••••••' : '',
          bucket: active.bucket || '',
          baseUrl: active.baseUrl || '',
          isActive: active.isActive ?? true
        });
      }
    }
  }, [activeAccountId, accounts]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsProcessing(true);
    try {
      const result = await stabilizeStorageAccount(form);
      if (result.success) {
        toast({ title: "Infrastructure Synchronized", description: "Remote storage node stabilized." });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNewNode = () => {
    setActiveAccountId(null);
    setForm({
      id: '',
      type: 'SFTP',
      host: '',
      port: 22,
      username: '',
      password: '',
      bucket: '',
      baseUrl: '',
      isActive: true
    });
  };

  if (loading && accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Resolving Storage Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Storage Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium">
            Orchestrate remote propagation nodes for managed technical assets.
          </p>
        </div>
        <Button onClick={handleNewNode} variant="outline" className="gap-2 h-12 rounded-2xl border-border/50">
           <Plus className="w-4 h-4" /> Initialize Node
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Registry Sidebar */}
        <div className="lg:col-span-1 space-y-6">
           <Card className="border-none glass-card overflow-hidden">
              <CardHeader className="p-6 border-b border-border/30 bg-secondary/5">
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Registry Nodes</p>
              </CardHeader>
              <CardContent className="p-3 space-y-1">
                 {accounts.map((acc) => (
                   <button
                    key={acc.id}
                    onClick={() => setActiveAccountId(acc.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 group",
                      activeAccountId === acc.id ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10"
                    )}
                   >
                     <div className={cn(
                       "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                       activeAccountId === acc.id ? "bg-white/20 border-white/20" : "bg-primary/5 border-primary/10"
                     )}>
                        {acc.type === 'S3' ? <Cloud className="w-5 h-5" /> : <Server className="w-5 h-5" />}
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{acc.host || 'New Node'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className={cn("text-[7px] border-none px-1 h-3.5", activeAccountId === acc.id ? "bg-white/20 text-white" : "bg-primary/10 text-primary")}>
                            {acc.type}
                          </Badge>
                          <StatusIndicator status={acc.isActive ? 'success' : 'pending'} label={acc.isActive ? 'ACTIVE' : 'IDLE'} showDot={false} className="h-3.5" />
                        </div>
                     </div>
                   </button>
                 ))}
                 {accounts.length === 0 && (
                   <p className="p-8 text-center text-[10px] font-black uppercase text-muted-foreground opacity-40">No nodes resolved.</p>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* Configuration core */}
        <form onSubmit={handleSave} className="lg:col-span-3 space-y-8 animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-8">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Propagation Protocol</Label>
                       <Select value={form.type} onValueChange={(v: any) => setForm({...form, type: v, port: v === 'SFTP' ? 22 : 21})}>
                          <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">
                             <SelectItem value="SFTP">SFTP (Secure Shell)</SelectItem>
                             <SelectItem value="S3">S3 Compatible Mesh</SelectItem>
                             <SelectItem value="FTP">FTP (Legacy Insecure)</SelectItem>
                          </SelectContent>
                       </Select>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Host Endpoint</Label>
                       <Input placeholder="storage.entity.com" value={form.host} onChange={e => setForm({...form, host: e.target.value})} className="h-12 rounded-2xl font-bold" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Port</Label>
                          <Input type="number" value={form.port} onChange={e => setForm({...form, port: parseInt(e.target.value) || 22})} className="h-11 rounded-xl" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Status</Label>
                          <div className="flex items-center gap-3 h-11 px-4 bg-secondary/10 rounded-xl border border-border/50">
                             <span className="text-[10px] font-black">ACTIVE</span>
                             <Switch checked={form.isActive} onCheckedChange={c => setForm({...form, isActive: c})} />
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Access Identity (Username)</Label>
                       <Input value={form.username} onChange={e => setForm({...form, username: e.target.value})} className="h-12 rounded-2xl" />
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Access Secret (Password/Key)</Label>
                       <Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="h-12 rounded-2xl bg-primary/[0.02]" />
                       <p className="text-[8px] font-black text-muted-foreground uppercase mt-2 ml-1 italic">Secrets are forensicially encrypted server-side.</p>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Public Base URL</Label>
                       <Input placeholder="https://cdn.entity.com" value={form.baseUrl} onChange={e => setForm({...form, baseUrl: e.target.value})} className="h-12 rounded-2xl" />
                       <p className="text-[8px] font-black text-muted-foreground uppercase mt-2 ml-1 opacity-60">Required for public asset discovery.</p>
                    </div>
                 </div>
              </div>

              <div className="mt-12 pt-8 border-t border-border/20 flex justify-end">
                 <Button type="submit" disabled={isProcessing} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                    Stabilize Storage Node
                 </Button>
              </div>
           </Card>
        </form>
      </div>
    </div>
  );
}
