
'use client';

import React, { useState, useMemo } from 'react';
import { 
  Send, 
  Plus, 
  Search, 
  Filter, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  History, 
  BarChart3, 
  Mail, 
  Users, 
  FileText, 
  MoreVertical, 
  Play, 
  Pause, 
  X,
  Target,
  Zap,
  TrendingUp,
  TrendingDown,
  PieChart,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Layers,
  Inbox,
  Radio,
  Settings2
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
import { stabilizeCampaignNode, updateCampaignStatus, purgeCampaignNode } from '@/app/actions/newsletter-campaigns';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import type { NewsletterSegment, CampaignStatus } from '@/types/domain';

export default function CampaignHub() {
  const [activeTab, setActiveTab] = useState('active');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  const { user } = useUser();
  const { toast } = useToast();

  const { data: campaigns, loading: loadingCampaigns } = useQueryMesh<any>('newsletter_campaigns');
  const { data: templates } = useQueryMesh<any>('newsletterTemplates');
  const { data: mailboxes } = useQueryMesh<any>('mail_accounts');

  const [form, setForm] = useState({
    subject: '',
    mailboxId: '',
    segment: 'SUBSCRIBER' as NewsletterSegment,
    templateId: '',
    scheduledAt: '',
  });

  const stats = useMemo(() => {
    const completed = campaigns.filter(c => c.status === 'COMPLETED');
    const totalSent = completed.reduce((acc, curr) => acc + (curr.metrics?.sent || 0), 0);
    const totalOpened = completed.reduce((acc, curr) => acc + (curr.metrics?.opened || 0), 0);
    const totalClicked = completed.reduce((acc, curr) => acc + (curr.metrics?.clicked || 0), 0);
    
    return {
      activeCount: campaigns.filter(c => ['SCHEDULED', 'SENDING'].includes(c.status)).length,
      totalSent,
      avgOpenRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
      avgClickRate: totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0
    };
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    let list = campaigns;
    if (activeTab === 'active') list = list.filter(c => ['SCHEDULED', 'SENDING', 'DRAFTS'].includes(c.status));
    else if (activeTab === 'completed') list = list.filter(c => c.status === 'COMPLETED');
    
    if (searchQuery) {
      list = list.filter(c => c.subject.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return list;
  }, [campaigns, activeTab, searchQuery]);

  const handleLaunch = async (id: string) => {
    setIsProcessing(id);
    try {
      // Simulate launch cycle
      const res = await updateCampaignStatus(user!.uid, id, 'SENDING');
      if (res.success) {
        toast({ title: "Mission Dispatched", description: "Campaign propagation initialized." });
        // Simulate immediate completion for prototype
        setTimeout(() => {
          updateCampaignStatus(user!.uid, id, 'COMPLETED');
        }, 2000);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const res = await stabilizeCampaignNode(user.uid, form);
      if (res.success) {
        toast({ title: "Campaign Stabilized", description: "New dispatch node added to registry." });
        setIsDialogOpen(false);
        setForm({ subject: '', mailboxId: '', segment: 'SUBSCRIBER', templateId: '', scheduledAt: '' });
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
            Campaign Mesh
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Orchestrate large-scale corporate dispatches and track propagation metrics.
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2 h-14 px-10 rounded-[2rem] shadow-2xl shadow-primary/30">
          <Plus className="w-5 h-5" /> Initialize Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
           <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
           <p className="text-4xl font-black tracking-tighter leading-none">{stats.totalSent.toLocaleString()}</p>
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Total Node Propagation</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <PieChart className="w-8 h-8 mb-6 text-primary" />
           <p className="text-4xl font-black tracking-tighter leading-none">{stats.avgOpenRate.toFixed(1)}%</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Avg Open Rate</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Zap className="w-8 h-8 mb-6 text-accent" />
           <p className="text-4xl font-black tracking-tighter leading-none">{stats.avgClickRate.toFixed(1)}%</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Avg CTR Mesh</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Radio className="w-8 h-8 mb-6 text-orange-500" />
           <p className="text-4xl font-black tracking-tighter leading-none">{stats.activeCount}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Dispatches</p>
        </Card>
      </div>

      <Tabs defaultValue="active" onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
             <TabsTrigger value="active" className="px-8 py-3 rounded-xl font-bold">Planned Dispatches</TabsTrigger>
             <TabsTrigger value="completed" className="px-8 py-3 rounded-xl font-bold">Mission Archive</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Query Campaign Registry..." className="pl-12 h-12" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value={activeTab} className="animate-fade-in-up">
           {loadingCampaigns ? (
             <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
           ) : filteredCampaigns.length === 0 ? (
             <EmptyState icon={Radio} title="No Active Missions" description="No planned newsletter campaigns are currently synchronizing." />
           ) : (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {filteredCampaigns.map((camp: any) => (
                 <Card key={camp.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500">
                    <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                       <div className="space-y-2 flex-1">
                          <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{camp.displayId}</p>
                          <CardTitle className="text-2xl font-black tracking-tight leading-tight group-hover:text-primary transition-colors">{camp.subject}</CardTitle>
                       </div>
                       <StatusIndicator status={camp.status === 'SENDING' ? 'info' : 'pending'} label={camp.status} />
                    </CardHeader>
                    <CardContent className="p-10 pt-0 space-y-8">
                       <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-1.5">
                             <p className="text-[10px] font-black uppercase text-muted-foreground">Target Segment</p>
                             <div className="flex items-center gap-2 font-bold text-sm">
                                <Users className="w-4 h-4 text-primary" /> {camp.segment?.replace('_', ' ')}
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <p className="text-[10px] font-black uppercase text-muted-foreground">Template Blueprint</p>
                             <div className="flex items-center gap-2 font-bold text-sm">
                                <FileText className="w-4 h-4 text-accent" /> {templates.find((t: any) => t.id === camp.templateId)?.name || 'Standard'}
                             </div>
                          </div>
                       </div>

                       <div className="pt-8 border-t border-border/20 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center border border-border/50">
                                <Calendar className="w-5 h-5 text-muted-foreground" />
                             </div>
                             <div>
                                <p className="text-[9px] font-black uppercase text-muted-foreground">Scheduled Window</p>
                                <p className="text-xs font-bold">{camp.scheduledAt ? format(new Date(camp.scheduledAt), 'MMM dd, HH:mm') : 'IMMEDIATE DISPATCH'}</p>
                             </div>
                          </div>
                          <div className="flex gap-2">
                             {camp.status === 'DRAFT' && (
                               <Button 
                                onClick={() => handleLaunch(camp.id)} 
                                disabled={isProcessing === camp.id}
                                className="h-11 px-8 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl bg-primary"
                               >
                                 {isProcessing === camp.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                 Initialize Dispatch
                               </Button>
                             )}
                             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl border border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                          </div>
                       </div>
                    </CardContent>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        <TabsContent value="completed" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
             <table className="w-full text-left">
                <thead className="bg-secondary/5 border-b border-border/30">
                   <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Campaign Identity</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Propagation Result</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Engagement %</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                   {filteredCampaigns.map((camp: any) => (
                     <tr key={camp.id} className="group hover:bg-secondary/5 transition-all">
                        <td className="p-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 text-green-500">
                                 <CheckCircle2 className="w-5 h-5" />
                              </div>
                              <div>
                                 <p className="font-bold text-sm group-hover:text-primary transition-colors">{camp.subject}</p>
                                 <p className="text-[10px] font-mono text-muted-foreground mt-1">SENT {camp.sentAt ? format(camp.sentAt.toDate(), 'MMM dd, yyyy') : 'N/A'}</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-6">
                           <div className="space-y-1">
                              <p className="text-sm font-black">{camp.metrics?.sent || 0}</p>
                              <p className="text-[9px] font-black uppercase text-muted-foreground">Nodes Reached</p>
                           </div>
                        </td>
                        <td className="p-6">
                           <div className="flex items-center gap-6">
                              <div className="space-y-1">
                                 <p className="text-sm font-black text-primary">
                                    {camp.metrics?.sent > 0 ? ((camp.metrics.opened / camp.metrics.sent) * 100).toFixed(1) : 0}%
                                 </p>
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">Open</p>
                              </div>
                              <div className="space-y-1">
                                 <p className="text-sm font-black text-accent">
                                    {camp.metrics?.opened > 0 ? ((camp.metrics.clicked / camp.metrics.opened) * 100).toFixed(1) : 0}%
                                 </p>
                                 <p className="text-[9px] font-black uppercase text-muted-foreground">CTR</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-6 text-right">
                           <Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button>
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Initiation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Radio className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight">Campaign Initiation</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate a new high-fidelity dispatch mission for the APN mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Dispatch Subject</label>
                <Input 
                  placeholder="e.g. Q1 Infrastructure Intelligence" 
                  value={form.subject} 
                  onChange={e => setForm({...form, subject: e.target.value})}
                />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Sending Mailbox Node</label>
                   <Select value={form.mailboxId} onValueChange={v => setForm({...form, mailboxId: v})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue placeholder="Select Identity" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {mailboxes.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.displayName || m.email}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Segment Mesh</label>
                   <Select value={form.segment} onValueChange={(v: any) => setForm({...form, segment: v})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         <SelectItem value="SUBSCRIBER">SUBSCRIBERS</SelectItem>
                         <SelectItem value="LEAD">PIPELINE LEADS</SelectItem>
                         <SelectItem value="ACTIVE_CLIENT">ACTIVE CLIENTS</SelectItem>
                         <SelectItem value="PREVIOUS_CLIENT">PREVIOUS CLIENTS</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">HTML Blueprint</label>
                   <Select value={form.templateId} onValueChange={v => setForm({...form, templateId: v})}>
                      <SelectTrigger className="rounded-2xl h-12">
                         <SelectValue placeholder="Select Blueprint" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                         {templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Schedule Propagation (Optional)</label>
                   <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm({...form, scheduledAt: e.target.value})} className="h-12 rounded-2xl" />
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort Mission</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.subject || !form.mailboxId || !form.templateId} className="px-12 shadow-2xl">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ShieldCheck className="w-4 h-4 mr-2" />}
                Stabilize Campaign
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
