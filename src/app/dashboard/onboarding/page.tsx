'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ClipboardList, 
  Search, 
  Loader2, 
  Briefcase, 
  Users, 
  Target, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  ArrowRight,
  Zap,
  Info,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  AlertCircle,
  FileText,
  BadgeCheck,
  Phone,
  Mail,
  CreditCard,
  X,
  Plus,
  Lock,
  Globe,
  Activity,
  History,
  Smartphone,
  Palette,
  ShoppingCart,
  Copy,
  ListTodo,
  Terminal,
  ExternalLink,
  RotateCcw,
  FileSignature,
  UserCheck,
  UserPlus,
  Send,
  ShieldAlert,
  ArrowUpRight,
  UserCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
import { useQueryMesh } from '@/hooks/use-db-client';
import { usePermissions } from '@/hooks/use-permissions';
import { where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { updateProjectOnboardingChecklist } from '@/app/actions/project-management';
import { approveStaffMember } from '@/app/actions/user-management';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { normalizeStorageUrl } from '@/lib/media-utils';

const ICON_MAP: Record<string, any> = {
  Building2, FileText, ListTodo, Palette, Mail, Globe, ShoppingCart, Layers, Lock, BadgeCheck, ClipboardList, FileSignature
};

// --- TECHNICAL HELPER: Activity Mesh ---
function OnboardingActivityMesh({ projectId, clientId }: { projectId: string; clientId: string }) {
  const constraints = useMemo(() => [
    where('resourceId', 'in', [projectId || 'NONE', clientId || 'NONE'])
  ], [projectId, clientId]);

  const { data: logs, loading } = useQueryMesh<any>('auditLogs', constraints, 20);

  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
      const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
      return db.getTime() - da.getTime();
    }).slice(0, 5);
  }, [logs]);

  if (loading) return <div className="flex justify-center p-6"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>;
  if (sortedLogs.length === 0) return <p className="text-[10px] font-bold text-muted-foreground uppercase text-center py-4 italic opacity-40">No activity found.</p>;

  return (
    <div className="space-y-3">
      {sortedLogs.map((log: any) => (
        <div className="flex gap-4 p-4 bg-secondary/5 rounded-2xl border border-border/30 group hover:border-primary/20 transition-all" key={log.id}>
          <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border/50 shrink-0">
             <Activity className="w-4 h-4 text-primary/60" />
          </div>
          <div className="min-w-0 flex-1">
             <div className="flex justify-between items-start gap-2">
                <p className="text-[10px] font-black uppercase text-primary tracking-tight truncate">{log.action?.replace(/_/g, ' ')}</p>
                <span className="text-[8px] font-bold text-muted-foreground whitespace-nowrap">{log.createdAt ? format(log.createdAt.toDate ? log.createdAt.toDate() : new Date(log.createdAt), 'HH:mm') : 'LIVE'}</span>
             </div>
             <p className="text-[11px] font-medium text-muted-foreground leading-snug line-clamp-2 mt-0.5">
                {log.actorEmail}
             </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OnboardingHub() {
  const [hasMounted, setHasMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isProcessingNode, setIsProcessingNode] = useState<string | null>(null);
  const [isProcessingIdentity, setIsProcessingIdentity] = useState<string | null>(null);
  
  const { user } = useUser();
  const { profile, hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE: Managed Requirements ---
  const { data: requirementNodes, loading: loadingRequirements } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'REQUIREMENT'), 
      where('status', '==', 'published'), 
      where('isDeleted', '==', false),
      orderBy('displayOrder', 'asc')
    ],
    50,
    hasMounted
  );

  // --- REGISTRY HANDSHAKE: Onboarding Missions ---
  const onboardingConstraints = useMemo(() => {
    if (!user || !permissionsLoaded || !profile || !hasMounted) return [where('isDeleted', '==', true)];
    const base = [where('status', 'in', ['PLANNING', 'APPROVED', 'TEAM_ASSIGNMENT', 'READINESS']), where('isDeleted', '==', false)];
    if (!isStaffMember) {
      if (!user.email) return [where('isDeleted', '==', true)];
      base.push(where('clientEmail', '==', user.email));
    }
    return base;
  }, [isStaffMember, user?.email, user?.uid, profile, permissionsLoaded, hasMounted]);

  const { data: projects, loading: loadingProjects, error: projectError } = useQueryMesh<any>('projects', onboardingConstraints, 100, permissionsLoaded && !!profile && !!user && hasMounted);
  const { data: clients, loading: loadingClients } = useQueryMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember && hasMounted);
  const { data: agreements } = useQueryMesh<any>('agreements', [where('isDeleted', '==', false)], 500, permissionsLoaded && hasMounted);

  // --- REGISTRY HANDSHAKE: Identities ---
  const { data: invitations, loading: loadingInvites } = useQueryMesh<any>(
    'invitations',
    [where('isDeleted', '==', false)],
    100,
    isStaffMember && hasMounted
  );
  const { data: allUsers, loading: loadingUsers } = useQueryMesh<any>('users', [], 500, isStaffMember && hasMounted);

  // --- DATA SYNCHRONIZATION: IDENTITY ONBOARDING MESH ---
  const identityOnboardingRecords = useMemo(() => {
    if (!isStaffMember || !hasMounted) return [];
    
    const records: any[] = [];

    // 1. Unified Lifecycle Mapping (Invite -> User -> HR)
    invitations.forEach((inv: any) => {
      const userNode = allUsers.find(u => u.email?.toLowerCase() === inv.email?.toLowerCase());
      const isClientRole = inv.roles?.includes('CLIENT');
      
      let progress = 20;
      let pendingAction = 'Awaiting Signup';
      let status = inv.status;

      if (userNode) {
        if (!userNode.emailVerified) {
          progress = isClientRole ? 60 : 40;
          pendingAction = isClientRole ? 'OTP Verification' : 'Verify Email';
          status = 'PENDING_VERIFY';
        } else if (userNode.status === 'pending_approval' && !isClientRole) {
          progress = 75;
          pendingAction = 'Admin Approval';
          status = 'PENDING_APPROVAL';
        } else if (userNode.status === 'active') {
          progress = 100;
          pendingAction = 'Node Stabilized';
          status = 'ACTIVE';
        }
      }

      records.push({
        id: inv.id,
        uid: userNode?.uid,
        name: inv.name || userNode?.displayName || 'Awaiting Identity',
        email: inv.email,
        type: isClientRole ? 'CLIENT' : 'STAFF',
        status: status.toUpperCase(),
        progress,
        pendingAction,
        updatedAt: userNode?.updatedAt || inv.updatedAt || inv.createdAt
      });
    });

    // 2. Client Initializations (Planned only)
    clients.filter(c => c.status === 'PLANNED').forEach((c: any) => {
      if (!invitations.some((inv: any) => inv.email.toLowerCase() === c.email.toLowerCase())) {
        records.push({
          id: c.id,
          name: c.company,
          email: c.email,
          type: 'CLIENT',
          status: 'PLANNED',
          progress: 10,
          pendingAction: 'Portal Activation',
          updatedAt: c.updatedAt || c.createdAt
        });
      }
    });

    return records.sort((a, b) => {
      const da = a.updatedAt?.toDate ? a.updatedAt.toDate() : new Date(0);
      const db = b.updatedAt?.toDate ? b.updatedAt.toDate() : new Date(0);
      return db.getTime() - da.getTime();
    });
  }, [invitations, allUsers, clients, isStaffMember, hasMounted]);

  const filteredIdentities = useMemo(() => {
    return identityOnboardingRecords.filter(r => 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [identityOnboardingRecords, searchQuery]);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => 
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.clientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  const stats = useMemo(() => ({
    total: projects.length,
    planning: projects.filter(p => p.status === 'PLANNING').length,
    identityPending: identityOnboardingRecords.filter(r => r.progress < 100).length,
    ready: projects.filter(p => p.status === 'READINESS').length,
  }), [projects, identityOnboardingRecords]);

  const handleToggleNode = async (projectId: string, nodeKey: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    setIsProcessingNode(nodeKey);
    try {
      const result = await updateProjectOnboardingChecklist(projectId, nodeKey, nextStatus);
      if (result.success) toast({ title: "Registry Stabilized" });
    } finally { setIsProcessingNode(null); }
  };

  const handleApproveIdentity = async (targetUid: string) => {
    if (!user || !targetUid) return;
    setIsProcessingIdentity(targetUid);
    try {
      const result = await approveStaffMember(user.uid, targetUid);
      if (result.success) {
        toast({ title: "Identity Approved", description: "Personnel node clinically activated." });
      } else {
        toast({ variant: "destructive", title: "Approval Refused", description: result.error });
      }
    } finally {
      setIsProcessingIdentity(null);
    }
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto animate-fade-in-up">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-border/10"><p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p></div>
        <div className="flex gap-4">
           {indexUrl && <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive text-white text-[10px] uppercase font-black tracking-widest h-11 px-6 rounded-xl">Create Index</Button>}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-border/50 h-11 px-6 text-[10px] font-black uppercase tracking-widest">Copy Error</Button>
        </div>
      </div>
    );
  };

  if (!hasMounted || !permissionsLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Syncing Hub...</p>
      </div>
    );
  }

  if (isStaffMember === false && !isStaffMember) {
     // Non-staff can only see projects
     if (activeTab !== 'projects') setActiveTab('projects');
  }

  return (
    <div className="space-y-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">Onboarding Hub</h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">Complete the strategic steps to initialize project and personnel nodes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 border-l-4 border-primary bg-primary/5 shadow-2xl">
           <Layers className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.total}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Projects in Setup</p>
        </Card>
        <Card className="border-none glass-card p-8"><Target className="w-8 h-8 text-accent mb-6" /><p className="text-4xl font-black tracking-tighter">{stats.planning}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Planning Stage</p></Card>
        <Card className="border-none glass-card p-8"><Users className="w-8 h-8 text-orange-500 mb-6" /><p className="text-4xl font-black tracking-tighter">{stats.identityPending}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Identity Onboarding</p></Card>
        <Card className="border-none glass-card p-8"><Zap className="w-8 h-8 text-green-500 mb-6" /><p className="text-4xl font-black tracking-tighter">{stats.ready}</p><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Ready to Start</p></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
           <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/40 backdrop-blur-sm h-auto inline-flex">
              <TabsTrigger value="projects" className="px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest">Project Discovery</TabsTrigger>
              {isStaffMember && <TabsTrigger value="identities" className="px-8 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest">Identity Mesh</TabsTrigger>}
           </TabsList>
           <div className="relative w-full lg:max-w-md">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Search registry..." className="pl-12 h-12 rounded-2xl bg-background/50" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
           </div>
        </div>

        <TabsContent value="projects" className="animate-fade-in-up space-y-8">
           {projectError ? (
             <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
               <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
               <div className="space-y-2"><p className="text-sm font-black uppercase tracking-widest text-destructive">Discovery Mesh Failure</p></div>
               {renderDiagnosticPanel(projectError)}
               <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}><RotateCcw className="w-4 h-4" /> Retry Handshake</Button>
             </div>
           ) : filteredProjects.length === 0 ? (
             <EmptyState icon={ClipboardList} title="Registry Quiescent" description="No projects resolved in the discovery phase." />
           ) : (
             <div className="grid grid-cols-1 gap-6">
               {filteredProjects.map((p) => {
                 const clientNode = clients.find(c => c.id === p.clientId);
                 const agreementNode = agreements.find(a => a.projectId === p.id && !a.isDeleted);
                 const checklist = p.onboardingChecklist || {};
                 const mandatoryKeys = requirementNodes.filter((r: any) => r.metadata?.isMandatory).map((r: any) => r.metadata?.onboardingKey);
                 const completedCount = mandatoryKeys.filter((key: string) => checklist[key] === 'COMPLETED').length + (agreementNode?.status === 'COMPLETED' ? 1 : 0);
                 const progressValue = Math.round((completedCount / (mandatoryKeys.length + 1)) * 100);
                 
                 return (
                   <Card className="border-none glass-card group hover:bg-primary/[0.02] transition-all duration-500 overflow-hidden" key={p.id}>
                     <CardContent className="p-8 flex flex-col lg:flex-row items-center justify-between gap-10">
                        <div className="flex items-center gap-8 flex-1 min-w-0">
                          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                             <Building2 className="w-7 h-7 text-primary" />
                          </div>
                          <div className="space-y-2 min-w-0 flex-1">
                             <div className="flex items-center gap-3">
                                <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors truncate uppercase leading-none">{p.title}</h3>
                                <Badge variant="outline" className="font-mono text-[8px] opacity-40 uppercase">{p.displayId}</Badge>
                             </div>
                             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{clientNode?.company || p.clientName || 'Partner Entity'}</p>
                          </div>
                        </div>

                        <div className="w-full lg:w-64 space-y-2 shrink-0">
                           <div className="flex justify-between items-end"><span className="text-[9px] font-black uppercase opacity-40">Ready Score</span><span className="text-sm font-black">{progressValue}%</span></div>
                           <Progress value={progressValue} className="h-1" />
                        </div>

                        <div className="flex items-center gap-4">
                           <StatusIndicator label={p.status} status={p.status} />
                           <Button onClick={() => {
                             const projectWithLinks = { ...p, client: clientNode, agreement: agreementNode };
                             setSelectedProject(projectWithLinks);
                             setIsDetailOpen(true);
                           }} variant="ghost" className="rounded-xl h-10 px-6 gap-2 font-black uppercase text-[10px] tracking-widest">Details <Info className="w-3.5 h-3.5" /></Button>
                           <Link href={`/dashboard/projects/${p.id}`}><Button className="h-10 px-6 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl">Hub <ArrowUpRight className="w-4 h-4" /></Button></Link>
                        </div>
                     </CardContent>
                   </Card>
                 );
               })}
             </div>
           )}
        </TabsContent>

        <TabsContent value="identities" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden shadow-2xl">
             <div className="overflow-x-auto custom-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-10">Identity Node</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Pill Status</TableHead>
                      <TableHead className="text-center">Progress</TableHead>
                      <TableHead>Pending Mission</TableHead>
                      <TableHead className="text-right pr-10">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIdentities.map((r) => (
                      <TableRow key={r.id} className="group hover:bg-secondary/5 transition-all">
                        <TableCell className="pl-10">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10">
                                 {r.type === 'STAFF' ? <Users className="w-5 h-5 text-primary" /> : <UserCheck className="w-5 h-5 text-accent" />}
                              </div>
                              <div className="min-w-0">
                                 <p className="font-bold text-sm truncate">{r.name}</p>
                                 <p className="text-[10px] font-mono opacity-40 uppercase truncate">{r.email}</p>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] font-black uppercase">{r.type}</Badge></TableCell>
                        <TableCell><StatusIndicator status={r.status} label={r.status} /></TableCell>
                        <TableCell className="text-center">
                           <div className="w-24 mx-auto space-y-1">
                              <Progress value={r.progress} className="h-1" />
                              <span className="text-[8px] font-black opacity-40">{r.progress}%</span>
                           </div>
                        </TableCell>
                        <TableCell><span className={cn("text-[10px] font-bold uppercase tracking-widest", r.progress < 100 ? "text-primary" : "text-muted-foreground opacity-40")}>{r.pendingAction}</span></TableCell>
                        <TableCell className="text-right pr-10">
                           <div className="flex justify-end gap-3">
                              {r.status === 'PENDING_APPROVAL' && isStaffMember && (
                                <Button 
                                  onClick={() => handleApproveIdentity(r.uid)} 
                                  disabled={isProcessingIdentity === r.uid}
                                  className="h-9 px-4 rounded-xl bg-primary text-white font-black uppercase text-[8px] tracking-widest shadow-lg"
                                >
                                   {isProcessingIdentity === r.uid ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-2" />}
                                   Approve Node
                                </Button>
                              )}
                              <span className="text-[10px] font-black text-muted-foreground uppercase self-center opacity-40">
                                 {r.updatedAt ? format(r.updatedAt.toDate ? r.updatedAt.toDate() : new Date(r.updatedAt), 'MMM dd') : '---'}
                              </span>
                           </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredIdentities.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="p-24 text-center text-xs font-black uppercase text-muted-foreground opacity-30">No identity nodes resolved in current mesh</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
             </div>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog onOpenChange={setIsDetailOpen} open={isDetailOpen}>
        <DialogContent className="glass-card border-none max-w-5xl rounded-[3rem] p-0 overflow-hidden flex flex-col h-[90vh]">
          {selectedProject && (
            <>
              <header className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
                 <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                       <Badge className="text-primary border-primary/20 bg-primary/5 uppercase font-black" variant="outline">{selectedProject.displayId}</Badge>
                       <StatusIndicator label={selectedProject.status} status={selectedProject.status} />
                    </div>
                    <DialogTitle className="text-4xl font-black tracking-tight leading-none uppercase">{selectedProject.title}</DialogTitle>
                 </div>
                 <Button className="rounded-xl h-12 w-12" onClick={() => setIsDetailOpen(false)} size="icon" variant="ghost"><X className="w-6 h-6" /></Button>
              </header>
              <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                 <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12 border-r border-border/20">
                    <div className="space-y-8">
                       <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Readiness Checklist</h3>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <button className={cn("flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left relative overflow-hidden group", selectedProject.agreement?.status === 'COMPLETED' ? "bg-green-500/5 border-green-500/20" : "bg-primary/5 border-primary/20 shadow-xl")} onClick={() => router.push(`/dashboard/agreements/${selectedProject.agreement?.id || ''}`)}>
                             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-transform", selectedProject.agreement?.status === 'COMPLETED' ? "bg-green-500 text-white" : "bg-primary text-white")}><FileSignature className="w-5 h-5" /></div>
                             <div className="space-y-0.5 flex-1"><span className="text-[10px] font-black uppercase tracking-widest block">Service Agreement</span><p className="text-[8px] font-black uppercase text-primary animate-pulse">{selectedProject.agreement?.status || 'AWAITING DISPATCH'}</p></div>
                          </button>
                          {requirementNodes.map((req: any) => {
                            const key = req.metadata?.onboardingKey;
                            const isComplete = selectedProject.onboardingChecklist?.[key] === 'COMPLETED';
                            const Icon = ICON_MAP[req.icon] || ClipboardList;
                            return (
                              <button key={req.id} className={cn("flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left group", isComplete ? "bg-green-500/5 border-green-500/20" : "bg-secondary/5 border-transparent hover:border-primary/20", isProcessingNode === key && "animate-pulse")} onClick={() => handleToggleNode(selectedProject.id, key, selectedProject.onboardingChecklist?.[key] || 'PENDING')}>
                                 <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0", isComplete ? "bg-green-500 text-white" : "bg-background")}><Icon className="w-5 h-5" /></div>
                                 <div className="space-y-0.5 flex-1"><span className="text-[10px] font-black uppercase tracking-widest block">{req.title}</span><p className="text-[8px] font-black uppercase opacity-40">{selectedProject.onboardingChecklist?.[key] || 'PENDING'}</p></div>
                              </button>
                            );
                          })}
                       </div>
                    </div>
                 </div>
                 <div className="w-full md:w-80 bg-secondary/5 flex flex-col shrink-0">
                    <header className="p-6 border-b border-border/30 flex items-center gap-3"><History className="w-4 h-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest">Audit Log</h3></header>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6"><OnboardingActivityMesh clientId={selectedProject.clientId} projectId={selectedProject.id} /></div>
                    <footer className="p-6 pt-0"><Link href={`/dashboard/projects/${selectedProject.id}`} className="w-full"><Button className="w-full h-12 rounded-xl shadow-xl bg-primary text-white font-black uppercase text-[10px] gap-3">Open Hub <ArrowRight className="w-4 h-4" /></Button></Link></footer>
                 </div>
              </div>
              <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5"><Button className="px-10 h-14 rounded-2xl font-black uppercase text-[10px] border-border/50" onClick={() => setIsDetailOpen(false)} variant="ghost">Close Viewport</Button></DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">APN BUSINESS OS • UNIFIED ONBOARDING REGISTRY • SECURE IDENTITY MESH</p>
      </div>
    </div>
  );
}
