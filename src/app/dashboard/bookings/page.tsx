'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Search, 
  MoreVertical, 
  Mail, 
  Phone, 
  ArrowUpRight, 
  Clock, 
  Briefcase, 
  Loader2, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Inbox, 
  Zap, 
  DollarSign, 
  FileText, 
  Target, 
  Globe, 
  Info, 
  X, 
  ShieldCheck, 
  ChevronRight, 
  PlusCircle, 
  History, 
  Link as LinkIcon, 
  Archive, 
  ArrowRight, 
  Palette, 
  Rocket, 
  ExternalLink, 
  Save, 
  Filter, 
  RotateCcw, 
  User,
  FileCheck2,
  Lock,
  Download,
  ShieldAlert,
  BadgeCheck,
  File as FileIcon,
  Terminal,
  Copy
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { where, orderBy } from 'firebase/firestore';
import { acceptBookingMission, updateBookingStatus } from '@/app/actions/booking';
import { usePermissions } from '@/hooks/use-permissions';

const STATUS_OPTIONS = ['ALL', 'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'QUOTED', 'ACCEPTED', 'REJECTED', 'CONVERTED'];

/**
 * APN Administrative Intake Registry - STABILIZED v7.5
 * 
 * High-fidelity command node for mission-critical service requests.
 * FIXED: Resolved Registry Sync issue by adding composite index and explicit orderBy node.
 */
export default function AdminBookingRegistry() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  
  const { user } = useUser();
  const { toast } = useToast();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();

  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // --- REGISTRY HANDSHAKE MESH ---
  // Using explicit orderBy to align with the required composite index
  const { data: bookings, loading, error } = useQueryMesh<any>('bookings', [
    where('isDeleted', '==', false),
    orderBy('createdAt', 'desc')
  ]);
  
  const { data: services } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published')
  ]);

  const { data: addOns } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'ADDON'),
    where('isDeleted', '==', false)
  ]);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter(b => ['SUBMITTED', 'UNDER_REVIEW'].includes(b.status)).length,
      priority: bookings.filter(b => b.advancePayment).length,
      converted: bookings.filter(b => b.status === 'CONVERTED').length
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b: any) => {
      const matchesSearch = b.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.displayId?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  const handleOpenDetails = (booking: any) => {
    setSelectedBooking(booking);
    setAdminNote(booking.adminNote || '');
    setIsDetailsOpen(true);
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedBooking) return;
    setIsProcessingAction(true);
    try {
      const res = await updateBookingStatus(selectedBooking.id, status, adminNote);
      if (res.success) {
        toast({ title: "Status Updated", description: `Registry node stabilized as ${status}.` });
        setIsDetailsOpen(false);
      }
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleAcceptMission = async () => {
    if (!selectedBooking) return;
    setIsProcessingAction(true);
    try {
      const result = await acceptBookingMission(selectedBooking.id);
      if (result.success) {
        toast({ title: "Mission Synchronized", description: "The project has been initialized and added to the registry." });
        setIsDetailsOpen(false);
      } else {
        toast({ variant: "destructive", title: "Transition Failed", description: result.error });
      }
    } finally {
      setIsProcessingAction(false);
    }
  };

  const selectedAddOnNodes = useMemo(() => {
    if (!selectedBooking?.selectedAddOnIds || !addOns) return [];
    return addOns.filter(a => selectedBooking.selectedAddOnIds.includes(a.id));
  }, [selectedBooking, addOns]);

  const financialMetrics = useMemo(() => {
    if (!selectedBooking) return { subtotal: 0, tax: 0, total: 0 };
    const basePrice = parseFloat(selectedBooking.metadata?.basePrice?.toString() || '0') || 0;
    let addOnsTotal = 0;
    if (selectedBooking.resolvedAddOns?.length > 0) {
       addOnsTotal = selectedBooking.resolvedAddOns.reduce((acc: number, curr: any) => acc + (curr.stabilizedPrice || 0), 0);
    } else {
       addOnsTotal = selectedAddOnNodes.reduce((acc, curr) => acc + (parseFloat(curr.metadata?.basePrice?.toString() || '0') || 0), 0);
    }
    const subtotal = basePrice + addOnsTotal;
    const tax = subtotal * 0.13;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [selectedBooking, selectedAddOnNodes]);

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];
    const errorCode = (err as any).code || 'FIRESTORE_EXCEPTION';

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 animate-fade-in-up text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="space-y-4">
           <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl border border-destructive/10">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Status Code</span>
              <Badge variant="destructive" className="font-mono text-[10px] uppercase">{errorCode}</Badge>
           </div>
           <div className="p-4 bg-background/50 rounded-xl border border-border/10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
              <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
           </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Intake Registry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Intake Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Orchestrate incoming discovery missions and priority project nodes.
          </p>
        </div>
      </div>

      {/* Telemetry Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/10">
           <Inbox className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.total}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Registry Nodes</p>
        </Card>
        <Card className="border-none glass-card p-8 border-l-4 border-orange-500">
           <Zap className="w-8 h-8 text-orange-500 mb-6 animate-pulse" />
           <p className="text-4xl font-black tracking-tighter text-orange-600">{stats.pending}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Review</p>
        </Card>
        <Card className="border-none glass-card p-8 border-l-4 border-accent">
           <TrendingUp className="w-8 h-8 text-accent mb-6" />
           <p className="text-4xl font-black tracking-tighter text-accent">{stats.priority}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Priority Missions</p>
        </Card>
        <Card className="border-none glass-card p-8 border-l-4 border-green-500">
           <CheckCircle2 className="w-8 h-8 text-green-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter text-green-600">{stats.converted}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Converted Hubs</p>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Liaison, Company, or ID..." 
            className="pl-12 h-12 rounded-2xl bg-background/50 border-border/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-3 px-4 py-2 bg-secondary/10 rounded-2xl border border-border/50">
             <Filter className="w-4 h-4 text-muted-foreground" />
             <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48 h-10 border-none bg-transparent shadow-none font-bold text-[10px] uppercase tracking-widest">
                   <SelectValue placeholder="Status Protocol" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                   {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                </SelectContent>
             </Select>
          </div>
          <Button variant="ghost" onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }} className="h-12 px-6 rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest flex items-center hover:bg-secondary/50 transition-all">
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
        </div>
      </div>

      {error ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-3xl">
           <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
           <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
           {renderDiagnosticPanel(error)}
           <Button variant="outline" className="mt-6 rounded-xl" onClick={() => window.location.reload()}>Retry Handshake</Button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState 
          icon={Calendar} 
          title="Registry Quiescent" 
          description="No incoming service requests resolved for the current parameters." 
        />
      ) : (
        <Card className="border-none glass-card overflow-hidden shadow-2xl">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="bg-secondary/10 border-b border-border/10">
                <tr>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intake Node / ID</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Identity Node</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Technical Module</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Stabilized</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                  <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground pr-8">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {filteredBookings.map((booking: any) => (
                  <tr key={booking.id} className="group hover:bg-secondary/5 transition-all">
                    <td className="p-6 pl-8">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                          booking.advancePayment ? "bg-primary/10 border-primary/20 text-primary shadow-xl scale-105" : "bg-secondary/10 border-border/50"
                        )}>
                          {booking.advancePayment ? <Zap className="w-6 h-6 fill-current" /> : <Calendar className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="font-black text-sm group-hover:text-primary transition-colors uppercase truncate max-w-[200px]">{booking.company || 'Private Entity'}</p>
                          <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-1">{booking.displayId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                       <div className="space-y-0.5">
                          <p className="font-bold text-xs text-foreground/80">{booking.name}</p>
                          <p className="text-[10px] text-muted-foreground opacity-60 uppercase">{booking.email}</p>
                       </div>
                    </td>
                    <td className="p-6">
                       <Badge variant="outline" className="text-[8px] uppercase tracking-widest bg-primary/5 border-primary/20 text-primary font-black">
                         {services.find((s: any) => s.id === booking.serviceId)?.title || 'Custom Discovery'}
                       </Badge>
                    </td>
                    <td className="p-6 text-center">
                       <span className="text-[10px] font-bold text-muted-foreground uppercase">
                         {booking.createdAt ? format(booking.createdAt.toDate ? booking.createdAt.toDate() : new Date(booking.createdAt), 'MMM dd, yyyy') : 'Recently'}
                       </span>
                    </td>
                    <td className="p-6">
                       <StatusIndicator 
                        status={booking.status} 
                        label={booking.status} 
                       />
                    </td>
                    <td className="p-6 text-right pr-8">
                       <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDetails(booking)} className="gap-2 text-[9px] font-black uppercase tracking-widest rounded-xl h-9 px-4 hover:bg-primary hover:text-white transition-all">
                            Details <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                               <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9 border border-border/30"><MoreVertical className="w-4 h-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                               <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-3 opacity-60">Mission Control</DropdownMenuLabel>
                               <DropdownMenuItem onClick={() => handleOpenDetails(booking)} className="rounded-xl px-4 py-2 font-bold gap-3 text-xs cursor-pointer"><Edit3 className="w-4 h-4" /> Review Node</DropdownMenuItem>
                               <DropdownMenuItem onClick={() => handleAcceptMission()} className="rounded-xl px-4 py-2 font-bold gap-3 text-xs text-primary cursor-pointer"><CheckCircle2 className="w-4 h-4" /> Convert to Hub</DropdownMenuItem>
                               <DropdownMenuSeparator className="bg-border/30" />
                               <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-xs text-destructive cursor-pointer">
                                 <Trash2 className="w-4 h-4" /> Purge Registry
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

      {/* Details Viewport */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none max-w-6xl rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
          <div className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start shrink-0">
             <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                   <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black text-[9px] tracking-widest">{selectedBooking?.displayId}</Badge>
                   <StatusIndicator status={selectedBooking?.status} label={selectedBooking?.status} />
                </div>
                <DialogTitle className="text-4xl font-black tracking-tight uppercase leading-none">{selectedBooking?.company || selectedBooking?.name}</DialogTitle>
                <div className="flex flex-wrap items-center gap-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 pt-2">
                   <span className="flex items-center gap-2"><User className="w-4 h-4 text-primary" /> {selectedBooking?.name}</span>
                   <span className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> {selectedBooking?.email}</span>
                   <span className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> {selectedBooking?.phone || 'N/A'}</span>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl h-12 w-12"><X className="w-8 h-8" /></Button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-16">
             {/* Stage 1-3 Discovery Summary */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-10">
                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <Zap className="w-4 h-4" /> Technical Protocol
                      </h4>
                      <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                         <p className="text-lg font-black uppercase leading-tight">{services.find((s: any) => s.id === selectedBooking?.serviceId)?.title || 'Custom Discovery'}</p>
                         <p className="text-xs font-bold text-primary mt-2">{selectedBooking?.packageName || 'Professional Tier'}</p>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <PlusCircle className="w-4 h-4" /> Enhancement Mesh (Add-Ons)
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                         {selectedAddOnNodes.length > 0 ? selectedAddOnNodes.map(addon => {
                           const resolvedRecord = selectedBooking?.resolvedAddOns?.find((r: any) => r.id === addon.id);
                           const displayPrice = resolvedRecord?.stabilizedPrice || addon.metadata?.basePrice || '---';
                           
                           return (
                             <div key={addon.id} className="p-4 bg-background border border-border/50 rounded-xl flex justify-between items-center group hover:border-primary/20 transition-all">
                                <div className="flex items-center gap-3">
                                   <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary"><BadgeCheck className="w-4 h-4" /></div>
                                   <span className="text-xs font-bold uppercase">{addon.title}</span>
                                </div>
                                <span className="text-[10px] font-black text-primary">${displayPrice}</span>
                             </div>
                           );
                         }) : (
                           <p className="p-6 text-center text-[10px] font-black uppercase text-muted-foreground border-2 border-dashed border-border/30 rounded-2xl">No enhancements selected.</p>
                         )}
                      </div>
                   </div>
                </div>

                <div className="space-y-10">
                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-accent flex items-center gap-2">
                         <Globe className="w-4 h-4" /> Digital Infrastructure
                      </h4>
                      <div className="space-y-4">
                         <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 flex justify-between items-center">
                            <div className="space-y-0.5">
                               <p className="text-[8px] font-black uppercase opacity-40">Existing Mesh</p>
                               <p className="text-xs font-bold truncate max-w-[200px]">{selectedBooking?.existingWebsite || 'NONE RESOLVED'}</p>
                            </div>
                            {selectedBooking?.existingWebsite && (
                               <Button variant="ghost" size="icon" onClick={() => window.open(selectedBooking.existingWebsite)} className="h-8 w-8">
                                  <ExternalLink className="w-4 h-4" />
                               </Button>
                            )}
                         </div>
                         <div className="p-5 bg-secondary/5 rounded-2xl border border-border/50 flex justify-between items-center">
                            <div className="space-y-0.5">
                               <p className="text-[8px] font-black uppercase opacity-40">Branding Status</p>
                               <p className="text-xs font-black uppercase text-primary">{selectedBooking?.brandingStatus || 'READY'}</p>
                            </div>
                            <Palette className="w-4 h-4 opacity-20" />
                         </div>
                      </div>
                   </div>
                   
                   <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 space-y-6 shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none rotate-12"><DollarSign className="w-24 h-24" /></div>
                      <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-primary border-b border-primary/10 pb-4">Capital Ledger</h4>
                      <div className="space-y-3 relative z-10">
                         <div className="flex justify-between items-center text-[10px] font-bold opacity-60 uppercase tracking-widest">
                            <span>Base Subtotal</span>
                            <span>CAD ${financialMetrics.subtotal.toLocaleString()}</span>
                         </div>
                         <div className="flex justify-between items-center text-[10px] font-bold opacity-60 uppercase tracking-widest">
                            <span>Tax Mesh (13%)</span>
                            <span>CAD ${financialMetrics.tax.toLocaleString()}</span>
                         </div>
                         <div className="h-px w-full bg-primary/10 my-4" />
                         <div className="flex justify-between items-end">
                            <span className="text-xs font-black uppercase tracking-widest text-primary">Total Investment</span>
                            <span className="text-4xl font-black tracking-tighter leading-none">CAD ${financialMetrics.total.toLocaleString()}</span>
                         </div>
                         <div className="pt-6 border-t border-primary/10">
                            <div className={cn(
                              "p-4 rounded-2xl border flex items-center justify-between shadow-xl",
                              selectedBooking?.paymentStatus === 'succeeded' ? "bg-green-500/10 border-green-500/20" : "bg-orange-500/5 border-orange-500/20"
                            )}>
                               <div>
                                  <p className="text-[9px] font-black uppercase opacity-60">Priority Deposit</p>
                                  <p className={cn("text-xl font-black", selectedBooking?.paymentStatus === 'succeeded' ? "text-green-600" : "text-orange-600")}>
                                     CAD ${selectedBooking?.authoritativeAmount || 500}.00
                                  </p>
                               </div>
                               {selectedBooking?.paymentStatus === 'succeeded' ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <Zap className="w-6 h-6 text-orange-600 animate-pulse" />}
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Stage 5: Mission Narrative */}
             <div className="space-y-6">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                   <Target className="w-4 h-4" /> Technical Discovery Brief
                </h4>
                <div className="text-sm font-medium text-muted-foreground leading-relaxed font-medium bg-secondary/5 p-10 rounded-[2.5rem] border border-border/40 shadow-inner italic">
                   {selectedBooking?.requirements || "No tactical narrative established for this mission node."}
                </div>
             </div>

             {/* Stage 6: Artifacts & References */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <LinkIcon className="w-4 h-4" /> Reference Mesh
                      </h4>
                      <div className="p-6 bg-secondary/5 rounded-[2rem] border border-border/50 text-xs font-medium leading-relaxed opacity-80 break-all whitespace-pre-wrap">
                         {selectedBooking?.referenceLinks || "No reference links propagated."}
                      </div>
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <FileCheck2 className="w-4 h-4" /> Binary Registry (Artifacts)
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                         {selectedBooking?.fileUrls?.length > 0 ? selectedBooking.fileUrls.map((file: any, idx: number) => (
                           <div key={idx} className="p-4 bg-background border border-border/50 rounded-2xl flex items-center justify-between group hover:border-primary/20 transition-all shadow-sm">
                              <div className="flex items-center gap-4 min-w-0">
                                 <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                                    <FileIcon className="w-4.5 h-4.5 text-primary opacity-60" />
                                 </div>
                                 <div className="min-w-0">
                                    <p className="text-xs font-bold truncate">{file.name}</p>
                                    <p className="text-[8px] font-black uppercase text-muted-foreground opacity-40">Artifact node</p>
                                 </div>
                              </div>
                              <Button variant="ghost" size="icon" onClick={() => window.open(file.url, '_blank')} className="h-9 w-9 rounded-xl hover:bg-primary hover:text-white transition-all"><Download className="w-4 h-4" /></Button>
                           </div>
                         )) : (
                           <p className="p-10 text-center border-2 border-dashed border-border/30 rounded-[2rem] opacity-30 text-[10px] font-black uppercase">No binary nodes stabilized</p>
                         )}
                      </div>
                   </div>
                </div>

                <div className="space-y-8">
                   <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <ShieldCheck className="w-4 h-4" /> Compliance Mesh (Legal Handshake)
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                         {[
                           { key: 'agreement', label: 'Service Agreement' },
                           { key: 'privacy', label: 'Privacy Policy' },
                           { key: 'terms', label: 'Terms & Conditions' },
                           { key: 'cookies', label: 'Cookie Policy' }
                         ].map((policy) => {
                           const isAccepted = selectedBooking?.legalConsent?.[policy.key] === true;
                           return (
                             <div key={policy.key} className={cn(
                               "p-4 rounded-xl border transition-all",
                               isAccepted ? "bg-green-500/5 border-green-500/20" : "bg-destructive/5 border-destructive/20"
                             )}>
                                <div className="flex items-center gap-3">
                                   {isAccepted ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <ShieldAlert className="w-4 h-4 text-destructive" />}
                                   <span className="text-[10px] font-black uppercase tracking-widest">{policy.label}</span>
                                </div>
                                <Badge variant={isAccepted ? 'success' : 'destructive'} className="text-[7px] h-4">
                                   {isAccepted ? 'STABILIZED' : 'NODE MISSING'}
                                </Badge>
                             </div>
                           );
                         })}
                      </div>
                      <div className="text-center">
                         <p className="text-[8px] font-black text-muted-foreground uppercase opacity-40">Stabilization Timestamp: {selectedBooking?.legalConsent?.stabilizedAt ? format(selectedBooking.legalConsent.stabilizedAt.toDate(), 'PPpp') : '---'}</p>
                      </div>
                   </div>

                   <div className="space-y-6 pt-6 border-t border-border/10">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                         <PlusCircle className="w-4 h-4" /> Administrative Decision
                      </h4>
                      <div className="space-y-4">
                         <Select value={selectedBooking?.status} onValueChange={handleUpdateStatus}>
                           <SelectTrigger className="h-12 rounded-xl bg-background border-primary/20 focus:border-primary shadow-xl">
                              <SelectValue placeholder="Update Status Protocol" />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {STATUS_OPTIONS.filter(s => s !== 'ALL').map(status => (
                                <SelectItem key={status} value={status}>{status}</SelectItem>
                              ))}
                           </SelectContent>
                         </Select>
                         <Textarea 
                           placeholder="Registry internal note..." 
                           className="min-h-[120px] rounded-2xl bg-secondary/5 text-xs font-medium"
                           value={adminNote}
                           onChange={e => setAdminNote(e.target.value)}
                         />
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5 shrink-0">
             <div className="flex w-full justify-between items-center">
                <Button variant="ghost" onClick={() => setIsDetailsOpen(false)} disabled={isProcessingAction} className="rounded-xl px-8 h-12">Close Hub</Button>
                {selectedBooking?.status !== 'CONVERTED' && (
                  <div className="flex gap-4">
                    <Button 
                      variant="outline"
                      onClick={() => handleUpdateStatus(selectedBooking.status)}
                      disabled={isProcessingAction}
                      className="rounded-xl h-12 px-8 font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary"
                    >
                       <Save className="w-4 h-4 mr-2" /> Save Notes
                    </Button>
                    <Button 
                      onClick={handleAcceptMission} 
                      disabled={isProcessingAction}
                      className="px-12 shadow-3xl h-12 bg-primary text-white rounded-xl font-black uppercase text-[10px] tracking-[0.1em] gap-3"
                    >
                      {isProcessingAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4 fill-current" />}
                      Finalize Mission Conversion
                    </Button>
                  </div>
                )}
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}