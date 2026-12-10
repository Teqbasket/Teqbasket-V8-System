'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Loader2, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  History, 
  MoreVertical, 
  Briefcase, 
  Zap, 
  Layers, 
  FileText, 
  Send,
  MessageSquare,
  ArrowRight,
  Info,
  ChevronRight,
  Trash2,
  FileSearch,
  Target,
  BadgeCheck,
  ShieldAlert,
  ArrowLeft,
  Settings2,
  Download,
  Terminal,
  RotateCcw,
  AlertCircle,
  Copy,
  CalendarDays,
  Smartphone,
  Globe,
  PlusCircle,
  Gavel,
  ClipboardCheck,
  Linkedin,
  Github,
  GraduationCap,
  SendHorizontal
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { updateApplicationStatusAction, dispatchClarificationRequest, purgeApplicationNode } from '@/app/actions/career-ops';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Users } from 'lucide-react';


const STATUS_PILLS: { id: string; label: string; color: string }[] = [
  { id: 'ALL', label: 'All Nodes', color: 'bg-secondary' },
  { id: 'PENDING', label: 'Pending Ingestion', color: 'bg-orange-500' },
  { id: 'SHORTLISTED', label: 'Shortlisted', color: 'bg-primary' },
  { id: 'INTERVIEW', label: 'Interview Stage', color: 'bg-accent' },
  { id: 'HIRED', label: 'Hired/Selected', color: 'bg-green-600' },
  { id: 'REJECTED', label: 'Rejected', color: 'bg-destructive' },
];

