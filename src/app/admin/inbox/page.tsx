
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, updateDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Mail, 
  Send, 
  Trash2, 
  Star, 
  Search, 
  Filter, 
  Inbox, 
  Archive, 
  AlertCircle, 
  Loader2, 
  User, 
  Clock, 
  Reply, 
  MoreVertical,
  CheckCircle2,
  Terminal,
  Zap,
  Globe,
  LifeBuoy,
  ChevronRight,
  ShieldCheck,
  SendHorizontal,
  Activity
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { propagateMail } from '@/lib/mail-service';

export default function MasterCommunicationsMatrix() {
  const db = useFirestore();
  const { user } = useUser();
  
  // High-fidelity mesh data ingestion
  const contactInquiriesQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'contact_inquiries'), orderBy('createdAt', 'desc')) : null, [db, user]);
  const devSupportQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'developer_support'), orderBy('createdAt', 'desc')) : null, [db, user]);
  
  const { data: contacts, isLoading: loadingContacts } = useCollection(contactInquiriesQuery);
  const { data: support, isLoading: loadingSupport } = useCollection(devSupportQuery);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedThread, setSelectedThread] = useState<any>(null);
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Synthesize unified message mesh
  const allMessages = useMemo(() => {
    const list = [
      ...(contacts?.map(c => ({ ...c, type: 'Contact', icon: Mail, color: 'text-primary' })) || []),
      ...(support?.map(s => ({ ...s, type: 'Support', icon: LifeBuoy, color: 'text-accent' })) || [])
    ];
    return list.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
      return dateB.getTime() - dateA.getTime();
    });
  }, [contacts, support]);

  const filteredMessages = useMemo(() => {
    return allMessages.filter(m => {
      const matchesSearch = m.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           m.subject?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'all' || m.type.toLowerCase() === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [allMessages, searchTerm, activeCategory]);

  const handleUpdateStatus = (msg: any, status: string) => {
    if (!db) return;
    const coll = msg.type === 'Contact' ? 'contact_inquiries' : 'developer_support';
    const docRef = doc(db, coll, msg.id);
    updateDoc(docRef, { status, updatedAt: serverTimestamp() })
      .then(() => toast({ title: "Node Updated", description: `Thread status set to ${status}.` }))
      .catch(() => toast({ title: "Propagation Failed", variant: "destructive" }));
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;

    setSubmitting(true);
    try {
      const result = await propagateMail({
        to: selectedThread.email,
        subject: `RE: ${selectedThread.subject}`,
        html: `<div style="font-family: sans-serif; padding: 20px; background: #050608; color: white;">
          <h2 style="color: #1466CC;">Teqbasket V8 Mesh Response</h2>
          <p>${replyText}</p>
          <hr style="border-color: #333;" />
          <p style="font-size: 10px; color: #666;">This is an automated handshake response from the Teqbasket Master Terminal.</p>
        </div>`
      });

      toast({ title: "Reply Dispatched", description: "Message propagated via SMTP tunnel." });
      setIsReplyOpen(false);
      setReplyText("");
    } catch (err) {
      toast({ title: "Tunnel Failure", description: "SMTP propagation rejected.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const stats = useMemo(() => ({
    total: allMessages.length,
    new: allMessages.filter(m => m.status === 'New' || !m.status).length,
    support: support?.length || 0
  }), [allMessages, support]);

  return (
    <div className="h-full flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Master Communications Matrix</h1>
          <p className="text-muted-foreground text-sm">Unified real-time telemetry for all incoming technical and architectural nodes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => setIsComposeOpen(true)} className="h-12 bg-primary font-bold uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
            <Zap className="w-4 h-4 fill-current" /> Compose Sync Node
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
         <StatCard label="Total Nodes" value={stats.total} icon={<Mail className="text-primary" />} />
         <StatCard label="Active Packets" value={stats.new} icon={<Activity className="text-accent" />} />
         <StatCard label="Support Triage" value={stats.support} icon={<LifeBuoy className="text-green-500" />} />
      </div>

      <div className="flex-1 grid lg:grid-cols-12 gap-8 min-h-[600px]">
        {/* Sidebar Nav */}
        <Card className="lg:col-span-3 bg-secondary/10 border-white/5 p-4 space-y-8 rounded-[1.5rem]">
           <div className="space-y-2">
             <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em] ml-2">Registry Filters</Label>
             <div className="space-y-1">
                <FilterButton active={activeCategory === 'all'} onClick={() => setActiveCategory('all')} icon={Inbox} label="All Ingress" count={stats.total} />
                <FilterButton active={activeCategory === 'support'} onClick={() => setActiveCategory('support')} icon={LifeBuoy} label="Support Cluster" count={stats.support} />
                <FilterButton active={activeCategory === 'contact'} onClick={() => setActiveCategory('contact')} icon={Mail} label="General Handshakes" />
             </div>
           </div>

           <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold">
                 <ShieldCheck className="w-4 h-4" />
                 <span className="text-[10px] uppercase tracking-widest">Master Auth</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed">SMTP Tunnel verified at Port 587. All planetary edge communications are encrypted via SSL/TLS.</p>
           </div>
        </Card>

        {/* Thread List */}
        <Card className="lg:col-span-4 bg-secondary/10 border-white/5 overflow-hidden flex flex-col rounded-[1.5rem]">
           <CardHeader className="bg-secondary/20 p-4 border-b border-white/5">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                 <Input 
                   placeholder="Filter messages..." 
                   className="pl-9 h-10 bg-background/50 border-white/5 text-xs" 
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                 />
              </div>
           </CardHeader>
           <div className="flex-1 overflow-y-auto custom-scrollbar">
              {filteredMessages.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground italic text-xs">No communication nodes detected.</div>
              ) : filteredMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  onClick={() => setSelectedThread(msg)}
                  className={cn(
                    "p-5 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03] group relative",
                    selectedThread?.id === msg.id ? "bg-primary/[0.05] border-r-2 border-r-primary" : ""
                  )}
                >
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                         <div className={cn("p-1.5 rounded-lg bg-background border border-white/10", msg.color)}>
                            <msg.icon className="w-3.5 h-3.5" />
                         </div>
                         <span className="text-xs font-bold truncate text-white">{msg.name}</span>
                      </div>
                      <span className="text-[9px] font-mono text-muted-foreground uppercase shrink-0">
                        {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'NOW'}
                      </span>
                   </div>
                   <p className="text-xs font-bold text-primary truncate mb-1 uppercase tracking-tight">{msg.subject || "(NO_SUBJECT)"}</p>
                   <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed font-light">{msg.message || msg.objective}</p>
                   {(!msg.status || msg.status === 'New') && (
                     <div className="absolute top-1/2 -translate-y-1/2 right-2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                   )}
                </div>
              ))}
           </div>
        </Card>

        {/* Detail Pane */}
        <Card className="lg:col-span-5 bg-[#050608] border-white/5 overflow-hidden flex flex-col rounded-[1.5rem] relative">
           {selectedThread ? (
             <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="p-6 bg-secondary/30 border-b border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                        {selectedThread.name?.[0]}
                      </div>
                      <div>
                         <h3 className="font-bold text-white text-lg leading-none mb-1">{selectedThread.name}</h3>
                         <p className="text-xs text-primary font-mono">{selectedThread.email}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <Badge variant="outline" className="h-8 border-white/10 text-[9px] uppercase tracking-widest">{selectedThread.type}</Badge>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-white" onClick={() => setSelectedThread(null)}>
                        <Archive className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={() => {}}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                   </div>
                </div>

                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar space-y-8">
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                         <span className="text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-widest">Subject:</span>
                         <h2 className="text-xl font-headline font-bold text-white uppercase tracking-tight">{selectedThread.subject || "Architectural Synchronization"}</h2>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase font-bold border-y border-white/5 py-3">
                         <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Propagated: {selectedThread.createdAt?.toDate ? selectedThread.createdAt.toDate().toLocaleString() : 'N/A'}</span>
                         <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Region: {selectedThread.region || 'Global'}</span>
                      </div>
                   </div>

                   <div className="p-8 bg-secondary/10 border border-white/5 rounded-3xl min-h-[200px] shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                         <Terminal className="w-12 h-12 text-primary" />
                      </div>
                      <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-light whitespace-pre-wrap">
                        {selectedThread.message || selectedThread.objective || "No technical payload received."}
                      </p>
                   </div>

                   {selectedThread.environment && (
                     <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl grid grid-cols-2 gap-4">
                        <div>
                           <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Source Isolate</p>
                           <p className="text-xs font-mono font-bold text-primary">{selectedThread.environment}</p>
                        </div>
                        <div>
                           <p className="text-[8px] uppercase font-bold text-muted-foreground mb-1">Triage Priority</p>
                           <p className="text-xs font-mono font-bold text-accent">{selectedThread.category || 'High_Velocity'}</p>
                        </div>
                     </div>
                   )}
                </div>

                <div className="p-6 bg-secondary/30 border-t border-white/5 flex gap-4">
                   <Button onClick={() => setIsReplyOpen(true)} className="flex-1 h-14 bg-primary font-bold uppercase tracking-widest gap-3">
                      <Reply className="w-5 h-5" /> Initialize Response
                   </Button>
                   <Button variant="outline" className="h-14 w-14 rounded-xl border-white/10" onClick={() => handleUpdateStatus(selectedThread, 'Resolved')}>
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                   </Button>
                </div>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                <div className="w-24 h-24 rounded-[2rem] bg-secondary border border-white/5 flex items-center justify-center mb-8 opacity-20">
                  <Mail className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-headline font-bold uppercase text-white mb-2">No Node Selected</h3>
                <p className="text-sm text-muted-foreground max-w-xs font-light">Select a communication sync node from the mesh list to begin architectural triage.</p>
             </div>
           )}
        </Card>
      </div>

      {/* Reply Dialog */}
      <Dialog open={isReplyOpen} onOpenChange={setIsReplyOpen}>
        <DialogContent className="max-w-3xl bg-background/95 backdrop-blur-xl border-white/10 p-8">
           <DialogHeader>
              <DialogTitle className="text-2xl uppercase tracking-tighter">Response Terminal</DialogTitle>
              <DialogDescription className="text-xs font-bold uppercase text-muted-foreground">Replying to: {selectedThread?.email}</DialogDescription>
           </DialogHeader>
           <form onSubmit={handleSendReply} className="space-y-6 pt-6">
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Handshake Subject</Label>
                 <Input value={`RE: ${selectedThread?.subject}`} readOnly className="bg-secondary/10 border-white/5 font-mono text-xs opacity-60" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-primary tracking-widest">Response Payload (HTML Allowed)</Label>
                 <Textarea 
                   value={replyText} 
                   onChange={e => setReplyText(e.target.value)} 
                   placeholder="Enter technical guidance or meeting coordinates..." 
                   rows={10} 
                   className="bg-secondary/20 h-[300px] leading-relaxed resize-none" 
                   required
                 />
              </div>
              <DialogFooter className="pt-6">
                 <Button type="submit" disabled={submitting} className="w-full h-14 bg-primary font-bold uppercase tracking-widest gap-3 shadow-2xl shadow-primary/20">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-5 h-5" />}
                    Propagate Response Node
                 </Button>
              </DialogFooter>
           </form>
        </DialogContent>
      </Dialog>

      {/* Compose Sync Node Dialog (Blank Start) */}
      <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10 p-8">
           <DialogHeader>
              <DialogTitle className="text-2xl uppercase tracking-tighter">New Master Sync Node</DialogTitle>
              <DialogDescription className="text-xs font-bold uppercase text-muted-foreground">Initialize Outbound Mesh Communication</DialogDescription>
           </DialogHeader>
           <form className="space-y-6 pt-6">
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Target Identity</Label>
                 <Input placeholder="Recipient Neural Inbox..." className="bg-secondary/20 h-12" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Protocol Subject</Label>
                 <Input placeholder="Project Update / Security Audit..." className="bg-secondary/20 h-12" />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Technical Content</Label>
                 <Textarea placeholder="Construct your system message..." rows={8} className="bg-secondary/20 leading-relaxed resize-none" />
              </div>
              <DialogFooter className="pt-6">
                 <Button type="button" onClick={() => toast({ title: "Simulation Node", description: "This is a prototype terminal compose node." })} className="w-full h-14 bg-accent text-accent-foreground font-bold uppercase tracking-widest gap-3">
                    <Send className="w-5 h-5" /> Initialize Ingress
                 </Button>
              </DialogFooter>
           </form>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(20, 102, 204, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(20, 102, 204, 0.4); }
      `}</style>
    </div>
  );
}

function FilterButton({ active, onClick, icon: Icon, label, count }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
        active ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-white/5 hover:text-white"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", active ? "text-white" : "text-primary")} />
        <span className="text-[11px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      {count !== undefined && (
        <span className={cn("text-[10px] font-mono font-bold px-2 py-0.5 rounded-full", active ? "bg-white/20" : "bg-primary/10 text-primary")}>{count}</span>
      )}
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group p-6">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">{icon}</div>
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-background rounded-lg border border-white/5 text-primary">{icon}</div>
      </div>
      <div className="text-2xl font-bold mb-1 tracking-tight font-mono">{value}</div>
      <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{label}</p>
    </Card>
  );
}
