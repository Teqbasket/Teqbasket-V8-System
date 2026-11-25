'use client';

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  FileSignature, 
  Receipt, 
  Search, 
  Plus, 
  Filter, 
  Download, 
  ExternalLink, 
  Trash2, 
  Loader2, 
  MoreVertical, 
  Paperclip, 
  ShieldCheck, 
  Briefcase, 
  History, 
  FileCheck, 
  FileSearch, 
  ChevronRight, 
  Monitor, 
  Layout, 
  Layers, 
  Zap, 
  Tag, 
  CreditCard, 
  Target,
  Save,
  AlertCircle,
  Terminal,
  Copy,
  RotateCcw,
  RefreshCcw,
  Lock,
  Shield
} from 'lucide-react';
import Link from 'next/link';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useQueryMesh, useFetchMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN Document Center - COMPLIANCE INTEGRATED v2.0
 * 
 * Clinical 360-degree viewport for all production, financial, and legal artifacts.
 * Synchronized with the global legal registry to project strategic instruments.
 */

const DOCUMENT_CATEGORIES = [
  { id: 'AGREEMENT', label: 'Agreements', icon: FileSignature },
  { id: 'LEGAL', label: 'Compliance', icon: ShieldCheck },
  { id: 'INVOICE', label: 'Invoices', icon: FileText },
  { id: 'RECEIPT', label: 'Receipts', icon: Receipt },
  { id: 'PROJECT_REPORT', label: 'Project Reports', icon: Layout },
  { id: 'COMPLETION_REPORT', label: 'Completion Reports', icon: FileCheck },
  { id: 'ASSET', label: 'Assets', icon: Paperclip },
  { id: 'OTHER', label: 'Other', icon: FileSearch },
];