export function ApplicationReviewHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [vacancyFilter, setProjectFilter] = useState('ALL');
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isClarifyOpen, setIsClarifyOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [clarifyMessage, setClarifyMessage] = useState('');
  
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);

  const { data: applications, loading: loadingApps, error } = useQueryMesh<any>(
    'career-applications',
    [where('isDeleted', '==', false), orderBy('createdAt', 'desc')],
    500,
    permissionsLoaded && canManage
  );

  const { data: vacancies } = useQueryMesh<any>(
    'managed_content',
    [where('category', '==', 'VACANCY'), where('isDeleted', '==', false)],
    100
  );

  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = app.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          app.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.displayId?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
      const matchesVacancy = vacancyFilter === 'ALL' || app.vacancyId === vacancyFilter;
      return matchesSearch && matchesStatus && matchesVacancy;
    });
  }, [applications, searchQuery, statusFilter, vacancyFilter]);

  const handleUpdateStatus = async (status: any) => {
    if (!selectedApp) return;
    setIsProcessing('status');
    try {
      const res = await updateApplicationStatusAction(selectedApp.id, status);
      if (res.success) {
        toast({ title: "Node Status Synchronized", description: `Registry established as ${status}.` });
        if (!isDetailsOpen) setIsDetailsOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSendClarification = async () => {
    if (!selectedApp || !clarifyMessage.trim()) return;
    setIsProcessing('clarify');
    try {
       const res = await dispatchClarificationRequest(selectedApp.id, selectedApp.email, selectedApp.name, selectedApp.vacancyTitle, clarifyMessage);
       if (res.success) {
          toast({ title: "Clarification Dispatched", description: "Identity node notified via email." });
          setIsClarifyOpen(false);
          setClarifyMessage('');
       }
    } finally {
       setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical removal of this candidate node?')) return;
    setIsProcessing(id);
    try {
      const res = await purgeApplicationNode(id);
      if (res.success) toast({ title: "Node Purged" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleViewDetails = (app: any) => {
    setSelectedApp(app);
    setIsDetailsOpen(true);
  };

  if (!permissionsLoaded || loadingApps) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Recruitment Mesh...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">Application Reviews</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Forensicially adjudicate candidate nodes and recruitment missions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5">
            <Users className="w-8 h-8 text-primary mb-6" />
            <p className="text-4xl font-black tracking-tighter">{applications.length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Ingested Nodes</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-orange-500 bg-orange-500/5">
            <Zap className="w-8 h-8 text-orange-500 mb-6 animate-pulse" />
            <p className="text-4xl font-black tracking-tighter">{applications.filter(a => a.status === 'PENDING').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Ingestion</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-accent">
            <ShieldCheck className="w-8 h-8 text-accent mb-6" />
            <p className="text-4xl font-black tracking-tighter">{applications.filter(a => a.status === 'SHORTLISTED').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Shortlisted Mesh</p>
         </Card>
         <Card className="border-none glass-card p-8 border-l-4 border-green-500">
            <CheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
            <p className="text-4xl font-black tracking-tighter">{applications.filter(a => a.status === 'HIRED' || a.status === 'SELECTED').length}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Terminus Reached</p>
         </Card>
      </div>

      <Card className="border-none glass-card p-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input 
              placeholder="Query Identity Node or ID..." 
              className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
             />
           </div>

           <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
              <Select value={vacancyFilter} onValueChange={setProjectFilter}>
                 <SelectTrigger className="h-12 rounded-xl min-w-[200px]"><SelectValue placeholder="Filter by Vacancy" /></SelectTrigger>
                 <SelectContent className="rounded-xl">
                    <SelectItem value="ALL">ALL VACANCIES</SelectItem>
                    {vacancies.map(v => <SelectItem key={v.id} value={v.id}>{v.title.toUpperCase()}</SelectItem>)}
                 </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                 <SelectTrigger className="h-12 rounded-xl min-w-[180px]"><SelectValue placeholder="Status Protocol" /></SelectTrigger>
                 <SelectContent className="rounded-xl">
                    {STATUS_PILLS.map(s => <SelectItem key={s.id} value={s.id}>{s.label.toUpperCase()}</SelectItem>)}
                 </SelectContent>
              </Select>
           </div>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredApps.length === 0 ? (
          <EmptyState icon={Users} title="Registry Quiescent" description="No candidate nodes resolved for current parameters." />
        ) : (
          <Card className="border-none glass-card overflow-hidden shadow-2xl">
            <div className="overflow-x-auto custom-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/10 border-b border-border/10">
                    <TableHead className="pl-8">Identity Node / ID</TableHead>
                    <TableHead>Target Mission</TableHead>
                    <TableHead>Screening Mesh</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApps.map((app: any) => (
                    <TableRow key={app.id} className="group hover:bg-secondary/5 transition-all">
                      <TableCell className="pl-8 py-5">
                        <div className="flex items-center gap-4">
                           <Avatar className="h-12 w-12 border-2 border-primary/10 rounded-2xl shadow-inner">
                              <AvatarFallback className="font-black bg-primary/5 text-primary">{app.name?.charAt(0)}</AvatarFallback>
                           </Avatar>
                           <div>
                              <p className="font-black text-sm uppercase group-hover:text-primary transition-colors">{app.name}</p>
                              <p className="text-[10px] font-mono text-muted-foreground uppercase mt-1">{app.displayId}</p>
                           </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="space-y-1">
                            <p className="text-xs font-bold truncate max-w-[180px] uppercase">{app.vacancyTitle}</p>
                            <span className="text-[9px] font-black uppercase text-primary/60 tracking-widest">{app.workMode}</span>
                         </div>
                      </TableCell>
                      <TableCell>
                         <div className="flex items-center gap-2">
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center border",
                              app.screeningResult?.passed ? "bg-green-500/10 border-green-500/20 text-green-600" : "bg-destructive/10 border-destructive/20 text-destructive"
                            )}>
                               {app.screeningResult?.passed ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-widest opacity-60">
                               {app.screeningResult?.passed ? 'PASSED' : 'REJECTED'}
                            </span>
                         </div>
                      </TableCell>
                      <TableCell>
                         <Badge variant="secondary" className="text-[8px] font-black uppercase px-2.5 h-5">{app.experience || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={app.status} label={app.status} />
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <div className="flex justify-end gap-2">
                           <Button variant="ghost" size="sm" onClick={() => handleViewDetails(app)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest hover:bg-primary hover:text-white transition-all">
                              Review Node <ArrowRight className="w-3.5 h-3.5" />
                           </Button>
                           <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                 <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-border/50"><MoreVertical className="w-4 h-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl shadow-3xl">
                                 <DropdownMenuLabel className="text-[9px] font-black uppercase px-4 py-2 opacity-60 tracking-widest">Decision Handshake</DropdownMenuLabel>
                                 <DropdownMenuItem onClick={() => handleUpdateStatus('SHORTLISTED')} className="rounded-xl px-4 py-2.5 font-bold text-xs gap-3 text-primary cursor-pointer"><Target className="w-4 h-4" /> Shortlist Node</DropdownMenuItem>
                                 <DropdownMenuItem onClick={() => handleUpdateStatus('INTERVIEW')} className="rounded-xl px-4 py-2.5 font-bold text-xs gap-3 text-accent cursor-pointer"><CalendarDays className="w-4 h-4" /> Call to Interview</DropdownMenuItem>
                                 <DropdownMenuSeparator className="bg-border/30" />
                                 <DropdownMenuItem onClick={() => handlePurge(app.id)} className="rounded-xl px-4 py-2.5 font-bold text-xs gap-3 text-destructive cursor-pointer"><Trash2 className="w-4 h-4" /> Purge from Mesh</DropdownMenuItem>
                              </DropdownMenuContent>
                           </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>

      {/* Detail Viewport Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
           <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex flex-col md:flex-row justify-between items-center gap-8 shrink-0 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
              <div className="flex items-center gap-8 relative z-10 w-full md:w-auto">
                 <div className="relative">
                    <Avatar className="h-20 w-20 border-4 border-background shadow-2xl rounded-[1.8rem] overflow-hidden">
                       <AvatarFallback className="text-2xl font-black bg-primary/10 text-primary">{selectedApp?.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 p-2 bg-background border-2 border-border/20 rounded-xl shadow-lg">
                       <StatusIndicator status={selectedApp?.status} label="" showDot={true} className="p-0 border-none bg-transparent" />
                    </div>
                 </div>
                 <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                       <DialogTitle className="text-3xl font-black uppercase tracking-tight leading-none">{selectedApp?.name}</DialogTitle>
                       <Badge variant="outline" className="font-mono text-[8px] bg-background/50 border-border/50 uppercase tracking-widest">{selectedApp?.displayId}</Badge>
                    </div>
                    <p className="text-sm font-bold text-muted-foreground flex items-center gap-2 uppercase tracking-widest">
                       <Briefcase className="w-4 h-4 text-primary" /> {selectedApp?.vacancyTitle}
                    </p>
                 </div>
              </div>

              <div className="flex items-center gap-4 relative z-10 w-full md:w-auto justify-center md:justify-end">
                 <Button variant="outline" onClick={() => setIsClarifyOpen(true)} className="h-12 px-6 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest border-border/50 bg-background/50">
                    <MessageSquare className="w-4 h-4" /> Request Clarification
                 </Button>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button className="h-14 px-10 rounded-[1.5rem] gap-3 shadow-3xl bg-primary text-white font-black uppercase text-xs tracking-widest">
                          Decision Protocol <ChevronRight className="w-4 h-4" />
                       </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 glass-card p-2 rounded-2xl shadow-3xl">
                       <DropdownMenuItem onClick={() => handleUpdateStatus('SHORTLISTED')} className="rounded-xl px-4 py-3 font-bold gap-3 text-sm cursor-pointer"><Target className="w-5 h-5 text-primary" /> Shortlist Node</DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleUpdateStatus('INTERVIEW')} className="rounded-xl px-4 py-3 font-bold gap-3 text-sm cursor-pointer"><CalendarDays className="w-5 h-5 text-accent" /> Interview Cycle</DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleUpdateStatus('SELECTED')} className="rounded-xl px-4 py-3 font-bold gap-3 text-sm cursor-pointer text-green-600"><BadgeCheck className="w-5 h-5" /> Mark Selected</DropdownMenuItem>
                       <DropdownMenuSeparator className="bg-border/30" />
                       <DropdownMenuItem onClick={() => handleUpdateStatus('REJECTED')} className="rounded-xl px-4 py-3 font-bold gap-3 text-sm cursor-pointer text-destructive"><XCircle className="w-5 h-5" /> Reject Identity</DropdownMenuItem>
                    </DropdownMenuContent>
                 </DropdownMenu>
                 <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl h-12 w-12 ml-4"><XCircle className="w-8 h-8" /></Button>
              </div>
           </header>

           <div className="flex-1 flex overflow-hidden">
              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-16">
                 {/* Identity Detail Mesh */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-2"><Smartphone className="w-4 h-4" /> Contact Nodes</h4>
                          <div className="grid grid-cols-1 gap-3">
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 flex items-center justify-between">
                                <div><p className="text-[8px] font-black uppercase opacity-40">Email Address</p><p className="text-sm font-bold truncate max-w-[240px]">{selectedApp?.email}</p></div>
                                <Button variant="ghost" size="icon" onClick={() => window.open(`mailto:${selectedApp.email}`)} className="h-9 w-9"><Mail className="w-4 h-4" /></Button>
                             </div>
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 flex items-center justify-between">
                                <div><p className="text-[8px] font-black uppercase opacity-40">Phone Hub</p><p className="text-sm font-bold">{selectedApp?.phone}</p></div>
                                <Button variant="ghost" size="icon" onClick={() => window.open(`tel:${selectedApp.phone}`)} className="h-9 w-9"><Phone className="w-4 h-4" /></Button>
                             </div>
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 flex items-center gap-4">
                                <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50"><MapPin className="w-4 h-4 text-primary/40" /></div>
                                <div><p className="text-[8px] font-black uppercase opacity-40">Location Node</p><p className="text-sm font-bold uppercase">{selectedApp?.location || 'Not Specified'}</p></div>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-2"><Globe className="w-4 h-4" /> External reputation mesh</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                             {[
                               { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, url: selectedApp?.links?.linkedin },
                               { id: 'github', label: 'GitHub', icon: Github, url: selectedApp?.links?.github },
                               { id: 'portfolio', label: 'Portfolio', icon: Globe, url: selectedApp?.links?.portfolio }
                             ].map((link) => (
                               <Button 
                                key={link.id}
                                variant="outline" 
                                disabled={!link.url}
                                onClick={() => window.open(link.url, '_blank')}
                                className="h-14 rounded-2xl flex flex-col items-center justify-center p-0 gap-1 border-border/50 hover:border-primary/40 bg-background/40"
                               >
                                  <link.icon className={cn("w-4 h-4", link.url ? "text-primary" : "opacity-20")} />
                                  <span className="text-[7px] font-black uppercase">{link.label}</span>
                               </Button>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-accent flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Technical Evaluation</h4>
                          <div className={cn(
                            "p-8 rounded-[2.5rem] border-2 space-y-6 shadow-inner relative overflow-hidden",
                            selectedApp?.screeningResult?.passed ? "bg-green-500/5 border-green-500/10" : "bg-destructive/5 border-destructive/10"
                          )}>
                             <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12"><ClipboardCheck className="w-24 h-24" /></div>
                             <div className="flex justify-between items-center relative z-10">
                                <span className="text-[9px] font-black uppercase text-muted-foreground opacity-60 tracking-widest">Protocol Result</span>
                                <Badge variant={selectedApp?.screeningResult?.passed ? 'success' : 'destructive'} className="px-4 h-6 font-black uppercase text-[8px]">
                                   {selectedApp?.screeningResult?.passed ? 'PASSED' : 'REJECTED'}
                                </Badge>
                             </div>
                             <div className="space-y-2 relative z-10">
                                <p className="text-3xl font-black tracking-tighter">
                                   {Object.keys(selectedApp?.screeningResponses || {}).length} / {Object.keys(selectedApp?.screeningResponses || {}).length}
                                </p>
                                <p className="text-[10px] font-bold opacity-60 uppercase">Evaluation nodes processed.</p>
                             </div>
                             <div className="pt-4 border-t border-border/20">
                                <p className="text-[8px] font-black text-muted-foreground uppercase mb-3">Response Mesh Summary</p>
                                <div className="space-y-2">
                                   {Object.entries(selectedApp?.screeningResponses || {}).map(([key, val]: any) => (
                                      <div key={key} className="flex justify-between items-center text-[10px] font-bold">
                                         <span className="opacity-40 uppercase truncate max-w-[140px]">NODE: {key.slice(0, 8)}</span>
                                         <span className="text-primary font-black">{val}</span>
                                      </div>
                                   ))}
                                </div>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary flex items-center gap-2"><Target className="w-4 h-4" /> Strategic Fit</h4>
                          <div className="grid grid-cols-2 gap-4">
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 text-center">
                                <p className="text-[8px] font-black uppercase opacity-40 mb-1">Work Mesh</p>
                                <p className="text-xs font-bold uppercase">{selectedApp?.workMode}</p>
                             </div>
                             <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 text-center">
                                <p className="text-[8px] font-black uppercase opacity-40 mb-1">Experience</p>
                                <p className="text-xs font-bold uppercase">{selectedApp?.experience}</p>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Role-Specific Discovery Hub */}
                 {Object.keys(selectedApp?.responses || {}).length > 0 && (
                    <div className="space-y-10 pt-16 border-t border-border/10">
                       <div className="space-y-2">
                          <h4 className="text-2xl font-black uppercase tracking-tight flex items-center gap-4">
                             <Layers className="w-7 h-7 text-primary" /> Role Specific Parameters
                          </h4>
                          <p className="text-sm font-medium text-muted-foreground">Technical responses to vacancy-specific inquiries.</p>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {Object.entries(selectedApp.responses).map(([key, val]: any) => (
                             <div key={key} className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/50 space-y-4 shadow-inner group hover:bg-background transition-all">
                                <p className="text-[10px] font-black uppercase text-primary tracking-widest opacity-60">Technical Node: {key.slice(0, 10)}</p>
                                <p className="text-base font-bold leading-relaxed">{Array.isArray(val) ? val.join(', ') : val.toString()}</p>
                             </div>
                          ))}
                       </div>
                    </div>
                 )}

                 {/* Professional Narrative History */}
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 pt-16 border-t border-border/10">
                    <div className="space-y-8">
                       <h4 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                          <History className="w-5 h-5 text-primary" /> Professional History
                       </h4>
                       <div className="p-10 bg-secondary/5 rounded-[3rem] border border-border/40 text-sm font-medium leading-relaxed italic text-muted-foreground whitespace-pre-wrap shadow-inner">
                          {selectedApp?.history || "No historical narrative established."}
                       </div>
                    </div>
                    <div className="space-y-8">
                       <h4 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                          <GraduationCap className="w-5 h-5 text-primary" /> Education Mesh
                       </h4>
                       <div className="p-10 bg-secondary/5 rounded-[3rem] border border-border/40 text-sm font-medium leading-relaxed italic text-muted-foreground whitespace-pre-wrap shadow-inner">
                          {selectedApp?.education || "Educational credentials not resolved."}
                       </div>
                    </div>
                 </div>

                 {/* Technical Artifact Mesh */}
                 <div className="space-y-8 pt-16 border-t border-border/10">
                    <h4 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                       <FileText className="w-5 h-5 text-primary" /> Technical Artifacts
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="p-6 bg-background border-2 border-primary/20 rounded-[2.5rem] flex items-center justify-between group hover:border-primary transition-all shadow-xl">
                          <div className="flex items-center gap-5">
                             <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shrink-0">
                                <FileText className="w-7 h-7 text-primary" />
                             </div>
                             <div className="min-w-0">
                                <p className="text-sm font-black uppercase truncate max-w-[200px]">{selectedApp?.resumeName || 'resume.pdf'}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1.5 tracking-widest">Main Professional Artifact</p>
                             </div>
                          </div>
                          <div className="flex items-center gap-2">
                             <Button variant="ghost" size="icon" onClick={() => window.open(selectedApp.resumeUrl, '_blank')} className="h-10 w-10 rounded-xl hover:bg-primary hover:text-white transition-all"><Download className="w-4 h-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={() => window.open(selectedApp.resumeUrl, '_blank')} className="h-10 w-10 rounded-xl"><ExternalLink className="w-4 h-4" /></Button>
                          </div>
                       </div>
                       
                       {selectedApp?.coverLetter && (
                          <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/40 space-y-4">
                             <h5 className="text-[10px] font-black uppercase tracking-widest opacity-60">Cover Narrative Preview</h5>
                             <p className="text-xs font-medium leading-relaxed line-clamp-4 italic text-muted-foreground">"{selectedApp.coverLetter}"</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>

              {/* Forensic Timeline Sidebar */}
              <aside className="w-full md:w-80 bg-secondary/10 border-l border-border/30 flex flex-col shrink-0">
                 <header className="p-8 border-b border-border/30 flex items-center gap-3 bg-background/50">
                    <History className="w-4 h-4 text-primary" />
                    <h3 className="text-[10px] font-black uppercase tracking-widest">Activity Mesh</h3>
                 </header>
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    {selectedApp?.activity?.sort((a: any, b: any) => b.timestamp.toDate() - a.timestamp.toDate()).map((log: any) => (
                      <div key={log.id} className="space-y-3 relative pb-6 last:pb-0 border-l-2 border-primary/20 ml-2 pl-6">
                         <div className="absolute top-0 left-[-7px] w-3 h-3 rounded-full bg-primary shadow-lg border-2 border-background" />
                         <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase text-primary leading-none tracking-widest">{log.action?.replace(/_/g, ' ')}</p>
                            <time className="text-[8px] font-bold text-muted-foreground opacity-60 uppercase">{format(log.timestamp.toDate(), 'MMM dd, HH:mm')}</time>
                         </div>
                         <p className="text-[10px] font-medium text-foreground/80 leading-relaxed bg-background/50 p-3 rounded-xl border border-border/50">{log.note}</p>
                         <p className="text-[7px] font-black uppercase tracking-tighter opacity-40">By {log.actorEmail}</p>
                      </div>
                    ))}
                 </div>
                 <footer className="p-8 bg-primary/5 border-t border-border/20 text-center">
                    <ShieldCheck className="w-5 h-5 text-primary mx-auto mb-3" />
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/60">Node Integrity Secure</p>
                 </footer>
              </aside>
           </div>

           <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0">
              <div className="flex items-center justify-between w-full">
                 <Button variant="ghost" onClick={() => setIsDetailsOpen(false)} className="rounded-xl px-8 h-12 font-black uppercase text-[10px]">Close Review Hub</Button>
                 <div className="flex gap-4">
                    <StatusIndicator status={selectedApp?.status} label={selectedApp?.status} className="h-12 px-6" />
                    <Badge variant="outline" className="h-12 px-6 border-primary/10 bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest">
                       MESH-ID: {selectedApp?.id.slice(0, 12)}
                    </Badge>
                 </div>
              </div>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clarification Dialog */}
      <Dialog open={isClarifyOpen} onOpenChange={setIsClarifyOpen}>
         <DialogContent className="glass-card border-none max-w-xl rounded-[2.5rem] p-12 shadow-3xl">
           <DialogHeader className="text-center space-y-4">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto shadow-inner">
                 <MessageSquare className="w-10 h-10 text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">Request Clarification</DialogTitle>
              <DialogDescription className="text-lg font-medium text-center">Initialize a technical inquiry dispatch for {selectedApp?.name}.</DialogDescription>
           </DialogHeader>

           <div className="py-8 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-primary ml-1">Inquiry Narrative</Label>
                 <Textarea 
                   placeholder="e.g. Could you provide additional context regarding your experience with planetary scale migrations?" 
                   value={clarifyMessage}
                   onChange={e => setClarifyMessage(e.target.value)}
                   className="min-h-[150px] rounded-3xl bg-secondary/5 font-medium leading-relaxed"
                 />
              </div>
              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex gap-4">
                 <Send className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                 <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase tracking-widest">
                    This inquiry will be dispatched as a branded email node. Responses will be forensicially archived in the activity ledger.
                 </p>
              </div>
           </div>

           <DialogFooter className="gap-3 border-t border-border/10 pt-8">
              <Button variant="ghost" onClick={() => setIsClarifyOpen(false)} disabled={isProcessing !== null}>Abort</Button>
              <Button 
                onClick={handleSendClarification} 
                disabled={isProcessing === 'clarify' || !clarifyMessage.trim()}
                className="flex-1 shadow-3xl bg-primary text-white rounded-xl h-14 uppercase font-black text-xs tracking-widest gap-3"
              >
                 {isProcessing === 'clarify' ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-5 h-5" />}
                 Dispatch Inquiry
              </Button>
           </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}
