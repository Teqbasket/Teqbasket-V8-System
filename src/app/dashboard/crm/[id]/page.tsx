'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Briefcase, 
  CreditCard, 
  DollarSign, 
  FileText, 
  Mail, 
  MessageSquare, 
  Star, 
  Activity, 
  StickyNote, 
  Settings, 
  ExternalLink,
  MapPin,
  Phone,
  Globe,
  Loader2,
  CalendarDays,
  ShieldCheck,
  User,
  Plus,
  Paperclip,
  Clock,
  Inbox,
  AlertCircle,
  Smartphone,
  CheckCircle2,
  TrendingUp,
  FileSignature,
  FileCheck,
  FileSearch,
  Zap,
  Info,
  History,
  Archive,
  ArrowUpRight,
  Terminal,
  Copy,
  RotateCcw,
  ChevronRight,
  Download
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { EmailMessage } from '@/types/domain';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';

/**
 * APN Client Command Center - STABILIZED v6.2
 * 
 * Clinical 360-degree viewport for enterprise relationships.
 * Orchestrates real-time registry nodes across 11 strategic tabs.
 * FIXED: Temporal resolution crash (toDate is not a function).
 * HARDENED: Diagnostic mesh implemented for missing registry indexes.
 */
export default function ClientProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { profile: currentUserProfile, isLoaded: permissionsLoaded } = usePermissions();
  
  const isStaffMember = permissionsLoaded && currentUserProfile?.roles?.some((r: string) => r !== 'CLIENT');

  // 1. Core Identity Registry Handshake
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', id as string);
  
  // 2. Data Mesh Constraints
  const standardConstraints = useMemo(() => [
    where('clientId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ], [id]);

  // 3. Multi-Registry Real-time Synchronization
  const { data: projects, loading: loadingProjects, error: errorProjects } = useQueryMesh<any>('projects', standardConstraints);
  const { data: invoices, loading: loadingInvoices, error: errorInvoices } = useQueryMesh<any>('invoices', standardConstraints);
  const { data: payments, loading: loadingPayments, error: errorPayments } = useQueryMesh<any>('income', standardConstraints);
  const { data: agreements, loading: loadingAgreements, error: errorAgreements } = useQueryMesh<any>('agreements', standardConstraints);
  const { data: documents, loading: loadingDocuments, error: errorDocuments } = useQueryMesh<any>('documents', standardConstraints);
  const { data: emails, loading: loadingEmails, error: errorEmails } = useQueryMesh<any>('emails', standardConstraints);
  const { data: reviews, loading: loadingReviews, error: errorReviews } = useQueryMesh<any>('reviews', standardConstraints);
  
  // Specialized Mesh Queries
  const { data: smsLogs, loading: loadingSms, error: errorSms } = useQueryMesh<any>('sms_ledger', [
    where('recipientUid', '==', id), 
    orderBy('createdAt', 'desc')
  ]);
  const { data: activityLogs, loading: loadingActivity, error: errorActivity } = useQueryMesh<any>('auditLogs', [
    where('metadata.clientId', '==', id),
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ]);

  // --- TEMPORAL RESOLUTION KERNEL ---
  const resolveDate = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    if (val && typeof val === 'object' && val._seconds !== undefined) {
      return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
    }
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  };

  // --- DIAGNOSTIC HELPERS ---
  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-4 p-6 bg-destructive/5 rounded-2xl border border-destructive/20 space-y-4 text-left max-w-xl mx-auto">
        <div className="flex items-center gap-3 border-b border-destructive/10 pb-3">
           <Terminal className="w-4 h-4 text-destructive" />
           <h4 className="text-[10px] font-black uppercase tracking-widest text-destructive">Technical Discovery Node</h4>
        </div>
        <div className="p-3 bg-background/50 rounded-lg border border-destructive/10">
           <p className="text-[9px] font-black uppercase opacity-60 mb-1">Narrative</p>
           <p className="text-[11px] font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-3">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} variant="outline" size="sm" className="h-9 px-4 border-destructive/20 text-destructive text-[9px] font-black uppercase">
                <ExternalLink className="w-3.5 h-3.5 mr-2" /> Create Index
             </Button>
           )}
           <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              navigator.clipboard.writeText(msg);
              toast({ title: "Diagnostics Copied" });
            }}
            className="h-9 px-4 text-destructive text-[9px] font-black uppercase"
           >
              <Copy className="w-3.5 h-3.5 mr-2" /> Copy
           </Button>
        </div>
      </div>
    );
  };

  if (clientLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <User className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary/40" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground animate-pulse">Synchronizing Identity Node...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <EmptyState 
        icon={User}
        title="Node Not Resolved"
        description="The requested client registry entry does not exist or has been clinically purged."
        actionLabel="Return to CRM Mesh"
        onAction={() => router.push('/dashboard/crm')}
      />
    );
  }

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'projects', label: 'Projects', icon: Briefcase, error: errorProjects },
    { id: 'invoices', label: 'Invoices', icon: FileText, error: errorInvoices },
    { id: 'payments', label: 'Payments', icon: CreditCard, error: errorPayments },
    { id: 'agreements', label: 'Agreements', icon: ShieldCheck, error: errorAgreements },
    { id: 'documents', label: 'Documents', icon: FileSearch, error: errorDocuments },
    { id: 'emails', label: 'Emails', icon: Mail, error: errorEmails },
    { id: 'sms', label: 'SMS', icon: Smartphone, error: errorSms },
    { id: 'reviews', label: 'Reviews', icon: Star, error: errorReviews },
    { id: 'activity', label: 'Activity', icon: History, error: errorActivity },
    { id: 'notes', label: 'Notes', icon: StickyNote },
  ];

  return (
    <div className="space-y-12 pb-32 animate-fade-in-up">
      <div className="flex flex-col gap-8">
        <button 
          onClick={() => router.back()}
          className="w-fit flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Registry
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="flex items-center gap-8">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-4 border-background shadow-2xl rounded-[2.5rem] overflow-hidden">
                <AvatarFallback className="text-3xl font-black bg-primary/10 text-primary">
                  {client.company?.charAt(0)}
                </AvatarFallback>
                {client.logo && <AvatarImage src={client.logo} className="object-contain p-2" />}
              </Avatar>
              <div className="absolute -bottom-2 -right-2 p-2 bg-green-500 rounded-xl border-4 border-background shadow-lg">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9] uppercase">
                  {client.company}
                </h1>
                <StatusIndicator 
                  status={client.status} 
                  label={client.status} 
                />
              </div>
              <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">
                <span className="flex items-center gap-2 font-mono text-primary/70">{client.displayId}</span>
                <span className="flex items-center gap-2"><Globe className="w-3.5 h-3.5 text-primary" /> {client.name}</span>
                <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-primary" /> {client.email}</span>
                <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-primary" /> {client.phone}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 border-border/50">
              <Settings className="w-4 h-4" /> Identity Ops
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {tabItems.map(item => (
            <TabsTrigger 
              key={item.id} 
              value={item.id} 
              className={cn(
                "px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2 text-[10px] uppercase tracking-widest",
                item.error && "text-destructive"
              )}
            >
              <item.icon className="w-4 h-4" /> {item.label}
              {item.error && <AlertCircle className="w-3 h-3 animate-pulse" />}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* --- 1. OVERVIEW --- */}
        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="border-none glass-card p-10 space-y-10">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase font-headline">
                    <User className="w-6 h-6 text-primary" /> Mission Summary
                  </h3>
                  <p className="text-lg text-muted-foreground font-medium leading-relaxed italic border-l-4 border-primary/20 pl-8 py-2">
                    {client.notes || "No strategic narrative established for this entity node."}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-8 pt-10 border-t border-border/10">
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Registry Activated</p>
                      <p className="font-bold text-sm">
                        {(() => {
                           const d = resolveDate(client.createdAt);
                           return d ? format(d, 'MMMM dd, yyyy') : 'N/A';
                        })()}
                      </p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Main Industry</p>
                      <Badge variant="secondary" className="font-black text-[10px]">{client.name}</Badge>
                   </div>
                </div>
              </Card>
            </div>
            <div className="space-y-8">
               <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/10">
                  <Briefcase className="w-8 h-8 text-primary mb-6" />
                  <p className="text-4xl font-black tracking-tighter">{projects.length}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Active Missions</p>
               </Card>
               <Card className="border-none glass-card p-8">
                  <TrendingUp className="w-8 h-8 text-green-500 mb-6" />
                  <p className="text-4xl font-black tracking-tighter">
                     ${payments.reduce((acc, curr) => acc + (curr.amount || 0), 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Capital Settled</p>
               </Card>
            </div>
          </div>
        </TabsContent>

        {/* --- 2. PROJECTS --- */}
        <TabsContent value="projects" className="animate-fade-in-up">
           {loadingProjects ? (
             <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
           ) : errorProjects ? (
             <div className="py-12 text-center">
                <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                {renderDiagnosticPanel(errorProjects)}
             </div>
           ) : projects.length === 0 ? (
             <EmptyState icon={Briefcase} title="Registry Quiescent" description="No project nodes resolved for this identity." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {projects.map((prj: any) => (
                 <Link key={prj.id} href={`/dashboard/projects/${prj.id}`}>
                   <Card className="border-none glass-card hover:scale-[1.02] transition-all duration-500 group overflow-hidden">
                     <CardHeader className="p-10 pb-6 flex flex-row items-start justify-between">
                        <div className="space-y-2">
                           <Badge variant="outline" className="font-mono text-[8px] opacity-60">{prj.displayId}</Badge>
                           <CardTitle className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{prj.title}</CardTitle>
                        </div>
                        <StatusIndicator status={prj.status} label={prj.status} />
                     </CardHeader>
                     <CardContent className="p-10 pt-0 space-y-8">
                        <div className="space-y-3">
                           <div className="flex justify-between items-end">
                              <span className="text-[9px] font-black uppercase text-muted-foreground">Progress</span>
                              <span className="text-xl font-black">{prj.progress}%</span>
                           </div>
                           <Progress value={prj.progress} className="h-1.5" />
                        </div>
                        <div className="flex items-center justify-between pt-6 border-t border-border/10">
                           <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                              <CalendarDays className="w-3.5 h-3.5" /> 
                              {(() => {
                                 const d = resolveDate(prj.targetDate);
                                 return d ? format(d, 'MMM dd, yyyy') : 'TBD';
                              })()}
                           </div>
                           <ChevronRight className="w-4 h-4 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </div>
                     </CardContent>
                   </Card>
                 </Link>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 3. INVOICES --- */}
        <TabsContent value="invoices" className="animate-fade-in-up">
           {loadingInvoices ? (
             <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
           ) : errorInvoices ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Ledger Synchronization Failure</p>
                 {renderDiagnosticPanel(errorInvoices)}
              </div>
           ) : invoices.length === 0 ? (
             <EmptyState icon={FileText} title="Ledger Quiescent" description="No invoice nodes resolved for this identity." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
                <Table>
                  <TableHeader><TableRow><TableHead>Invoice ID</TableHead><TableHead>Mission</TableHead><TableHead>Value</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {invoices.map((inv: any) => (
                      <TableRow key={inv.id}>
                        <TableCell className="font-black text-sm">{inv.displayId}</TableCell>
                        <TableCell className="text-xs font-bold text-muted-foreground truncate max-w-[200px]">{projects.find(p => p.id === inv.projectId)?.title || 'General'}</TableCell>
                        <TableCell className="font-black text-sm">${inv.total?.toLocaleString()}</TableCell>
                        <TableCell className="text-[10px] font-bold uppercase">{inv.dueDate}</TableCell>
                        <TableCell><StatusIndicator status={inv.status} label={inv.status} /></TableCell>
                        <TableCell className="text-right">
                          <Link href={`/dashboard/finances/invoices/${inv.id}`}><Button variant="ghost" size="icon" className="rounded-xl"><ArrowUpRight className="w-4 h-4" /></Button></Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
             </Card>
           )}
        </TabsContent>

        {/* --- 4. PAYMENTS --- */}
        <TabsContent value="payments" className="animate-fade-in-up">
           {loadingPayments ? (
             <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
           ) : errorPayments ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Settlement Mesh Failure</p>
                 {renderDiagnosticPanel(errorPayments)}
              </div>
           ) : payments.length === 0 ? (
             <EmptyState icon={CreditCard} title="Settlement Ledger Empty" description="No verified payment handshakes recorded yet." />
           ) : (
             <div className="space-y-4">
               {payments.map((pay: any) => (
                 <Card key={pay.id} className="border-none glass-card p-6 flex items-center justify-between group hover:bg-primary/[0.02] transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-600">
                          <CheckCircle2 className="w-6 h-6" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest">{pay.displayId}</p>
                          <p className="font-black text-xl leading-none mt-1">${pay.amount?.toLocaleString()}</p>
                          <p className="text-[9px] font-bold text-muted-foreground uppercase mt-2">{pay.paymentMethod} • {pay.date}</p>
                       </div>
                    </div>
                    <Badge variant="outline" className="rounded-xl bg-background px-4 py-2 font-black uppercase text-[10px] tracking-widest opacity-40">Verified Node</Badge>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 5. AGREEMENTS --- */}
        <TabsContent value="agreements" className="animate-fade-in-up">
           {loadingAgreements ? (
             <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
           ) : errorAgreements ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Instrument Registry Failure</p>
                 {renderDiagnosticPanel(errorAgreements)}
              </div>
           ) : agreements.length === 0 ? (
             <EmptyState icon={FileSignature} title="No Instruments Resolved" description="No strategic agreements have been initialized." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {agreements.map((agr: any) => (
                 <Card key={agr.id} className="border-none glass-card p-10 space-y-8 group hover:scale-[1.01] transition-all duration-500">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <Badge variant="outline" className="text-[8px] font-mono opacity-60">{agr.displayId}</Badge>
                          <h4 className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">{agr.title}</h4>
                       </div>
                       <StatusIndicator status={agr.status} label={agr.status} />
                    </div>
                    <div className="pt-6 border-t border-border/10 flex items-center justify-between">
                       <span className="text-[9px] font-black uppercase tracking-widest opacity-40">ID: {agr.id.slice(0, 8)}</span>
                       <Link href={`/dashboard/agreements/${agr.id}`} className="text-[10px] font-black uppercase tracking-widest text-primary hover:gap-3 transition-all flex items-center gap-2">
                          View Instrument <ArrowRight className="w-3.5 h-3.5" />
                       </Link>
                    </div>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 6. DOCUMENTS --- */}
        <TabsContent value="documents" className="animate-fade-in-up">
           {loadingDocuments ? (
             <div className="flex justify-center p-24"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
           ) : errorDocuments ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Document Registry Failure</p>
                 {renderDiagnosticPanel(errorDocuments)}
              </div>
           ) : documents.length === 0 ? (
             <EmptyState icon={FileSearch} title="Registry Quiescent" description="No technical artifacts or reports found." />
           ) : (
             <Card className="border-none glass-card overflow-hidden">
                <Table>
                  <TableHeader><TableRow><TableHead>Artifact Name</TableHead><TableHead>Category</TableHead><TableHead>Added</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {documents.map((doc: any) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-bold text-sm">
                           <div className="flex items-center gap-3">
                              <FileText className="w-4 h-4 text-primary/40" />
                              {doc.title}
                           </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[8px] uppercase">{doc.category}</Badge></TableCell>
                        <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">
                           {(() => {
                              const d = resolveDate(doc.createdAt);
                              return d ? format(d, 'MMM dd, yyyy') : 'Recently';
                           })()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl"><Download className="w-4 h-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
             </Card>
           )}
        </TabsContent>

        {/* --- 7. EMAILS --- */}
        <TabsContent value="emails" className="animate-fade-in-up">
           {loadingEmails ? (
             <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>
           ) : errorEmails ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Correspondence Mesh Failure</p>
                 {renderDiagnosticPanel(errorEmails)}
              </div>
           ) : emails.length === 0 ? (
             <EmptyState icon={Inbox} title="No Correspondence" description="No email logs found for this identity." />
           ) : (
             <div className="space-y-4">
               {emails.map((msg: EmailMessage) => (
                 <Card key={msg.id} className="border-none glass-card p-6 group hover:bg-primary/5 transition-all">
                   <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                            {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                         </div>
                         <div>
                            <p className="font-bold text-sm">{msg.subject}</p>
                            <p className="text-[10px] font-black uppercase text-muted-foreground">
                               {msg.folder} • 
                               {(() => {
                                  const d = resolveDate(msg.timestamp);
                                  return d ? format(d, 'MMM dd, HH:mm') : 'Sync';
                               })()}
                            </p>
                         </div>
                      </div>
                      <Badge variant="outline" className="text-[8px]">{msg.displayId}</Badge>
                   </div>
                   <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed ml-14">
                      {msg.body}
                   </p>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 8. SMS --- */}
        <TabsContent value="sms" className="animate-fade-in-up">
           {loadingSms ? (
             <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>
           ) : errorSms ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">SMS Registry Failure</p>
                 {renderDiagnosticPanel(errorSms)}
              </div>
           ) : smsLogs.length === 0 ? (
             <EmptyState icon={Smartphone} title="No Text Logs" description="No SMS dispatches resolved for this identity." />
           ) : (
             <div className="space-y-4">
               {smsLogs.map((sms: any) => (
                 <Card key={sms.id} className="border-none glass-card p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                       <Smartphone className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-1 flex-1">
                       <div className="flex justify-between items-start">
                          <p className="text-[10px] font-black uppercase text-primary tracking-widest">{sms.event}</p>
                          <span className="text-[9px] font-bold text-muted-foreground uppercase">
                             {(() => {
                                const d = resolveDate(sms.createdAt);
                                return d ? format(d, 'MMM dd, HH:mm') : 'Recently';
                             })()}
                          </span>
                       </div>
                       <p className="text-xs font-medium leading-relaxed">{sms.body}</p>
                    </div>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 9. REVIEWS --- */}
        <TabsContent value="reviews" className="animate-fade-in-up">
           {loadingReviews ? (
             <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>
           ) : errorReviews ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Reputation Mesh Failure</p>
                 {renderDiagnosticPanel(errorReviews)}
              </div>
           ) : reviews.length === 0 ? (
             <EmptyState icon={Star} title="No Feedback" description="No public reviews or feedback nodes resolved." />
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {reviews.map((rev: any) => (
                 <Card key={rev.id} className="border-none glass-card p-8 space-y-6">
                    <div className="flex justify-between items-center">
                       <div className="flex gap-1">
                          {[1,2,3,4,5].map(s => <Star key={s} className={cn("w-4 h-4", s <= rev.rating ? "fill-primary text-primary" : "text-muted-foreground opacity-20")} />)}
                       </div>
                       <StatusIndicator status={rev.status} label={rev.status} />
                    </div>
                    <p className="text-sm font-medium italic leading-relaxed text-muted-foreground">"{rev.content}"</p>
                    <div className="pt-6 border-t border-border/10 flex items-center justify-between">
                       <p className="text-[10px] font-black uppercase tracking-widest">{rev.displayName}</p>
                       <span className="text-[9px] font-bold text-muted-foreground uppercase">
                          {(() => {
                             const d = resolveDate(rev.updatedAt);
                             return d ? format(d, 'MMM dd, yyyy') : 'N/A';
                          })()}
                       </span>
                    </div>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 10. ACTIVITY --- */}
        <TabsContent value="activity" className="animate-fade-in-up space-y-8">
           {loadingActivity ? (
             <div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
           ) : errorActivity ? (
              <div className="py-12 text-center">
                 <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                 <p className="text-sm font-black uppercase tracking-widest text-destructive">Audit Mesh Failure</p>
                 {renderDiagnosticPanel(errorActivity)}
              </div>
           ) : activityLogs.length === 0 ? (
             <EmptyState icon={History} title="No History Found" description="No audit log nodes resolved for this identity." />
           ) : (
             <div className="space-y-4">
               {activityLogs.map((log: any) => (
                 <Card key={log.id} className="border-none glass-card p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center border border-primary/20">
                          <Zap className="w-6 h-6 text-primary" />
                       </div>
                       <div>
                          <p className="font-bold text-sm uppercase tracking-tight">{log.action?.replace(/_/g, ' ')}</p>
                          <p className="text-[9px] font-black uppercase text-muted-foreground mt-1">
                             {log.actorEmail} • 
                             {(() => {
                                const d = resolveDate(log.createdAt);
                                return d ? format(d, 'MMM dd, yyyy HH:mm:ss') : 'LIVE';
                             })()}
                          </p>
                       </div>
                    </div>
                    <Badge variant="outline" className="text-[8px] font-mono opacity-40 uppercase">{log.displayId}</Badge>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* --- 11. NOTES --- */}
        <TabsContent value="notes" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10 space-y-8">
              <div className="flex justify-between items-center">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 font-headline">
                    <StickyNote className="w-6 h-6 text-primary" /> Internal Registry Notes
                 </h3>
              </div>
              <div className="p-8 bg-secondary/5 rounded-[2.5rem] border border-border/40 text-sm font-medium leading-relaxed italic text-muted-foreground whitespace-pre-wrap">
                 {client.internalNotes || "No confidential intelligence established for this identity node."}
              </div>
           </Card>
        </TabsContent>
      </Tabs>
      
      <div className="pt-20 text-center space-y-6 opacity-30 select-none border-t border-border/20">
         <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
         <p className="text-[9px] font-black uppercase tracking-[0.5em] px-4">
            APN BUSINESS OS • REGISTRY COMMAND CENTER • PROTECTED IDENTITY MESH
         </p>
      </div>
    </div>
  );
}
