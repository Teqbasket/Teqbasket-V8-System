
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Send, 
  Plus, 
  Search, 
  Loader2, 
  PieChart, 
  Mail, 
  Users, 
  FileText, 
  MoreVertical, 
  X,
  Target,
  Zap,
  TrendingUp,
  ArrowUpRight,
  Calendar,
  Radio,
  Save,
  Trash2,
  Edit3,
  Mailbox,
  Globe,
  Settings2,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Filter,
  Sparkles,
  Layers,
  Database,
  Monitor,
  Smartphone,
  Eye,
  SendHorizontal,
  Info,
  Clock,
  RefreshCcw,
  BarChart3,
  MousePointer2,
  ShieldAlert,
  Rocket,
  ArrowLeft,
  TriangleAlert,
  ShieldX,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { 
  stabilizeCampaignNode, 
  dispatchCampaignMission, 
  purgeCampaignNode, 
  calculateRecipientCount,
  testCampaignMission,
  validateCampaignReadiness
} from '@/app/actions/newsletter-campaigns';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import type { NewsletterSegment, CampaignStatus, AudienceSelectionType, NewsletterCampaign } from '@/types/domain';
import { where, orderBy } from 'firebase/firestore';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

/**
 * APN Newsletter Campaign Hub - MISSION DISPATCHMESH v7.2
 * Orchestrates high-fidelity technical dispatches with isolated test protocols
 * and clinical batching controls. Integrated with full-cycle intelligence reporting.
 */

const STORAGE_KEY = 'apn_campaign_draft';