export default function DocumentCenter() {
  const [activeTab, setActiveTab] = useState('AGREEMENT');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user } = useUser();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY CONSTRAINTS MESH ---
  const commonConstraints = useMemo(() => {
    if (!user || !permissionsLoaded) return [where('isDeleted', '==', true)]; 
    const base = [where('isDeleted', '==', false), orderBy('createdAt', 'desc')];
    if (!isStaffMember) {
      base.unshift(where('clientId', '==', user.uid));
    }
    return base;
  }, [isStaffMember, user?.uid, permissionsLoaded]);

  // Multi-Source Data Mesh
  const { data: agreements, loading: loadingAgreements, error: errorAgreements } = useQueryMesh<any>('agreements', commonConstraints, 100, permissionsLoaded);
  const { data: invoices, loading: loadingInvoices, error: errorInvoices } = useQueryMesh<any>('invoices', commonConstraints, 100, permissionsLoaded);
  const { data: media, loading: loadingMedia, error: errorMedia } = useQueryMesh<any>('media', isStaffMember ? [where('isDeleted', '==', false)] : [where('isDeleted', '==', true)], 100, permissionsLoaded && isStaffMember);
  const { data: customDocs, loading: loadingDocs, error: errorDocs } = useQueryMesh<any>('documents', commonConstraints, 100, permissionsLoaded);
  
  // Compliance Mesh Node (Legal Policies)
  const { data: legalNodes, loading: loadingLegal } = useQueryMesh<any>(
    'managed_content', 
    [where('category', '==', 'LEGAL'), where('status', '==', 'published'), where('isDeleted', '==', false)],
    10, 
    permissionsLoaded
  );
  
  const { data: projects } = useQueryMesh<any>('projects', commonConstraints, 100, permissionsLoaded);
  const { data: clients } = useFetchMesh<any>('clients', [], 100, permissionsLoaded && isStaffMember);

  const isLoading = !permissionsLoaded || loadingAgreements || loadingInvoices || (loadingMedia && isStaffMember) || loadingDocs || loadingLegal;
  const anyError = errorAgreements || errorInvoices || (isStaffMember && errorMedia) || errorDocs;

  // Strategic Aggregator Mesh
  const aggregatedDocuments = useMemo(() => {
    if (isLoading) return [];
    
    let list: any[] = [];

    const resolveDate = (val: any) => {
      if (!val) return null;
      if (typeof val.toDate === 'function') return val.toDate();
      if (val instanceof Date) return val;
      if (val && typeof val === 'object' && val._seconds !== undefined) {
        return new Date(val._seconds * 1000 + (val._nanoseconds || 0) / 1000000);
      }
      return new Date(val);
    };

    // 1. Process Agreements
    agreements.forEach(a => list.push({
      id: a.id,
      displayId: a.displayId,
      title: a.title,
      category: 'AGREEMENT',
      url: `/dashboard/agreements/${a.id}`,
      type: 'System Document',
      size: '-',
      date: resolveDate(a.createdAt),
      clientId: a.clientId,
      projectId: a.projectId,
      status: a.status
    }));

    // 2. Process Legal Policies (Registry Instruments)
    legalNodes.forEach(n => list.push({
      id: n.id,
      displayId: n.displayId || 'LEGAL-NODE',
      title: n.title,
      category: 'LEGAL',
      url: `/legal/${n.slug}`,
      type: 'Registry Instrument',
      size: '-',
      date: resolveDate(n.updatedAt || n.createdAt),
      clientId: 'GLOBAL',
      projectId: 'SYSTEM',
      status: 'PUBLISHED'
    }));

    // 3. Process Invoices & Receipts
    invoices.forEach(i => {
      const isReceipt = i.status === 'PAID';
      list.push({
        id: i.id,
        displayId: i.displayId,
        title: `Invoice ${i.displayId}`,
        category: isReceipt ? 'RECEIPT' : 'INVOICE',
        url: `/dashboard/finances/invoices/${i.id}`,
        type: 'System Document',
        size: '-',
        date: resolveDate(i.createdAt),
        clientId: i.clientId,
        projectId: i.projectId,
        status: i.status
      });
    });

    // 4. Process Assets (Media Mesh - Staff Only)
    if (isStaffMember) {
      media.forEach(m => list.push({
        id: m.id,
        displayId: 'ASSET',
        title: m.fileName,
        category: 'ASSET',
        url: m.url,
        type: m.mimeType?.split('/')[1]?.toUpperCase() || 'FILE',
        size: `${Math.round(m.size / 1024)} KB`,
        date: resolveDate(m.createdAt),
        clientId: '',
        projectId: '',
        status: 'STABILIZED'
      }));
    }

    // 5. Process Custom Documents
    customDocs.forEach(d => list.push({
      ...d,
      type: 'Technical Artifact',
      date: resolveDate(d.createdAt)
    }));

    // 6. Search Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(doc => 
        doc.title.toLowerCase().includes(q) || 
        doc.displayId?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [agreements, legalNodes, invoices, media, customDocs, isStaffMember, user?.uid, searchQuery, isLoading]);

  const filteredByTab = aggregatedDocuments.filter(doc => doc.category === activeTab);

  const renderDiagnosticPanel = (error: any) => {
    if (!error || !isStaffMember) return null;
    const indexUrl = error.message.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{error.message}</p>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(error.message); toast({ title: "Copied" }); }} className="rounded-xl border-border/50 h-11 px-6 text-[10px] font-black uppercase">
              <Copy className="w-4 h-4" /> Copy Error
           </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Documents Hub
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Access project reports, agreements, and strategic legal instruments.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search documents by ID or Title..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="AGREEMENT" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/40 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
          {DOCUMENT_CATEGORIES.map(cat => (
            <TabsTrigger 
              key={cat.id} 
              value={cat.id} 
              className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2 text-xs"
            >
              <cat.icon className="w-4 h-4" /> {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="animate-fade-in-up">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-24 gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Registry...</p>
            </div>
          ) : anyError ? (
            <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-[3rem] shadow-2xl space-y-6">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <div className="space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                <p className="text-xs font-medium text-muted-foreground">A technical anomaly is preventing document resolution.</p>
              </div>
              {renderDiagnosticPanel(anyError)}
              <Button variant="outline" className="rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive hover:bg-destructive/5 shadow-xl transition-all" onClick={() => window.location.reload()}>
                <RotateCcw className="w-4 h-4" /> Retry Handshake
              </Button>
            </div>
          ) : filteredByTab.length === 0 ? (
            <EmptyState 
              icon={DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.icon || FileText} 
              title="No Documents Resolved" 
              description={`The ${DOCUMENT_CATEGORIES.find(c => c.id === activeTab)?.label.toLowerCase()} mesh is currently quiescent.`}
            />
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-secondary/5 border-b border-border/30">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Node / ID</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Technical Type</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Weight</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stabilization</th>
                      <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {filteredByTab.map((doc: any) => (
                      <tr key={doc.id} className="group hover:bg-secondary/10 transition-all">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform">
                              {(() => {
                                const Icon = DOCUMENT_CATEGORIES.find(c => c.id === doc.category)?.icon || FileText;
                                return <Icon className="w-5 h-5 text-primary" />;
                              })()}
                            </div>
                            <div>
                              <p className="font-bold text-sm group-hover:text-primary transition-colors">{doc.title}</p>
                              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{doc.displayId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <Badge variant="outline" className="text-[8px] border-primary/20 text-primary/80 font-black">{doc.type || 'System Artifact'}</Badge>
                        </td>
                        <td className="p-6 text-sm font-bold opacity-60 text-center">
                          {doc.size || '-'}
                        </td>
                        <td className="p-6 text-xs font-bold text-muted-foreground uppercase">
                          {doc.date ? format(doc.date, 'MMM dd, yyyy') : 'Recently'}
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end gap-2">
                             <Button variant="ghost" size="icon" onClick={() => window.open(doc.url, '_blank')} className="rounded-xl h-9 w-9">
                               <ExternalLink className="w-4 h-4" />
                             </Button>
                             <DropdownMenu>
                               <DropdownMenuTrigger asChild>
                                 <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9"><MoreVertical className="w-4 h-4" /></Button>
                               </DropdownMenuTrigger>
                               <DropdownMenuContent align="end" className="w-56 glass-card rounded-2xl p-2">
                                 <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2">Document Ops</DropdownMenuLabel>
                                 <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 cursor-pointer" onClick={() => window.open(doc.url, '_blank')}>
                                   <Download className="w-4 h-4" /> Download Node
                                 </DropdownMenuItem>
                               </DropdownMenuContent>
                             </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <div className="pt-20 text-center space-y-4 opacity-40">
        <div className="space-y-2">
          <p className="text-[8px] font-black uppercase tracking-[0.5em]">
            APN-DOC-INST-VERIFIED • REGISTRY NODE 01 • GLOBAL BUSINESS OS
          </p>
          <div className="flex items-center justify-center gap-6">
            <div className="h-[1px] w-20 bg-border" />
            <ShieldCheck className="w-4 h-4" />
            <div className="h-[1px] w-20 bg-border" />
          </div>
        </div>
      </div>
    </div>
  );
}
