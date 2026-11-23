'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Send, 
  Plus, 
  Search, 
  Loader2, 
  CheckCircle2, 
  PieChart, 
  Mail, 
  Users, 
  FileText, 
  MoreVertical, 
  Play, 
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
  Tags,
  Layout,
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
  UserMinus,
  Frown,
  User,
  Activity,
  RotateCcw,
  TriangleAlert,
  ShieldX,
  Rocket
} from 'lucide-react';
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
  processScheduledCampaigns,
  validateCampaignReadiness
} from '@/app/actions/newsletter-campaigns';
import { parseTemplate, getSampleTemplateContext } from '@/lib/template-parser';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format, isBefore, startOfMinute } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import type { NewsletterSegment, CampaignStatus, AudienceSelectionType, AudienceConfig, NewsletterCampaign } from '@/types/domain';
import { where, orderBy } from 'firebase/firestore';

export default function CampaignHub() {
  const [activeTab, setActiveTab] = useState('active');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isLaunchConfirmOpen, setIsLaunchConfirmOpen] = useState(false);
  const [selectedAnalyticsCampaign, setSelectedAnalyticsCampaign] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [audienceReach, setAudienceReach] = useState<number | null>(null);
  const [isCalculatingReach, setIsCalculatingReach] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [testEmail, setTestEmail] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const canCreate = hasPermission(APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_CREATE);
  const canSend = hasPermission(APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_SEND);
  const canViewAnalytics = hasPermission(APN_PERMISSIONS.NEWSLETTER_CAMPAIGNS_ANALYTICS);

  const { data: campaigns, loading: loadingCampaigns } = useQueryMesh<NewsletterCampaign>('newsletter_campaigns');
  const { data: templates } = useQueryMesh<any>('newsletterTemplates', [where('isActive', '==', true)], 100, canCreate);
  const { data: mailboxes } = useQueryMesh<any>('mail_accounts', [where('isDeleted', '==', false)], 100, canCreate);
  const { data: contacts } = useQueryMesh<any>('newsletter_contacts', [where('status', '==', 'active')], 100, canCreate);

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

  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    contacts.forEach(c => {
      if (Array.isArray(c.tags)) {
        c.tags.forEach((t: string) => tags.add(t));
      }
    });
    return Array.from(tags).sort();
  }, [contacts]);

  const availableSources = useMemo(() => {
    const sources = new Set<string>();
    contacts.forEach(c => {
      if (c.source) sources.add(c.source);
    });
    return Array.from(sources).sort();
  }, [contacts]);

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
    const totalClicked = completed.reduce((acc, curr) => acc + (curr.metrics?.clicked || 0), 0);
    const totalUnsubs = completed.reduce((acc, curr) => acc + (curr.metrics?.unsubscribed || 0), 0);
    const totalComplaints = completed.reduce((acc, curr) => acc + (curr.metrics?.complaints || 0), 0);
    
    return {
      activeCount: campaigns.filter(c => ['SCHEDULED', 'SENDING', 'DRAFTS'].includes(c.status)).length,
      totalSent,
      avgOpenRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
      avgClickRate: totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0,
      totalUnsubs,
      totalComplaints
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

  const handleSyncKernel = async () => {
    if (!user || !canSend) return;
    setIsSyncing(true);
    try {
      const res = await processScheduledCampaigns(user.uid);
      if (res.success) {
        toast({ title: "Campaign Mesh Synchronized", description: `${res.count} missions propagated.` });
      }
    } finally {
      setIsSyncing(false);
    }
  };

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

  const handleOpenPreview = (campaign: any) => {
    if (!canSend && !canCreate) return;
    handleOpenDialog(campaign);
    setTestEmail(user?.email || '');
    setIsPreviewOpen(true);
  };

  const handleOpenAnalytics = (campaign: any) => {
    if (!canViewAnalytics) return;
    setSelectedAnalyticsCampaign(campaign);
    setIsAnalyticsOpen(true);
  };

  const handleOpenLaunchConfirm = () => {
    if (!canSend) return;
    setIsLaunchConfirmOpen(true);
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

      if (useScheduling && form.scheduledAt) {
        const date = new Date(form.scheduledAt);
        if (isBefore(date, startOfMinute(new Date()))) {
           toast({ variant: "destructive", title: "Temporal Paradox", description: "Missions cannot be scheduled in the past." });
           setIsProcessing(null);
           return;
        }
        
        await stabilizeCampaignNode(user.uid, { ...form, status: 'SCHEDULED' });
        toast({ title: "Mission Scheduled", description: `Dispatched aligned to ${form.scheduledAt}.` });
        setIsPreviewOpen(false);
        setIsLaunchConfirmOpen(false);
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

  const handleTestDispatch = async () => {
    if (!user || !testEmail || !canCreate) return;
    setIsProcessing('test');
    try {
      const result = await testCampaignMission(user.uid, form, testEmail);
      if (result.success) {
        toast({ title: "Test Dispatched", description: `Handshake propagated to ${testEmail}.` });
      } else {
        toast({ variant: "destructive", title: "Test Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSave = async () => {
    if (!user || !canCreate) return;

    if (useScheduling && form.scheduledAt) {
      const date = new Date(form.scheduledAt);
      if (isBefore(date, startOfMinute(new Date()))) {
        toast({ variant: "destructive", title: "Temporal Paradox", description: "Missions cannot be scheduled in the past." });
        return;
      }
    }

    setIsProcessing('save');
    try {
      const res = await stabilizeCampaignNode(user.uid, {
        ...form,
        scheduledAt: useScheduling ? form.scheduledAt : null
      });
      if (res.success) {
        toast({ title: "Campaign Registry Updated" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Sync Failed", description: res.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!canCreate) return;
    if (!confirm('Execute clinical removal of this campaign?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeCampaignNode(user!.uid, id);
      if (result.success) toast({ title: "Campaign Node Purged" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleTemplateSelect = (id: string) => {
    const template = templates.find((t: any) => t.id === id);
    if (template) {
      setForm(prev => ({ 
        ...prev, 
        templateId: id, 
        subject: prev.subject || template.subject,
        previewText: prev.previewText || template.textContent || ''
      }));
    } else {
      setForm(prev => ({ ...prev, templateId: id }));
    }
  };

  const toggleAudienceTag = (tag: string) => {
    const current = form.audience.tags || [];
    const updated = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
    setForm({ ...form, audience: { ...form.audience, tags: updated } });
  };

  const toggleIndividualContact = (email: string) => {
    const current = form.audience.contactEmails || [];
    const updated = current.includes(email) ? current.filter(e => e !== email) : [...current, email];
    setForm({ ...form, audience: { ...form.audience, contactEmails: updated } });
  };

  const activeTemplate = templates.find((t: any) => t.id === form.templateId);
  const activeMailbox = mailboxes.find((m: any) => m.id === form.mailboxId);

  const renderedHtml = useMemo(() => {
    if (!activeTemplate) return '';
    return parseTemplate(activeTemplate.htmlContent, {
      ...getSampleTemplateContext(),
      unsubscribe_url: 'https://www.apnwebworks.ca/unsubscribe/node'
    });
  }, [activeTemplate]);

  if (!permissionsLoaded) return <div className="flex justify-center py-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;

  if (!canCreate && !canViewAnalytics) {
     return <EmptyState icon={ShieldX} title="Access Denied" description="Your identity node lacks permission to access the Campaign Hub." />;
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Campaign Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate targeted corporate dispatches with granular audience selection.
          </p>
        </div>
        <div className="flex gap-4">
          {canSend && (
            <Button variant="outline" onClick={handleSyncKernel} disabled={isSyncing} className="gap-2 h-14 px-6 rounded-[2rem] border-primary/20 text-primary">
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCcw className="w-4 h-4" />}
              Sync Scheduled Mesh
            </Button>
          )}
          {canCreate && (
            <Button onClick={() => handleOpenDialog()} className="gap-2 h-14 px-10 rounded-[2rem] shadow-2xl bg-primary text-white font-black uppercase text-xs tracking-widest">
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
        <Card className="border-none glass-card p-8">
           <PieChart className="w-8 h-8 mb-6 text-primary" />
           <p className="text-4xl font-black tracking-tighter">{stats.avgOpenRate.toFixed(1)}%</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Avg Open Rate</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <MousePointer2 className="w-8 h-8 mb-6 text-accent" />
           <p className="text-4xl font-black tracking-tighter">{stats.avgClickRate.toFixed(1)}%</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Avg Click Engagement</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <UserMinus className="w-8 h-8 mb-6 text-orange-500" />
           <p className="text-4xl font-black tracking-tighter">{stats.totalUnsubs.toLocaleString()}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Unsubscribes</p>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto">
             <TabsTrigger value="active" className="px-8 py-3 rounded-xl font-bold">Planned</TabsTrigger>
             <TabsTrigger value="completed" className="px-8 py-3 rounded-xl font-bold">Archive & History</TabsTrigger>
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Query Mission Registry..." className="pl-12 h-12 rounded-xl" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value="active" className="animate-fade-in-up space-y-12">
          {loadingCampaigns ? (
            <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
          ) : filteredCampaigns.length === 0 ? (
            <EmptyState icon={Radio} title="No Active Missions" description="No planned newsletter campaigns found." />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {filteredCampaigns.map((camp: NewsletterCampaign) => (
                <Card key={camp.id} className="border-none glass-card group hover:scale-[1.01] transition-all duration-500 border-l-4 border-transparent hover:border-primary/40">
                  <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                         <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{camp.displayId}</p>
                         <Badge variant="outline" className={cn("text-[7px] border-border/50 uppercase", camp.status === 'SCHEDULED' && "border-primary/40 text-primary")}>
                           {camp.status}
                         </Badge>
                      </div>
                      <CardTitle className="text-2xl font-black tracking-tight leading-tight group-hover:text-primary transition-colors">
                        {camp.name || camp.subject}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-10 pt-0 space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Audience Mesh</p>
                        <div className="flex items-center gap-2 font-bold text-xs">
                          <Users className="w-3.5 h-3.5 text-primary" /> {camp.audience?.type} 
                          {camp.audience?.segment && <span className="opacity-40">• {camp.audience.segment}</span>}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Blueprint Node</p>
                        <div className="flex items-center gap-2 font-bold text-xs truncate">
                          <FileText className="w-3.5 h-3.5 text-accent" /> {templates.find((t: any) => t.id === camp.templateId)?.name || 'Resolving...'}
                        </div>
                      </div>
                    </div>

                    <div className="pt-8 border-t border-border/10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center border border-border/50", camp.status === 'SCHEDULED' && "bg-primary/10 border-primary/20 text-primary")}>
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[8px] font-black uppercase text-muted-foreground">Propagation Terminus</p>
                          <p className="text-xs font-bold">{camp.scheduledAt ? format(camp.scheduledAt.toDate(), 'MMM dd, HH:mm') : 'IMMEDIATE'}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {(camp.status === 'DRAFTS' || camp.status === 'SCHEDULED' || (camp.metrics?.failed > 0)) && (canSend || canCreate) && (
                          <Button 
                            onClick={() => handleOpenPreview(camp)} 
                            disabled={isProcessing === camp.id}
                            className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest shadow-xl bg-primary text-white"
                          >
                            {camp.metrics?.failed > 0 ? <RotateCcw className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {camp.metrics?.failed > 0 ? 'Retry Mission' : 'Preview & Launch'}
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl border border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 glass-card p-2 rounded-xl">
                            {canCreate && <DropdownMenuItem onClick={() => handleOpenDialog(camp)} className="font-bold gap-3 rounded-lg"><Edit3 className="w-4 h-4" /> Edit Mission</DropdownMenuItem>}
                            {canCreate && <DropdownMenuItem onClick={() => handlePurge(camp.id)} className="text-destructive font-bold gap-3 rounded-lg"><Trash2 className="w-4 h-4" /> Purge</DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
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
             <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left min-w-[1200px]">
                  <thead className="bg-secondary/5 border-b border-border/30">
                    <tr>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mission Node / ID</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Audience Mesh</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sender Node</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Author Identity</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sent Terminus</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Nodes</th>
                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Delivery Summary</th>
                        <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {filteredCampaigns.map((camp: NewsletterCampaign) => {
                      const mailbox = mailboxes.find((m: any) => m.id === camp.mailboxId);
                      const totalPotential = (camp.metrics?.sent || 0) + (camp.metrics?.failed || 0);
                      const successRate = totalPotential > 0 
                        ? ((camp.metrics.sent / totalPotential) * 100).toFixed(1)
                        : "0.0";

                      return (
                        <tr key={camp.id} className="group hover:bg-secondary/5 transition-all">
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-10 h-10 rounded-xl flex items-center justify-center border transition-transform",
                                  camp.metrics?.failed > 0 ? "bg-orange-500/10 border-orange-500/20 text-orange-500" : "bg-green-500/10 border-green-500/20 text-green-500"
                                )}>
                                  {camp.metrics?.failed > 0 ? <TriangleAlert className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-sm group-hover:text-primary transition-colors truncate max-w-[200px]">{camp.name || camp.subject}</p>
                                  <p className="text-[9px] font-mono text-muted-foreground mt-1 uppercase">{camp.displayId}</p>
                                </div>
                            </div>
                          </td>
                          <td className="p-6">
                            <div className="space-y-1">
                                <Badge variant="secondary" className="text-[8px] font-black uppercase">{camp.audience?.type}</Badge>
                                {camp.audience?.segment && <p className="text-[8px] font-bold text-muted-foreground ml-1 uppercase">{camp.audience.segment}</p>}
                            </div>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                                <Mailbox className="w-3.5 h-3.5 text-primary/40" />
                                <span className="text-[10px] font-bold truncate max-w-[120px]">{mailbox?.displayName || mailbox?.email || 'System'}</span>
                            </div>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-muted-foreground/40" />
                                <span className="text-[10px] font-bold truncate max-w-[150px]">{camp.createdByEmail || 'Kernel'}</span>
                            </div>
                          </td>
                          <td className="p-6">
                            <p className="text-[10px] font-black uppercase text-muted-foreground">
                                {camp.sentAt ? format(camp.sentAt.toDate(), 'MMM dd, HH:mm') : 'N/A'}
                            </p>
                          </td>
                          <td className="p-6 text-center">
                            <span className="text-xs font-black text-foreground">{camp.metrics?.sent || 0}</span>
                          </td>
                          <td className="p-6">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between text-[8px] font-black uppercase opacity-60">
                                  <span>Precision</span>
                                  <span>{successRate}%</span>
                                </div>
                                <div className="w-24 h-1 bg-secondary/20 rounded-full overflow-hidden">
                                  <div className={cn("h-full", parseFloat(successRate) > 90 ? "bg-green-500" : "bg-orange-500")} style={{ width: `${successRate}%` }} />
                                </div>
                                <div className="flex gap-2 text-[7px] font-black uppercase mt-1">
                                  <span className="text-primary">{camp.metrics?.opened || 0} OPENS</span>
                                  <span className="text-accent">{camp.metrics?.clicked || 0} CLICKS</span>
                                </div>
                            </div>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end gap-2">
                                {canViewAnalytics && (
                                  <Button variant="ghost" size="sm" onClick={() => handleOpenAnalytics(camp)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white">
                                    <BarChart3 className="w-3.5 h-3.5" /> Intelligence
                                  </Button>
                                )}
                                {camp.metrics?.failed > 0 && canSend && (
                                  <Button variant="ghost" size="icon" onClick={() => handleOpenPreview(camp)} className="rounded-xl h-9 w-9 border border-orange-500/20 text-orange-500 hover:bg-orange-500/5">
                                    <RotateCcw className="w-4 h-4" />
                                  </Button>
                                )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
              </table>
             </div>
           </Card>
        </TabsContent>
      </Tabs>

      {/* Campaign Architect Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <DialogHeader className="space-y-4 text-center">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <Target className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">{form.id ? 'Edit Mission' : 'Campaign Architect'}</DialogTitle>
             <DialogDescription className="text-lg font-medium text-center">Define mission parameters and target audience segments.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mission Designation</Label>
                   <Input placeholder="e.g. Q4 Ecosystem Update" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 rounded-xl font-bold" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Blueprint Template</Label>
                      <Select value={form.templateId} onValueChange={handleTemplateSelect}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Blueprint" /></SelectTrigger>
                         <SelectContent className="rounded-xl">{templates.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Dispatch Mailbox</Label>
                      <Select value={form.mailboxId} onValueChange={v => setForm({...form, mailboxId: v})}>
                         <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Node" /></SelectTrigger>
                         <SelectContent className="rounded-xl">{mailboxes.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.displayName || m.email}</SelectItem>)}</SelectContent>
                      </Select>
                   </div>
                </div>
             </div>

             {/* Scheduling Mesh */}
             <div className="space-y-6 p-8 bg-secondary/10 rounded-[2.5rem] border border-border/50">
                <div className="flex justify-between items-center">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                     <Clock className="w-4 h-4" /> Propagation Schedule
                   </h4>
                   <div className="flex items-center gap-3 bg-background/50 px-4 py-2 rounded-xl border border-border/50">
                      <Label htmlFor="sched-toggle" className="text-[9px] font-black uppercase tracking-widest">Scheduled Dispatch</Label>
                      <Switch id="sched-toggle" checked={useScheduling} onCheckedChange={setUseScheduling} />
                   </div>
                </div>

                {useScheduling ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
                     <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Terminal Date/Time</Label>
                        <Input 
                          type="datetime-local" 
                          value={form.scheduledAt} 
                          onChange={e => setForm({...form, scheduledAt: e.target.value})}
                          className="h-11 rounded-xl bg-background font-bold"
                        />
                     </div>
                     <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Timezone Context</Label>
                        <div className="h-11 rounded-xl bg-background border border-border/50 flex items-center px-4 gap-3">
                           <Globe className="w-4 h-4 text-primary opacity-40" />
                           <span className="text-[10px] font-black">{form.timezone}</span>
                        </div>
                     </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/20">
                     <Zap className="w-5 h-5 text-primary animate-pulse" />
                     <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                       Immediate Dispatch Enabled. Mission will propagate upon final stabilization.
                     </p>
                  </div>
                )}
             </div>

             {/* Audience Selection Mesh */}
             <div className="space-y-6 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10">
                <div className="flex justify-between items-center">
                   <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Users className="w-4 h-4" /> Audience Selection Mesh</h4>
                   <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase opacity-60">Estimated Reach:</span>
                      {isCalculatingReach ? <Loader2 className="w-3 h-3 animate-spin text-primary" /> : <Badge variant="success" className="font-black px-3">{audienceReach !== null ? `${audienceReach} Nodes` : 'Calculating...'}</Badge>}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Target Strategy</Label>
                      <Select value={form.audience.type} onValueChange={(v: AudienceSelectionType) => setForm({...form, audience: { ...form.audience, type: v }})}>
                         <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="ALL">ALL ACTIVE CONTACTS</SelectItem>
                            <SelectItem value="SEGMENT">SPECIFIC SEGMENT</SelectItem>
                            <SelectItem value="TAGS">TECHNICAL TAGS</SelectItem>
                            <SelectItem value="SMART">SMART SEGMENT (Dynamic)</SelectItem>
                            <SelectItem value="INDIVIDUAL">MANUAL SELECTION</SelectItem>
                         </SelectContent>
                      </Select>
                   </div>

                   {(form.audience.type === 'SEGMENT' || form.audience.type === 'SMART') && (
                     <div className="space-y-4 animate-fade-in-up">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Base Registry Segment</Label>
                        <Select value={form.audience.segment} onValueChange={(v: NewsletterSegment) => setForm({...form, audience: { ...form.audience, segment: v }})}>
                           <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-xl">
                              <SelectItem value="SUBSCRIBER">SUBSCRIBERS</SelectItem>
                              <SelectItem value="LEAD">LEADS</SelectItem>
                              <SelectItem value="ACTIVE_CLIENT">ACTIVE CLIENTS</SelectItem>
                              <SelectItem value="PREVIOUS_CLIENT">PREVIOUS CLIENTS</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                   )}
                </div>

                {form.audience.type === 'SMART' && (
                  <div className="space-y-4 pt-4 animate-fade-in-up">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Database className="w-3 h-3" /> Origin Filter (Source)
                     </Label>
                     <Select value={form.audience.source} onValueChange={(v) => setForm({...form, audience: { ...form.audience, source: v }})}>
                        <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue placeholder="All Sources" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                           <SelectItem value="">ALL SOURCES</SelectItem>
                           {availableSources.map(s => <SelectItem key={s} value={s}>{s.toUpperCase()}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                )}

                {(form.audience.type === 'TAGS' || form.audience.type === 'SMART') && (
                  <div className="space-y-4 pt-4 animate-fade-in-up">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> {form.audience.type === 'SMART' ? 'Dynamic Tag Intersections' : 'Select Targeting Tags'}
                     </Label>
                     <div className="flex flex-wrap gap-2 p-4 bg-background/50 rounded-2xl border border-border/40">
                        {availableTags.length === 0 ? (
                          <p className="text-[9px] font-bold text-muted-foreground uppercase opacity-40">No technical tags resolved in registry.</p>
                        ) : availableTags.map(tag => (
                          <Badge 
                            key={tag} 
                            onClick={() => toggleAudienceTag(tag)}
                            variant={form.audience.tags?.includes(tag) ? 'default' : 'outline'}
                            className="cursor-pointer px-3 py-1.5 rounded-xl uppercase font-black text-[9px] border-primary/20"
                          >
                             {tag}
                          </Badge>
                        ))}
                     </div>
                  </div>
                )}

                {form.audience.type === 'INDIVIDUAL' && (
                  <div className="space-y-4 pt-4 animate-fade-in-up">
                     <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Individual Node Selection</Label>
                     <div className="max-h-48 overflow-y-auto custom-scrollbar border border-border/30 rounded-2xl bg-background p-2 space-y-1">
                        {contacts.filter(c => c.status === 'active').map(contact => (
                          <div key={contact.email} className="flex items-center gap-3 p-3 hover:bg-secondary/5 rounded-xl transition-all cursor-pointer" onClick={() => toggleIndividualContact(contact.email)}>
                             <Checkbox checked={form.audience.contactEmails?.includes(contact.email)} onCheckedChange={() => toggleIndividualContact(contact.email)} />
                             <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold truncate">{contact.name || 'Anonymous'}</p>
                                <p className="text-[9px] opacity-60 truncate">{contact.email}</p>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                )}
             </div>

             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Dispatch Subject</Label>
                   <Input placeholder="Official subject line..." value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="h-12 rounded-xl font-black" />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Preview Snippet</Label>
                   <Textarea placeholder="Character-optimized snippet for inbox discovery..." value={form.previewText} onChange={e => setForm({...form, previewText: e.target.value})} className="rounded-xl h-20 text-xs font-medium" />
                </div>
             </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
             <Button onClick={handleSave} disabled={isProcessing !== null || !form.name || !form.templateId || !audienceReach} className="px-16 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {useScheduling ? 'Stabilize Schedule' : 'Stabilize Mission'}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview & Launch Hub */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh] shadow-[0_50px_100px_rgba(0,0,0,0.4)]">
          <header className="p-6 md:p-8 border-b border-border/30 bg-secondary/5 flex justify-between items-center shrink-0">
             <div className="space-y-1">
                <div className="flex items-center gap-3">
                   <Monitor className="w-5 h-5 text-primary" />
                   <h2 className="text-xl font-black uppercase tracking-tight">Mission Preview</h2>
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Handshake verification for: {form.name}</p>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex bg-background/50 p-1 rounded-xl border border-border/50">
                  <button onClick={() => setPreviewDevice('desktop')} className={cn("p-2 rounded-lg transition-all", previewDevice === 'desktop' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/10")}><Monitor className="w-4 h-4" /></button>
                  <button onClick={() => setPreviewDevice('mobile')} className={cn("p-2 rounded-lg transition-all", previewDevice === 'mobile' ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}><Smartphone className="w-4 h-4" /></button>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsPreviewOpen(false)} className="rounded-xl"><X className="w-6 h-6" /></Button>
             </div>
          </header>

          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
             <div className="flex-1 bg-secondary/20 p-8 md:p-12 overflow-y-auto custom-scrollbar flex justify-center items-start">
                <div className={cn(
                  "bg-white shadow-3xl overflow-hidden transition-all duration-700",
                  previewDevice === 'desktop' ? "w-full max-w-2xl rounded-2xl min-h-[800px]" : "w-[375px] h-[667px] rounded-[3rem] border-[12px] border-slate-900"
                )}>
                   <iframe className="w-full h-full border-none" title="Live Preview" srcDoc={renderedHtml} />
                </div>
             </div>

             <div className="w-full lg:w-96 border-l border-border/30 bg-background/40 flex flex-col p-8 space-y-10 shrink-0">
                <div className="space-y-6">
                   <h3 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2"><Send className="w-4 h-4" /> Dispatch Controls</h3>
                   <div className="space-y-4">
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                         <p className="text-[8px] font-black uppercase opacity-60">Reach Node</p>
                         <div className="flex items-center justify-between">
                            <span className="text-sm font-black text-primary">{audienceReach} Identities</span>
                            <Badge variant="outline" className="text-[7px]">{form.audience.type}</Badge>
                         </div>
                      </div>
                      <div className="p-4 bg-secondary/5 rounded-2xl border border-border/50 space-y-1">
                         <p className="text-[8px] font-black uppercase opacity-60">Sender Node</p>
                         <p className="text-[10px] font-bold truncate">{activeMailbox?.email || 'System'}</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-border/10">
                   <h3 className="text-xs font-black uppercase tracking-widest text-accent flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Technical Handshake</h3>
                   <div className="space-y-4">
                      <div className="space-y-1.5">
                         <Label className="text-[9px] font-black uppercase opacity-60">Test Node Email</Label>
                         <div className="flex gap-2">
                            <Input placeholder="name@email.com" value={testEmail} onChange={e => setTestEmail(e.target.value)} className="h-9 text-xs rounded-lg" />
                            <Button onClick={handleTestDispatch} disabled={isProcessing === 'test'} variant="outline" className="h-9 px-4 rounded-lg text-[9px] font-black uppercase">
                               {isProcessing === 'test' ? <Loader2 className="w-3 h-3 animate-spin" /> : 'TEST'}
                            </Button>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="mt-auto space-y-4">
                   <div className="p-5 bg-primary/5 rounded-[1.5rem] border border-primary/20 flex gap-3">
                      <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed tracking-wider">Launch Mission: This action initiates real propagation to {audienceReach} verified nodes.</p>
                   </div>
                   <Button onClick={handleOpenLaunchConfirm} disabled={isProcessing !== null || !canSend} className="w-full h-16 rounded-[1.5rem] shadow-3xl bg-primary text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3">
                      Initialize Launch <ChevronRight className="w-4 h-4" />
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* --- LAUNCH CONFIRMATION DIALOG --- */}
      <Dialog open={isLaunchConfirmOpen} onOpenChange={setIsLaunchConfirmOpen}>
        <DialogContent className="glass-card border-none max-md rounded-[2.5rem] p-12 text-center shadow-[0_50px_100px_rgba(0,0,0,0.6)]">
          <DialogHeader className="space-y-6">
             <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                <Rocket className="w-12 h-12 text-primary animate-pulse" />
             </div>
             <div className="space-y-2">
                <DialogTitle className="text-4xl font-black tracking-tighter uppercase leading-none">Execute Mission?</DialogTitle>
                <DialogDescription className="text-lg font-medium">Final verification for {form.name}.</DialogDescription>
             </div>
          </DialogHeader>

          <div className="py-8 space-y-6">
             <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                   <p className="text-[9px] font-black uppercase opacity-40 mb-1">Target Audience</p>
                   <p className="text-2xl font-black text-primary">{audienceReach}</p>
                   <p className="text-[8px] font-black uppercase text-muted-foreground">Nodes</p>
                </div>
                <div className="p-6 bg-secondary/5 rounded-2xl border border-border/50">
                   <p className="text-[9px] font-black uppercase opacity-40 mb-1">Delivery Time</p>
                   <p className="text-sm font-black uppercase">{useScheduling ? 'SCHEDULED' : 'IMMEDIATE'}</p>
                   <p className="text-[8px] font-black uppercase text-muted-foreground">{useScheduling && form.scheduledAt ? format(new Date(form.scheduledAt), 'HH:mm O') : 'REAL-TIME'}</p>
                </div>
             </div>

             <div className="p-6 bg-orange-500/5 rounded-3xl border border-orange-500/20 flex gap-4">
                <ShieldAlert className="w-6 h-6 text-orange-600 shrink-0" />
                <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest leading-relaxed text-left">
                  Zero-Trust Warning: Launching will propagate communication nodes that cannot be clinically recalled.
                </p>
             </div>
          </div>

          <DialogFooter className="gap-3">
             <Button variant="ghost" onClick={() => setIsLaunchConfirmOpen(false)} disabled={isProcessing !== null} className="flex-1 rounded-xl h-14">Abort</Button>
             <Button 
               onClick={handleLaunch} 
               disabled={isProcessing !== null}
               className="flex-1 h-14 rounded-2xl bg-primary text-white font-black uppercase text-xs tracking-widest shadow-3xl"
             >
                {isProcessing === form.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-5 h-5 mr-2" />}
                Confirm Dispatch
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- MISSION ANALYTICS DIALOG --- */}
      <Dialog open={isAnalyticsOpen} onOpenChange={setIsAnalyticsOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12 shadow-3xl">
          <DialogHeader className="space-y-4">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
                <BarChart3 className="w-10 h-10 text-primary" />
             </div>
             <DialogTitle className="text-3xl font-black tracking-tight text-center uppercase">Mission Intelligence</DialogTitle>
             <DialogDescription className="text-center font-medium">Forensic performance analysis for: {selectedAnalyticsCampaign?.name || selectedAnalyticsCampaign?.subject}</DialogDescription>
          </DialogHeader>

          {selectedAnalyticsCampaign && (
            <div className="py-8 space-y-12 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
               {/* High-Level Delivery Precision */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-8 bg-secondary/5 rounded-[2rem] border border-border/50 space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Delivery Precision</p>
                     <p className="text-4xl font-black tracking-tighter">
                        { ((selectedAnalyticsCampaign.metrics?.sent || 0) + (selectedAnalyticsCampaign.metrics?.failed || 0)) > 0 
                          ? ((selectedAnalyticsCampaign.metrics.sent / (selectedAnalyticsCampaign.metrics.sent + (selectedAnalyticsCampaign.metrics.failed || 0))) * 100).toFixed(1)
                          : "0.0"}%
                     </p>
                  </div>
                  <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/20 space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-primary">Open Rate</p>
                     <p className="text-4xl font-black tracking-tighter text-primary">
                        {selectedAnalyticsCampaign.metrics?.sent > 0 
                          ? ((selectedAnalyticsCampaign.metrics.opened / selectedAnalyticsCampaign.metrics.sent) * 100).toFixed(1)
                          : "0.0"}%
                     </p>
                  </div>
                  <div className="p-8 bg-accent/5 rounded-[2rem] border border-accent/20 space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-accent">CTR (Engagement)</p>
                     <p className="text-4xl font-black tracking-tighter text-accent">
                        {selectedAnalyticsCampaign.metrics?.opened > 0 
                          ? ((selectedAnalyticsCampaign.metrics.clicked / selectedAnalyticsCampaign.metrics.opened) * 100).toFixed(1)
                          : "0.0"}%
                     </p>
                  </div>
               </div>

               {/* Detailed Propagation Registry */}
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Database className="w-4 h-4" /> Technical Node Breakdown</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                     {[
                        { label: 'SENT (STABILIZED)', value: selectedAnalyticsCampaign.metrics?.sent || 0, icon: Send },
                        { label: 'PERMANENT FAILURE', value: selectedAnalyticsCampaign.metrics?.permanentFailures || 0, icon: ShieldAlert, color: 'text-destructive' },
                        { label: 'TRANSIENT FAILURE', value: selectedAnalyticsCampaign.metrics?.transientFailures || 0, icon: RotateCcw, color: 'text-orange-500' },
                        { label: 'OPENS', value: selectedAnalyticsCampaign.metrics?.opened || 0, icon: Eye },
                        { label: 'CLICKS', value: selectedAnalyticsCampaign.metrics?.clicked || 0, icon: MousePointer2 },
                        { label: 'UNSUBSCRIBED', value: selectedAnalyticsCampaign.metrics?.unsubscribed || 0, icon: UserMinus, color: 'text-orange-500' },
                        { label: 'SPAM COMPLAINTS', value: selectedAnalyticsCampaign.metrics?.complaints || 0, icon: Frown, color: 'text-destructive' },
                     ].map((m, i) => (
                        <div key={i} className="p-5 bg-background border border-border/50 rounded-2xl flex flex-col justify-between group hover:border-primary/40 transition-all">
                           <m.icon className={cn("w-4 h-4 mb-4", m.color || "text-primary/60")} />
                           <div className="space-y-0.5">
                              <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-60">{m.label}</p>
                              <p className="text-xl font-black">{m.value.toLocaleString()}</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Compliance Assurance */}
               <div className="p-6 bg-secondary/10 rounded-[2rem] border border-border/50 flex gap-4">
                  <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
                  <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest">Forensic Verification</p>
                     <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                        Metrics are synthesized from real-time communication events. Engagement data (Opens/Clicks) utilize technical tracking nodes. Unsubscribe requests are forensicially recorded and respect the Global Suppression Mesh.
                     </p>
                  </div>
               </div>
            </div>
          )}

          <DialogFooter className="pt-8 border-t border-border/30">
             <Button variant="ghost" onClick={() => setIsAnalyticsOpen(false)} className="w-full h-12 rounded-xl font-black uppercase tracking-widest text-xs">Close Viewport</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}