export default function CampaignHub() {
  const [activeTab, setActiveTab] = useState('active');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isLaunchConfirmOpen, setIsLaunchConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [audienceReach, setAudienceReach] = useState<number | null>(null);
  const [isCalculatingReach, setIsCalculatingReach] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [testEmail, setTestEmail] = useState('');
  
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const canCreate = hasPermission(APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
  const canSend = hasPermission(APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_SEND);

  // --- REGISTRY HANDSHAKE MESH ---
  const { data: campaigns, loading: loadingCampaigns } = useQueryMesh<NewsletterCampaign>('newsletter_campaigns');
  const { data: templates } = useQueryMesh<any>('newsletterTemplates', [where('isActive', '==', true), where('isDeleted', '==', false)], 100, canCreate);
  const { data: mailboxes } = useQueryMesh<any>('mail_accounts', [where('isDeleted', '==', false)], 100, canCreate);

  const [form, setForm] = useState({
    id: '',
    name: '',
    subject: '',
    previewText: '',
    mailboxId: '',
    templateId: '',
    audience: {
      type: 'ALL' as AudienceSelectionType,
      segment: 'SUBSCRIBER' as NewsletterSegment,
      tags: [] as string[],
      contactEmails: [] as string[],
      source: ''
    },
    scheduledAt: '',
    status: 'DRAFTS' as CampaignStatus,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });

  const [useScheduling, setUseScheduling] = useState(false);

  // --- DRAFT PERSISTENCE SENTINEL ---
  useEffect(() => {
    if (!form.id && isDialogOpen) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setForm(prev => ({ ...prev, ...parsed }));
        } catch (e) {}
      }
    }
  }, [isDialogOpen]);

  useEffect(() => {
    if (isDialogOpen && !form.id) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    }
  }, [form, isDialogOpen]);

  // --- REACH ESTIMATION HANDSHAKE ---
  useEffect(() => {
    if (!isDialogOpen && !isPreviewOpen) return;
    
    const resolveReach = async () => {
      setIsCalculatingReach(true);
      try {
        const count = await calculateRecipientCount(form.audience);
        setAudienceReach(count);
      } catch (e) {
        setAudienceReach(0);
      } finally {
        setIsCalculatingReach(false);
      }
    };

    const timer = setTimeout(resolveReach, 500);
    return () => clearTimeout(timer);
  }, [form.audience, isDialogOpen, isPreviewOpen]);

  const stats = useMemo(() => {
    const completed = campaigns.filter(c => c.status === 'COMPLETED');
    const totalSent = completed.reduce((acc, curr) => acc + (curr.metrics?.sent || 0), 0);
    const totalOpened = completed.reduce((acc, curr) => acc + (curr.metrics?.opened || 0), 0);
    
    return {
      totalSent,
      avgOpenRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
      activeCount: campaigns.filter(c => ['SCHEDULED', 'SENDING', 'DRAFTS'].includes(c.status)).length
    };
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    let list = campaigns;
    if (activeTab === 'active') list = list.filter(c => ['SCHEDULED', 'SENDING', 'DRAFTS'].includes(c.status));
    else if (activeTab === 'completed') list = list.filter(c => c.status === 'COMPLETED');
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.subject?.toLowerCase().includes(q) || 
        c.name?.toLowerCase().includes(q) ||
        c.displayId?.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => {
      const da = a.createdAt?.toDate?.() || new Date(0);
      const db = b.createdAt?.toDate?.() || new Date(0);
      return db.getTime() - da.getTime();
    });
  }, [campaigns, activeTab, searchQuery]);

  const handleOpenDialog = (campaign: any = null) => {
    if (!canCreate) return;
    
    if (campaign) {
      setForm({
        id: campaign.id,
        name: campaign.name || '',
        subject: campaign.subject || '',
        previewText: campaign.previewText || '',
        mailboxId: campaign.mailboxId || '',
        templateId: campaign.templateId || '',
        audience: campaign.audience || { type: 'ALL', segment: 'SUBSCRIBER', tags: [], contactEmails: [], source: '' },
        scheduledAt: campaign.scheduledAt ? format(campaign.scheduledAt.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
        status: campaign.status || 'DRAFTS',
        timezone: campaign.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
      });
      setUseScheduling(!!campaign.scheduledAt);
    } else {
      setForm({
        id: '',
        name: '',
        subject: '',
        previewText: '',
        mailboxId: mailboxes[0]?.id || '',
        templateId: '',
        audience: { type: 'ALL', segment: 'SUBSCRIBER', tags: [], contactEmails: [], source: '' },
        scheduledAt: '',
        status: 'DRAFTS',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      });
      setUseScheduling(false);
    }
    setIsDialogOpen(true);
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t.id === templateId);
    if (template) {
      setForm(prev => ({
        ...prev,
        templateId,
        subject: prev.subject || template.subject,
        previewText: prev.previewText || template.textContent
      }));
      toast({ title: "Blueprint Node Resolved", description: "Subject and preheader synchronized." });
    }
  };

  const handleOpenPreview = (campaign: any) => {
    if (!canSend && !canCreate) return;
    handleOpenDialog(campaign);
    setTestEmail(user?.email || '');
    setIsPreviewOpen(true);
  };

  const handleOpenLaunchConfirm = () => {
    setIsLaunchConfirmOpen(true);
  };

  const handleSendTest = async () => {
    if (!user || !testEmail || isProcessing) return;
    setIsProcessing('test');
    try {
      const result = await testCampaignMission(user.uid, form, testEmail);
      if (result.success) {
        toast({ title: "Test Node Dispatched", description: `Propagation verified to ${testEmail}.` });
      } else {
        toast({ variant: "destructive", title: "Test Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleLaunch = async () => {
    if (!user || !form.id || !canSend) return;
    
    setIsProcessing(form.id);
    try {
      const validation = await validateCampaignReadiness(user.uid, form.id);
      if (!validation.success) {
        toast({ variant: "destructive", title: "Launch Refused", description: validation.error });
        setIsProcessing(null);
        return;
      }

      const result = await dispatchCampaignMission(user.uid, form.id);
      if (result.success) {
        toast({ title: "Mission Successfully Stabilized", description: `Dispatched to ${result.metrics.sent} unique nodes.` });
        setIsPreviewOpen(false);
        setIsLaunchConfirmOpen(false);
      } else {
        toast({ variant: "destructive", title: "Mission Failure", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSave = async () => {
    if (!user || !canCreate) return;
    setIsProcessing('save');
    try {
      const res = await stabilizeCampaignNode(user.uid, {
        ...form,
        scheduledAt: useScheduling ? form.scheduledAt : null
      });
      if (res.success) {
        toast({ title: "Campaign Registry Updated" });
        localStorage.removeItem(STORAGE_KEY);
        setIsDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const activeTemplate = templates.find((t: any) => t.id === form.templateId);
  const activeMailbox = mailboxes.find((m: any) => m.id === form.mailboxId);

  const renderedHtml = useMemo(() => {
    if (!activeTemplate) return '';
    return parseTemplate(activeTemplate.htmlContent, {
      ...getSampleTemplateContext(),
      unsubscribe_url: '#'
    });
  }, [activeTemplate]);

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Campaign Hub</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Orchestrate targeted technical dispatches.</p>
        </div>
        <div className="flex gap-4">
          {canCreate && (
            <Button onClick={() => handleOpenDialog()} className="h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest gap-2">
              <Plus className="w-5 h-5" /> Initialize Mission
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 bg-primary text-primary-foreground shadow-2xl">
           <TrendingUp className="w-8 h-8 mb-6 opacity-80" />
           <p className="text-4xl font-black tracking-tighter">{stats.totalSent.toLocaleString()}</p>
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-2">Dispatched Nodes</p>
        </Card>
        <Card className="border-none glass-card p-8"><PieChart className="w-8 h-8 mb-6 text-primary" /><p className="text-4xl font-black tracking-tighter">{stats.avgOpenRate.toFixed(1)}%</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Avg Open Rate</p></Card>
        <Card className="border-none glass-card p-8"><Zap className="w-8 h-8 mb-6 text-accent" /><p className="text-4xl font-black tracking-tighter">{stats.activeCount}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Missions</p></Card>
        <Card className="border-none glass-card p-8"><ShieldCheck className="w-8 h-8 mb-6 text-green-500" /><p className="text-4xl font-black tracking-tighter">Healthy</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Registry Pulse</p></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
             <TabsTrigger value="active" className="px-8 py-3 rounded-xl font-bold">Planned</TabsTrigger>
             <TabsTrigger value="completed" className="px-8 py-3 rounded-xl font-bold">Archive</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Search missions..." className="pl-12 h-12 rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value="active" className="animate-fade-in-up space-y-12">
          {loadingCampaigns ? (
            <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
          ) : filteredCampaigns.length === 0 ? (
            <EmptyState icon={Radio} title="No Active Missions" description="No planned campaigns found." />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {filteredCampaigns.map((camp: NewsletterCampaign) => (
                <Card key={camp.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 border-l-4 border-transparent hover:border-primary/40">
                  <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                         <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{camp.displayId}</p>
                         <Badge variant="outline" className="text-[7px] uppercase">{camp.status}</Badge>
                      </div>
                      <CardTitle className="text-2xl font-black tracking-tight leading-tight group-hover:text-primary transition-colors">{camp.name || camp.subject}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10 pt-0 space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Audience Mesh</p>
                        <div className="flex items-center gap-2 font-bold text-xs"><Users className="w-3.5 h-3.5 text-primary" /> {camp.audience?.type}</div>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Sender Node</p>
                        <div className="flex items-center gap-2 font-bold text-xs truncate">
                           <Mailbox className="w-3.5 h-3.5 text-accent" /> {mailboxes.find((m: any) => m.id === camp.mailboxId)?.email || 'Unassigned'}
                        </div>
                      </div>
                    </div>
                    <div className="pt-8 border-t border-border/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center border border-border/50"><Calendar className="w-5 h-5" /></div>
                        <div><p className="text-[8px] font-black uppercase text-muted-foreground">Start Terminus</p><p className="text-xs font-bold">{camp.scheduledAt ? format(camp.scheduledAt.toDate(), 'MMM dd, HH:mm') : 'IMMEDIATE'}</p></div>
                      </div>
                      <div className="flex gap-2">
                        {(canSend || canCreate) && (
                          <Button onClick={() => handleOpenPreview(camp)} className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl"><Eye className="w-3.5 h-3.5" /> Compose & Launch</Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(camp)} className="h-10 w-10 rounded-xl border border-border/50"><Edit3 className="w-4 h-4" /></Button>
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
              <Table>
                <TableHeader>
                   <TableRow>
                      <TableHead>Mission Node</TableHead>
                      <TableHead>Sender</TableHead>
                      <TableHead className="text-center">Sent</TableHead>
                      <TableHead className="text-center">Opens</TableHead>
                      <TableHead className="text-center">Clicks</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                   {filteredCampaigns.map((camp: NewsletterCampaign) => {
                     const m = camp.metrics || { sent: 0, opened: 0, clicked: 0 };
                     return (
                       <TableRow key={camp.id} className="group hover:bg-secondary/5 transition-all">
                         <TableCell>
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 border border-green-500/20">
                                  <CheckCircle2 className="w-5 h-5" />
                               </div>
                               <div>
                                  <p className="font-bold text-sm">{camp.name || camp.subject}</p>
                                  <p className="text-[9px] font-mono opacity-40 uppercase">{camp.displayId} • {camp.sentAt ? format(camp.sentAt.toDate(), 'MMM dd, yyyy') : 'Recently'}</p>
                               </div>
                            </div>
                         </TableCell>
                         <TableCell>
                           <p className="text-[10px] font-bold opacity-60 uppercase">{mailboxes.find((m: any) => m.id === camp.mailboxId)?.email || 'System'}</p>
                         </TableCell>
                         <TableCell className="text-center"><Badge variant="outline" className="font-black">{m.sent}</Badge></TableCell>
                         <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                               <span className="text-xs font-black text-primary">{m.opened}</span>
                               <span className="text-[7px] font-black opacity-40 uppercase tracking-tighter">EST. OPENS</span>
                            </div>
                         </TableCell>
                         <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                               <span className="text-xs font-black text-accent">{m.clicked}</span>
                               <span className="text-[7px] font-black opacity-40 uppercase tracking-tighter">CLICKS</span>
                            </div>
                         </TableCell>
                         <td className="text-right">
                            <Link href={`/dashboard/mail/newsletter/campaigns/${camp.id}`}>
                               <Button variant="ghost" size="sm" className="gap-2 text-[9px] font-black uppercase tracking-widest hover:bg-primary hover:text-white rounded-xl">
                                  <BarChart3 className="w-3.5 h-3.5" /> Intelligence
                               </Button>
                            </Link>
                         </td>
                       </TableRow>
                     );
                   })}
                </TableBody>
              </Table>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Mission Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto"><Target className="w-10 h-10 text-primary" /></div>
             <DialogTitle className="text-3xl font-black tracking-tight uppercase">Campaign Architect</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define mission parameters and target audience.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Mission Designation</Label><Input placeholder="e.g. Product Update" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 rounded-xl font-bold" /></div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Dispatch Mailbox (Sender)</Label>
                      <Select value={form.mailboxId} onValueChange={v => setForm({...form, mailboxId: v})}>
                         <SelectTrigger className="rounded-2xl h-12 bg-secondary/10 border-border/50"><SelectValue placeholder="Select Sender Node" /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            {mailboxes.map((m: any) => (
                              <SelectItem key={m.id} value={m.id}>
                                <div className="flex flex-col">
                                   <span className="font-bold">{m.displayName}</span>
                                   <span className="text-[8px] font-black opacity-40 uppercase">{m.email}</span>
                                </div>
                              </SelectItem>
                            ))}
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Blueprint Template</Label>
                      <Select value={form.templateId} onValueChange={handleTemplateSelect}>
                        <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                        <SelectContent className="rounded-xl">{templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary ml-1">Audience Strategy</Label>
                      <Select value={form.audience.type} onValueChange={(v: any) => setForm({...form, audience: { ...form.audience, type: v }})}>
                         <SelectTrigger className="rounded-xl h-12"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl"><SelectItem value="ALL">ALL ELIGIBLE SUBSCRIBERS</SelectItem><SelectItem value="SEGMENT">SPECIFIC SEGMENT</SelectItem><SelectItem value="TAGS">TAG INTERSECTION</SelectItem></SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Subject Narrative</Label><Input placeholder="Official subject line..." value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="h-12 rounded-xl font-black" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-primary ml-1">Preheader (Preview Text)</Label><Input placeholder="Inbox preview snippet..." value={form.previewText} onChange={e => setForm({...form, previewText: e.target.value})} className="h-11 rounded-xl" /></div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null} className="rounded-xl">Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.name || !form.mailboxId} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Mission Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh]">
          <header className="p-8 border-b bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20">
                   <Eye className="w-5 h-5 text-primary" />
                </div>
                <div className="space-y-1">
                   <h2 className="text-xl font-black uppercase tracking-tight">Mission Preview</h2>
                   <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest opacity-60">Handshake Validation Mesh</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                   <button onClick={() => setPreviewDevice('desktop')} className={cn("p-2 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><Monitor className="w-4 h-4" /></button>
                   <button onClick={() => setPreviewDevice('mobile')} className={cn("p-2 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><Smartphone className="w-4 h-4" /></button>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsPreviewOpen(false)} className="rounded-xl h-10 w-10"><X className="w-6 h-6" /></Button>
             </div>
          </header>
          
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
             <div className="flex-1 bg-secondary/20 p-8 md:p-12 overflow-y-auto custom-scrollbar flex justify-center items-start">
                <div className={cn(
                  "bg-white shadow-3xl overflow-hidden transition-all duration-700",
                  previewDevice === 'desktop' ? "w-full max-w-2xl rounded-2xl min-h-[800px]" : "w-[375px] h-[667px] rounded-[3.5rem] border-[12px] border-slate-900"
                )}>
                   {renderedHtml ? (
                     <iframe className="w-full h-full border-none" title="Live Preview" srcDoc={renderedHtml} />
                   ) : (
                     <div className="p-20 text-center space-y-4 opacity-40">
                        <AlertCircle className="w-12 h-12 mx-auto" />
                        <p className="text-xs font-black uppercase tracking-widest">No technical payload resolved</p>
                     </div>
                   )}
                </div>
             </div>

             <div className="w-full lg:w-96 border-l border-border/30 bg-background/40 flex flex-col p-8 space-y-10 shrink-0 overflow-y-auto custom-scrollbar">
                <div className="space-y-8">
                   <div className="space-y-4">
                      <h3 className="text-xs font-black uppercase text-primary flex items-center gap-2"><Send className="w-4 h-4" /> Dispatch Summary</h3>
                      <div className="space-y-3">
                         <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                            <p className="text-[8px] font-black uppercase opacity-40 mb-1">Subject</p>
                            <p className="text-xs font-bold leading-tight">{form.subject || '(Untitled)'}</p>
                         </div>
                         <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                            <p className="text-[8px] font-black uppercase opacity-40 mb-1">Reach Node</p>
                            <p className="text-sm font-black text-primary">{isCalculatingReach ? '---' : `${audienceReach} Identities`}</p>
                         </div>
                         <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50">
                            <p className="text-[8px] font-black uppercase opacity-40 mb-1">Sender Node</p>
                            <p className="text-[10px] font-bold truncate">{activeMailbox?.email || 'System'}</p>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4 pt-6 border-t border-border/10">
                      <h3 className="text-xs font-black uppercase text-accent flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Propagate Test Node</h3>
                      <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed tracking-wider">Verify the technical handshake on a single identity before global propagation.</p>
                      <div className="flex gap-2">
                         <Input 
                          placeholder="Test Email..." 
                          className="h-10 text-xs rounded-xl bg-background"
                          value={testEmail}
                          onChange={e => setTestEmail(e.target.value)}
                         />
                         <Button onClick={handleSendTest} disabled={isProcessing === 'test' || !testEmail} variant="secondary" className="h-10 rounded-xl px-4 font-black uppercase text-[9px] tracking-widest shadow-lg">
                            {isProcessing === 'test' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Send'}
                         </Button>
                      </div>
                   </div>
                </div>

                <div className="mt-auto pt-10 border-t border-border/10">
                   <Button onClick={handleOpenLaunchConfirm} disabled={isProcessing !== null || !form.id} className="w-full h-16 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3">
                      Initialize Global Launch <ChevronRight className="w-4 h-4" />
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Launch Confirmation */}
      <Dialog open={isLaunchConfirmOpen} onOpenChange={setIsLaunchConfirmOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-3xl">
           <DialogHeader className="space-y-6">
              <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <Rocket className="w-12 h-12 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                 <DialogTitle className="text-4xl font-black tracking-tighter uppercase leading-none">Execute Mission?</DialogTitle>
                 <DialogDescription className="text-lg font-medium text-center">Final verification for node {activeTemplate?.displayId || 'NEW'}.</DialogDescription>
              </div>
           </DialogHeader>
           <div className="py-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50 text-left">
                    <p className="text-[9px] font-black uppercase opacity-40 mb-1">Eligible Reach</p>
                    <p className="text-2xl font-black text-primary">{audienceReach}</p>
                 </div>
                 <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50 text-left">
                    <p className="text-[9px] font-black uppercase opacity-40 mb-1">Sender Node</p>
                    <p className="text-[10px] font-bold truncate">{activeMailbox?.email}</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50 text-left">
                    <p className="text-[9px] font-black uppercase opacity-40 mb-1">Narrative Header</p>
                    <p className="text-xs font-bold truncate">{form.subject}</p>
                 </div>
                 
                 <div className="flex items-center gap-3 p-4 bg-orange-500/5 rounded-2xl border border-orange-500/20">
                    <TriangleAlert className="w-5 h-5 text-orange-600 shrink-0" />
                    <p className="text-[9px] font-bold text-orange-800 uppercase tracking-widest leading-relaxed text-left">
                       Zero-Trust Warning: Global propagation is irreversible and strictly gated by recorded newsletter consent.
                    </p>
                 </div>
              </div>
           </div>
           <DialogFooter className="gap-3">
              <Button variant="ghost" onClick={() => setIsLaunchConfirmOpen(false)} className="flex-1 h-14 rounded-xl">Abort</Button>
              <Button onClick={handleLaunch} disabled={isProcessing !== null} className="flex-1 h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl">
                 {isProcessing === form.id ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <SendHorizontal className="w-5 h-5 mr-2" />}
                 Confirm Dispatch
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse">
        {children}
      </table>
    </div>
  );
}

function TableHeader({ children }: { children: React.ReactNode }) {
  return <thead className="bg-secondary/10 border-b border-border/20">{children}</thead>;
}

function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border/10">{children}</tbody>;
}

function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
  return <th className={cn("p-6 text-left text-[10px] font-black uppercase tracking-widest text-muted-foreground", className)}>{children}</th>;
}

function TableRow({ children, key }: { children: React.ReactNode, key?: string }) {
  return <tr className="group hover:bg-secondary/5 transition-all">{children}</tr>;
}

function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
  return <td className={cn("p-6 text-sm font-medium", className)}>{children}</td>;
}

function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("h-px bg-border/20 my-1", className)} />;
}

