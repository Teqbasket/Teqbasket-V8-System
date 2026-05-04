'use client';

import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  LifeBuoy, 
  Plus, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Send,
  Zap,
  Terminal,
  ShieldCheck
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function PortalSupport() {
  const { user } = useUser();
  const db = useFirestore();

  const ticketsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'support_tickets'), 
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: tickets, isLoading: loading } = useCollection(ticketsQuery);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'Medium'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user) return;

    setSubmitting(true);
    const ticketsRef = collection(db, 'support_tickets');
    const data = {
      ...formData,
      customerId: user.uid,
      customerName: user.displayName || 'Anonymous Explorer',
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    addDoc(ticketsRef, data)
      .then(() => {
        toast({ title: "Support Node Initialized", description: "Your inquiry has been queued for architectural review." });
        setIsAddOpen(false);
        setFormData({ subject: '', message: '', priority: 'Medium' });
      })
      .catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: ticketsRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      })
      .finally(() => setSubmitting(false));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Resolved': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Resolved</Badge>;
      case 'InProgress': return <Badge className="bg-primary/10 text-primary border-primary/20">Active Analysis</Badge>;
      case 'New': return <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">In Queue</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Support Handshake</h1>
          <p className="text-muted-foreground text-sm">Direct neural connection to our lead architectural engineers.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 h-12 bg-primary font-bold shadow-xl shadow-primary/20">
              <Plus className="w-5 h-5" /> Initialize Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">New Support Node</DialogTitle>
              <DialogDescription>Input your technical challenge for architectural triage.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Inquiry Subject</Label>
                  <Input 
                    value={formData.subject} 
                    onChange={e => setFormData({...formData, subject: e.target.value})} 
                    required 
                    placeholder="e.g. V8 Runtime Optimization"
                    className="bg-secondary/20 h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Priority Node</Label>
                  <Select value={formData.priority} onValueChange={val => setFormData({...formData, priority: val})}>
                    <SelectTrigger className="bg-secondary/20 h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low_Priority</SelectItem>
                      <SelectItem value="Medium">Standard_Node</SelectItem>
                      <SelectItem value="High">Accelerated</SelectItem>
                      <SelectItem value="Critical">Mission_Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Technical Description</Label>
                <Textarea 
                  value={formData.message} 
                  onChange={e => setFormData({...formData, message: e.target.value})} 
                  required 
                  rows={6}
                  placeholder="Describe the node failure or architectural requirement..."
                  className="bg-secondary/20 resize-none leading-relaxed"
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={submitting} className="w-full h-14 font-bold uppercase tracking-widest shadow-2xl shadow-primary/20">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
                  Propagate Ticket Node
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl">
            <CardHeader className="bg-secondary/20 border-b border-white/5">
              <CardTitle className="text-xl flex items-center gap-3">
                <Terminal className="w-5 h-5 text-primary" /> Active Support Mesh
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               {loading ? (
                 <div className="flex flex-col items-center justify-center py-32 gap-4">
                   <Loader2 className="w-10 h-10 animate-spin text-primary" />
                   <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Syncing_Tickets...</p>
                 </div>
               ) : !tickets || tickets.length === 0 ? (
                 <div className="text-center py-40 bg-background/20 group">
                    <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5 opacity-20 group-hover:opacity-40 transition-opacity">
                      <LifeBuoy className="w-8 h-8" />
                    </div>
                    <p className="text-xl font-headline font-bold text-white uppercase tracking-tighter">No Support Nodes Found</p>
                    <p className="text-muted-foreground text-sm max-w-xs mx-auto mt-2 font-light">Your technical history is clear. Initialize a ticket if you require assistance.</p>
                 </div>
               ) : (
                 <div className="divide-y divide-white/5">
                   {tickets.map((ticket) => (
                     <div key={ticket.id} className="p-6 md:p-8 hover:bg-white/[0.02] transition-colors group">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                           <div className="space-y-2 max-w-xl">
                              <div className="flex items-center gap-3 mb-2">
                                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-[8px] uppercase tracking-widest">TKT-{ticket.id.slice(0, 8).toUpperCase()}</Badge>
                                {ticket.priority === 'Critical' && <Badge variant="destructive" className="animate-pulse text-[8px] uppercase">Critical_Impact</Badge>}
                              </div>
                              <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{ticket.subject}</h3>
                              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 font-light">{ticket.message}</p>
                           </div>
                           <div className="flex items-center gap-6 shrink-0">
                              <div className="text-right flex flex-col items-end gap-2">
                                 {getStatusBadge(ticket.status)}
                                 <span className="text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-1.5">
                                   <Clock className="w-3 h-3" /> {ticket.createdAt?.toDate ? ticket.createdAt.toDate().toLocaleDateString() : 'Active Node'}
                                 </span>
                              </div>
                              <Button variant="ghost" size="icon" className="h-10 w-10 bg-white/5 hover:bg-primary hover:text-white rounded-xl">
                                <MessageSquare className="w-5 h-5" />
                              </Button>
                           </div>
                        </div>
                     </div>
                   ))}
                 </div>
               )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <Card className="bg-primary/5 border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                 <Zap className="w-16 h-16 text-primary fill-current" />
              </div>
              <CardHeader>
                 <CardTitle className="text-lg">SLA Handshake</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="space-y-4">
                    <div className="flex gap-4 items-start">
                       <div className="p-2 bg-background rounded-lg border border-white/10 shrink-0">
                          <Clock className="w-4 h-4 text-primary" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-xs font-bold text-white uppercase tracking-widest">Response Node</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">Typical triage synchronization within T-MINUS 4 Earth hours.</p>
                       </div>
                    </div>
                    <div className="flex gap-4 items-start">
                       <div className="p-2 bg-background rounded-lg border border-white/10 shrink-0">
                          <ShieldCheck className="w-4 h-4 text-accent" />
                       </div>
                       <div className="space-y-1">
                          <p className="text-xs font-bold text-white uppercase tracking-widest">Zero-Trust Support</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">All support communication paths are cryptographically isolated.</p>
                       </div>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-white/5">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4">Urgent Path</p>
                    <p className="text-xs text-muted-foreground font-light mb-4">For immediate infrastructure failure, use the Critical_Node priority in the ticket initializer.</p>
                    <Button variant="outline" className="w-full border-white/10 text-xs font-bold uppercase tracking-widest h-10 hover:bg-white/5">
                       View Support Protocol
                    </Button>
                 </div>
              </CardContent>
           </Card>

           <div className="p-8 bg-secondary/10 border border-white/5 rounded-[2rem] text-center space-y-6 shadow-xl">
              <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto border border-accent/20">
                <LifeBuoy className="w-6 h-6 text-accent" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-headline font-bold uppercase">Help Center</h4>
                <p className="text-xs text-muted-foreground font-light leading-relaxed">Scan our global technical documentation for automated node resolution.</p>
              </div>
              <Button variant="ghost" className="w-full text-xs font-bold uppercase tracking-[0.2em] text-accent hover:bg-accent/10">
                Documentation Matrix →
              </Button>
           </div>
        </div>
      </div>
    </div>
  );
}