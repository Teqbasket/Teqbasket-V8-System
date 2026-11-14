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
  X
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useQueryMesh } from '@/hooks/use-db-client';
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
import { where } from 'firebase/firestore';
import { acceptBookingMission } from '@/app/actions/booking';

/**
 * APN Administrative Intake Registry
 * High-fidelity command node for mission-critical service requests.
 */
export default function AdminBookingRegistry() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  
  const { user } = useUser();
  const { toast } = useToast();

  const { data: bookings, loading, error } = useQueryMesh<any>('bookings');
  
  // Resolving services from managed_content registry
  const { data: services } = useQueryMesh<any>('managed_content', [
    where('category', '==', 'SERVICE'),
    where('status', '==', 'published')
  ]);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'SUBMITTED').length,
      priority: bookings.filter(b => b.advancePayment).length,
      revenue: bookings.filter(b => b.paymentStatus === 'succeeded').length * 500
    };
  }, [bookings]);

  const filteredBookings = bookings.filter((b: any) => 
    b.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.displayId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDetails = (booking: any) => {
    setSelectedBooking(booking);
    setIsDetailsOpen(true);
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

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            Intake Registry
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-xl">
            Forensic management of incoming service requests and priority discovery nodes.
          </p>
        </div>
      </div>

      {/* Telemetry Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-none glass-card p-8 bg-primary/5 border border-primary/10">
           <Inbox className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.total}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Total Intake Nodes</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <Zap className="w-8 h-8 text-accent mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.pending}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Awaiting Discovery</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <TrendingUp className="w-8 h-8 text-green-500 mb-6" />
           <p className="text-4xl font-black tracking-tighter">{stats.priority}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Priority Missions</p>
        </Card>
        <Card className="border-none glass-card p-8">
           <DollarSign className="w-8 h-8 text-primary mb-6" />
           <p className="text-4xl font-black tracking-tighter">${stats.revenue.toLocaleString()}</p>
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Deposits Stabilized</p>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Query Liaison, Company, or ID..." 
            className="pl-12 h-12 rounded-2xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-24"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
      ) : error ? (
        <div className="p-12 text-center glass-card border-destructive/20 bg-destructive/5 rounded-3xl">
           <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
           <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
           <p className="text-xs font-medium text-muted-foreground mt-2">{error.message}</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState 
          icon={Calendar} 
          title="Registry Quiescent" 
          description="No incoming service requests resolved for the current parameters." 
        />
      ) : (
        <Card className="border-none glass-card overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead className="bg-secondary/5 border-b border-border/10">
                <tr>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intake Node / ID</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Liaison Identity</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Service Module</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stabilized</th>
                  <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                  <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {filteredBookings.map((booking: any) => (
                  <tr key={booking.id} className="group hover:bg-secondary/5 transition-all">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500",
                          booking.advancePayment ? "bg-primary/10 border-primary/20 text-primary group-hover:scale-110" : "bg-secondary/10 border-border/50"
                        )}>
                          {booking.advancePayment ? <Zap className="w-6 h-6" /> : <Calendar className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="font-bold text-sm group-hover:text-primary transition-colors">{booking.company || 'Private Entity'}</p>
                          <p className="text-[9px] font-mono text-muted-foreground uppercase mt-1">{booking.displayId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                       <div className="space-y-1">
                          <p className="text-xs font-bold">{booking.name}</p>
                          <p className="text-[10px] text-muted-foreground">{booking.email}</p>
                       </div>
                    </td>
                    <td className="p-6">
                       <Badge variant="outline" className="text-[8px] uppercase tracking-widest bg-primary/5 border-primary/20 text-primary">
                         {services.find((s: any) => s.id === booking.serviceId)?.title || 'Discovery'}
                       </Badge>
                    </td>
                    <td className="p-6">
                       <span className="text-[10px] font-bold text-muted-foreground">
                         {booking.createdAt ? format(booking.createdAt.toDate(), 'MMM dd, yyyy') : 'Live'}
                       </span>
                    </td>
                    <td className="p-6">
                       <StatusIndicator 
                        status={booking.status === 'ACCEPTED' ? 'success' : booking.status === 'PROCESSED' ? 'info' : 'pending'} 
                        label={booking.status} 
                       />
                    </td>
                    <td className="p-6 text-right">
                       <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDetails(booking)} className="gap-2 text-[9px] font-black uppercase tracking-widest">
                            View <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                               <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-4 h-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 glass-card p-2 rounded-2xl">
                               <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-3">Node Control</DropdownMenuLabel>
                               <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3"><Edit3 className="w-4 h-4" /> Review Narrative</DropdownMenuItem>
                               <DropdownMenuItem onClick={() => handleOpenDetails(booking)} className="rounded-xl px-4 py-2 font-bold gap-3 text-primary"><CheckCircle2 className="w-4 h-4" /> Accept Mission</DropdownMenuItem>
                               <DropdownMenuSeparator className="bg-border/50" />
                               <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-destructive"><Trash2 className="w-4 h-4" /> Purge Node</DropdownMenuItem>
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

      {/* Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="glass-card border-none max-w-3xl rounded-[2.5rem] p-0 overflow-hidden h-[80vh] flex flex-col">
          <div className="p-8 md:p-12 border-b border-border/30 bg-secondary/5 flex justify-between items-start">
             <div className="space-y-2">
                <div className="flex items-center gap-3">
                   <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black">{selectedBooking?.displayId}</Badge>
                   <StatusIndicator status={selectedBooking?.status === 'ACCEPTED' ? 'success' : selectedBooking?.status === 'PROCESSED' ? 'info' : 'pending'} label={selectedBooking?.status} />
                </div>
                <DialogTitle className="text-3xl font-black tracking-tight">{selectedBooking?.company || selectedBooking?.name}</DialogTitle>
                <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                   <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {selectedBooking?.email}</span>
                   <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {selectedBooking?.phone || 'N/A'}</span>
                </div>
             </div>
             <Button variant="ghost" size="icon" onClick={() => setIsDetailsOpen(false)} className="rounded-xl"><X className="w-6 h-6" /></Button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-12 space-y-12">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary">Service Module</p>
                      <p className="text-lg font-bold">{services.find((s: any) => s.id === selectedBooking?.serviceId)?.title || 'Discovery Phase'}</p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary">Budget Parameters</p>
                      <p className="text-lg font-bold">{selectedBooking?.budget || 'Undefined'}</p>
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary">Timeline Expectation</p>
                      <p className="text-lg font-bold uppercase">{selectedBooking?.timeline || 'Normal'}</p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary">Branding Readiness</p>
                      <p className="text-lg font-bold uppercase">{selectedBooking?.brandingStatus || 'Not Specified'}</p>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                   <FileText className="w-4 h-4" /> Mission Requirements
                </h3>
                <div className="text-sm font-medium text-muted-foreground leading-relaxed bg-secondary/5 p-6 rounded-[2rem] border border-border/50">
                   {selectedBooking?.requirements || "No narrative established for this mission node."}
                </div>
             </div>

             {selectedBooking?.existingWebsite && (
               <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary border-b border-primary/10 pb-2 flex items-center gap-2">
                     <Globe className="w-4 h-4" /> Current Infrastructure
                  </h3>
                  <a href={selectedBooking.existingWebsite} target="_blank" className="inline-flex items-center gap-2 text-primary font-bold hover:underline">
                     {selectedBooking.existingWebsite} <ArrowUpRight className="w-4 h-4" />
                  </a>
               </div>
             )}

             {selectedBooking?.advancePayment && (
               <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/20 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                        <Zap className="w-6 h-6 text-primary" />
                     </div>
                     <div>
                        <p className="font-bold text-sm">Priority Discovery</p>
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Handshake verified via Stripe</p>
                     </div>
                  </div>
                  <Badge variant="success" className="font-black">$500.00 DEPOSIT</Badge>
               </div>
             )}
          </div>

          <DialogFooter className="p-8 border-t border-border/30 bg-secondary/5">
             <Button variant="ghost" onClick={() => setIsDetailsOpen(false)} disabled={isProcessingAction}>Close Registry</Button>
             {selectedBooking?.status !== 'PROCESSED' && (
               <Button 
                onClick={handleAcceptMission} 
                disabled={isProcessingAction}
                className="px-10 shadow-2xl bg-primary gap-2 h-12 rounded-2xl font-black uppercase text-xs tracking-widest"
               >
                  {isProcessingAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Accept & Initialize Project
               </Button>
             )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
