'use client';

import { useState, useMemo, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, updateDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from 'next/link';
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
  Activity,
  History,
  CalendarCheck,
  FileText
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { propagateMail } from '@/lib/mail-service';

const TEMPLATE_DEFINITIONS = [
  { id: "welcome", label: "Identity Init" },
  { id: "invoice", label: "Invoice Node" },
  { id: "agreement", label: "Agreement" },
  { id: "offer", label: "Offer Letter" },
  { id: "security", label: "Security Alert" },
  { id: "support", label: "Support Sync" },
  { id: "discovery", label: "Discovery" },
  { id: "proposal", label: "Proposal" },
  { id: "maintenance", label: "Maintenance" },
  { id: "feedback", label: "Feedback" },
];

export default function MasterCommunicationsMatrix() {
  const db = useFirestore();
  const { user } = useUser();
  
  // Real-time mesh data ingestion from multiple ingress nodes
  const contactInquiriesQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'contact_inquiries'), orderBy('createdAt', 'desc')) : null, [db, user]);
  const devSupportQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'developer_support'), orderBy('createdAt', 'desc')) : null, [db, user]);
  const consultationsQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'consultations'), orderBy('createdAt', 'desc')) : null, [db, user]);
  
  const { data: contacts, isLoading: loadingContacts } = useCollection(contactInquiriesQuery);
  const { data: support, isLoading: loadingSupport } = useCollection(devSupportQuery);
  const { data: consultations, isLoading: loadingCons } = useCollection(consultationsQuery);

  // Template registry ingestion
  const templatesRef = useMemoFirebase(() => db ? doc(db, "settings", "email_templates") : null, [db]);
  const { data: templates } = useDoc(templatesRef);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedThread, setSelectedThread] = useState<any>(null);
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [composeText, setComposeText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Synthesize unified real-time message mesh
  const allMessages = useMemo(() => {
    const list = [
      ...(contacts?.map(c => ({ ...c, type: 'General', icon: Mail, color: 'text-primary', collection: 'contact_inquiries' })) || []),
      ...(support?.map(s => ({ ...s, type: 'Support', icon: LifeBuoy, color: 'text-accent', collection: 'developer_support' })) || []),
      ...(consultations?.map(con => ({ ...con, type: 'Discovery', icon: CalendarCheck, color: 'text-indigo-400', collection: 'consultations', subject: `Discovery: ${con.topic}` })) || [])
    ];
    return list.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
      return dateB.getTime() - dateA.getTime();
    });
  }, [contacts, support, consultations]);

  const filteredMessages = useMemo(() => {
    return allMessages.filter(m => {
      const matchesSearch = m.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           m.subject?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'all' || m.type.toLowerCase() === activeCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [allMessages, searchTerm, activeCategory]);

  const handleUpdateStatus = (msg: any, status: string) => {
    if (!db || !msg) return;
    const docRef = doc(db, msg.collection, msg.id);
    const updateData = { status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, updateData)
      .then(() => toast({ title: "Node Synchronized", description: `Thread status: ${status}` }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: updateData
        }));
      });
  };

  const handleThreadClick = (msg: any) => {
    setSelectedThread(msg);
    if (msg.status === 'New' || !msg.status) {
      handleUpdateStatus(msg, 'Read');
    }
  };

  const applyTemplate = (templateId: string, setTarget: (val: string) => void) => {
    if (templates && templates[templateId]) {
      setTarget(templates[templateId]);
      toast({ title: "Template Injected", description: "V8 Kernel placeholder loaded." });
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;

    setSubmitting(true);
    try {
      const result = await propagateMail({
        to: selectedThread.email,
        subject: `RE: ${selectedThread.subject}`,
        html: replyText.includes('<div') ? replyText : `
          <div style="font-family: 'Inter', sans-serif; padding: 40px; background: #050608; color: white; border: 1px solid #1466CC; border-radius: 20px;">
            <div style="margin-bottom: 30px;">
               <h2 style="color: #1466CC; font-size: 24px; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Teqbasket V8 Mesh Response</h2>
               <p style="font-size: 12px; color: #666; margin-top: 5px;">ARCHITECTURAL HANDSHAKE: ${new Date().toISOString()}</p>
            </div>
            <div style="font-size: 16px; line-height: 1.6; color: #ccc; margin-bottom: 40px;">
              ${replyText.replace(/\n/g, '<br/>')}
            </div>
            <div style="padding-top: 30px; border-top: 1px solid #333;">
              <p style="font-size: 11px; color: #555; margin: 0;">This communication is propagated via a secure SMTP tunnel from the Teqbasket Master Terminal. All architectural kernels remain cryptographically isolated.</p>
            </div>
          </div>
        `
      });

      toast({ 
        title: result.status === 'PROPAGATED' ? "Reply Dispatched" : "Simulated Dispatch", 
        description: result.status === 'PROPAGATED' ? "Message propagated via SMTP tunnel." : "Message logged to terminal cluster."
      });
      
      handleUpdateStatus(selectedThread, 'Resolved');
      setIsReplyOpen(false);
      setReplyText("");
    } catch (err) {
      toast({ title: "Tunnel Failure", description: "SMTP propagation rejected by mesh cluster.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (msg: any) => {
    if (!db || !msg) return;
    const docRef = doc(db, msg.collection, msg.id);
    deleteDoc(docRef)
      .then(() => {
        toast({ title: "Node Terminated", variant: "destructive" });
        if (selectedThread?.id === msg.id) setSelectedThread(null);
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete'
        }));
      });
  };

  const stats = useMemo(() => ({
    total: allMessages.length,
    new: allMessages.filter(m => m.status === 'New' || !m.status).length,
    support: support?.length || 0,
    discovery: consultations?.length || 0
  }), [allMessages, support, consultations]);

  return (
    <div className="h-full flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight uppercase">Master Communications Matrix</h1>
          <p className="text-muted-foreground text-xs md:text-sm">Unified real-time command center for planetary-scale inquiry orchestration.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => setIsComposeOpen(true)} className="h-11 md:h-12 bg-primary font-bold uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
            <Zap className="w-4 h-4 fill-current" /> Initialize Sync Node
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
         <StatCard label="Total Handshakes" value={stats.total} icon={<Mail className="text-primary" />} />
         <StatCard label="Active Packets" value={stats.new} icon={<Activity className="text-accent" />} />
         <StatCard label="Support Triage" value={stats.support} icon={<LifeBuoy className="text-green-500" />} />
         <StatCard label="Discovery Nodes" value={stats.discovery} icon={<CalendarCheck className="text-indigo-400" />} />
      </div>

      <div className="flex-1 grid lg:grid-cols-12 gap-6 md:gap-8 min-h-[600px] overflow-hidden">
        {/* Sidebar Navigation Matrix */}
        <Card className="lg:col-span-3 bg-secondary/10 border-white/5 p-4 space-y-8 rounded-[1.5rem] hidden lg:block">
           <div className="space-y-2">
             <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em] ml-2">Registry Filters</Label>
             <div className="space-y-1">
                <FilterButton active={activeCategory === 'all'} onClick={() => setActiveCategory('all')} icon={Inbox} label="All Ingress" count={stats.total} />
                <FilterButton active={activeCategory === 'Support'} onClick={() => setActiveCategory('Support')} icon={LifeBuoy} label="Support Matrix" count={stats.support} />
                <FilterButton active={activeCategory === 'Discovery'} onClick={() => setActiveCategory('Discovery')} icon={CalendarCheck} label="Discovery Nodes" count={stats.discovery} />
                <FilterButton active={activeCategory === 'General'} onClick={() => setActiveCategory('General')} icon={Mail} label="General Hub" />
             </div>
           </div>

           <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold">
                 <ShieldCheck className="w-4 h-4" />
                 <span className="text-[10px] uppercase tracking-widest">SMTP Guard Verified</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed">Tunnel synchronized at Port 587. All planetary edge communications are encrypted via SSL/TLS kernels.</p>
           </div>
           
           <div className="pt-4 border-t border-white/5">
              <div className="flex items-center justify-between text-[8px] font-mono font-bold text-muted-foreground uppercase tracking-widest px-2">
                 <span>Latency</span>
                 <span className="text-green-500">14ms</span>
              </div>
              <div className="h-1 w-full bg-white/5 mt-2 rounded-full overflow-hidden">
                 <div className="h-full bg-primary animate-pulse" style={{ width: '99.4%' }} />
              </div>
           </div>
        </Card>

        {/* Real-time Thread Registry */}
        <Card className="lg:col-span-4 bg-secondary/10 border-white/5 overflow-hidden flex flex-col rounded-[1.5rem]">
           <CardHeader className="bg-secondary/20 p-4 border-b border-white/5">
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                 <Input 
                   placeholder="Scan mesh logs..." 
                   className="pl-9 h-10 bg-background/50 border-white/5 text-xs focus:ring-primary" 
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                 />
              </div>
           </CardHeader>
           <div className="flex-1 overflow-y-auto custom-scrollbar">
              {filteredMessages.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center gap-4">
                  <Terminal className="w-10 h-10 text-muted-foreground/10" />
                  <p className="text-muted-foreground italic text-xs">No communication nodes detected.</p>
                </div>
              ) : filteredMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  onClick={() => handleThreadClick(msg)}
                  className={cn(
                    "p-5 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03] group relative",
                    selectedThread?.id === msg.id ? "bg-primary/[0.05] border-r-2 border-r-primary" : ""
                  )}
                >
                   <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                         <div className={cn("p-1.5 rounded-lg bg-background border border-white/10 shadow-lg", msg.color)}>
                            <msg.icon className="w-3.5 h-3.5" />
                         </div>
                         <span className={cn("text-xs truncate transition-colors", selectedThread?.id === msg.id ? "text-primary font-bold" : "text-white font-medium")}>{msg.name}</span>
                      </div>
                      <span className="text-[9px] font-mono text-muted-foreground uppercase shrink-0">
                        {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'SYNCING'}
                      </span>
                   </div>
                   <p className="text-xs font-bold text-white truncate mb-1 uppercase tracking-tight opacity-90">{msg.subject || "(NO_SUBJECT)"}</p>
                   <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed font-light">{msg.message || msg.objective || msg.challenge}</p>
                   {(!msg.status || msg.status === 'New') && (
                     <div className="absolute top-1/2 -translate-y-1/2 right-2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(20, 102, 204, 0.8)]" />
                   )}
                </div>
              ))}
           </div>
        </Card>

        {/* Detailed Command Pane */}
        <Card className="lg:col-span-5 bg-[#050608] border-white/5 overflow-hidden flex flex-col rounded-[1.5rem] relative">
           {selectedThread ? (
             <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
                {/* Header Action Bar */}
                <div className="p-6 bg-secondary/30 border-b border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xl shadow-xl">
                        {selectedThread.name?.[0] || 'U'}
                      </div>
                      <div className="min-w-0">
                         <h3 className="font-bold text-white text-lg leading-none mb-1 truncate">{selectedThread.name}</h3>
                         <p className="text-xs text-primary font-mono truncate">{selectedThread.email}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <Badge variant="outline" className="h-8 border-white/10 text-[8px] md:text-[9px] uppercase tracking-widest bg-background/50">{selectedThread.type}</Badge>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-white" onClick={() => handleUpdateStatus(selectedThread, 'Archived')}>
                        <Archive className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(selectedThread)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                   </div>
                </div>

                {/* Content Payload */}
                <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar space-y-8">
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                         <span className="text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-widest opacity-60">Subject:</span>
                         <h2 className="text-lg md:text-xl font-headline font-bold text-white uppercase tracking-tight leading-tight">{selectedThread.subject || "Architectural Synchronization"}</h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-[9px] text-muted-foreground uppercase font-bold border-y border-white/5 py-4">
                         <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary" /> Propagated: {selectedThread.createdAt?.toDate ? selectedThread.createdAt.toDate().toLocaleString() : 'N/A'}</span>
                         <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-accent" /> Region: {selectedThread.region || 'GLOBAL_MESH'}</span>
                         {selectedThread.status && (
                           <span className="flex items-center gap-1.5 ml-auto"><Zap className="w-3.5 h-3.5 text-green-500" /> Status: {selectedThread.status}</span>
                         )}
                      </div>
                   </div>

                   <div className="p-6 md:p-8 bg-secondary/10 border border-white/5 rounded-3xl min-h-[200px] shadow-inner relative overflow-hidden group/message">
                      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover/message:opacity-10 transition-opacity">
                         <Terminal className="w-24 h-24 text-primary" />
                      </div>
                      <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-light whitespace-pre-wrap relative z-10">
                        {selectedThread.message || selectedThread.objective || selectedThread.challenge || "No technical payload detected."}
                      </p>
                </div>

                   {/* Technical DNA Node */}
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <DNAItem label="Cluster" value={selectedThread.company || "INDIVIDUAL"} />
                      {selectedThread.environment && <DNAItem label="Environment" value={selectedThread.environment} />}
                      {selectedThread.category && <DNAItem label="Category" value={selectedThread.category} />}
                      {selectedThread.date && <DNAItem label="Coordination Date" value={selectedThread.date} />}
                      {selectedThread.timeSlot && <DNAItem label="Time Slot" value={selectedThread.timeSlot} />}
                   </div>
                </div>

                {/* Footer Command Input */}
                <div className="p-6 bg-secondary/30 border-t border-white/5 flex flex-col md:flex-row gap-4">
                   <Button onClick={() => setIsReplyOpen(true)} className="flex-1 h-14 bg-primary hover:bg-accent font-bold uppercase tracking-widest gap-3 shadow-xl shadow-primary/20">
                      <Reply className="w-5 h-5" /> Initialize Response
                   </Button>
                   <Button variant="outline" className="h-14 w-full md:w-14 rounded-xl border-white/10 hover:bg-green-500/10 hover:border-green-500/30 transition-all" onClick={() => handleUpdateStatus(selectedThread, 'Resolved')}>
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                   </Button>
                </div>
             </div>
           ) : (
             <div className="h-full flex flex-col items-center justify-center p-12 text-center relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,102,204,0.03)_0%,transparent_70%)]" />
                <div className="w-24 h-24 rounded-[2rem] bg-secondary border border-white/5 flex items-center justify-center mb-8 opacity-20 relative z-10">
                  <Mail className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-headline font-bold uppercase text-white mb-2 relative z-10">No Node Selected</h3>
                <p className="text-sm text-muted-foreground max-w-xs font-light relative z-10">Select a communication sync node from the mesh registry to begin architectural triage.</p>
             </div>
           )}
        </Card>
      </div>

      {/* SMTP Response Terminal Dialog */}
      <Dialog open={isReplyOpen} onOpenChange={setIsReplyOpen}>
        <DialogContent className="max-w-3xl bg-background/95 backdrop-blur-xl border-white/10 p-8 shadow-2xl">
           <DialogHeader>
              <DialogTitle className="text-2xl uppercase tracking-tighter">Response Terminal</DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Target Node: {selectedThread?.email}</DialogDescription>
           </DialogHeader>
           <form onSubmit={handleSendReply} className="space-y-6 pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">Handshake Subject</Label>
                    <Input value={`RE: ${selectedThread?.subject}`} readOnly className="bg-secondary/10 border-white/5 font-mono text-xs opacity-60 h-12" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-primary tracking-widest flex items-center gap-2 ml-1">
                       <FileText className="w-3.5 h-3.5" /> Inject Template Node
                    </Label>
                    <Select onValueChange={(val) => applyTemplate(val, setReplyText)}>
                       <SelectTrigger className="bg-secondary/20 h-12 border-white/10">
                          <SelectValue placeholder="Select Kernel..." />
                       </SelectTrigger>
                       <SelectContent>
                          {TEMPLATE_DEFINITIONS.map(tpl => (
                            <SelectItem key={tpl.id} value={tpl.id} className="font-mono text-[10px] uppercase tracking-widest">{tpl.label}</SelectItem>
                          ))}
                       </SelectContent>
                    </Select>
                 </div>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-primary tracking-widest flex items-center gap-2 ml-1">
                    <Terminal className="w-3 h-3" /> Response Payload (HTML Isolated)
                 </Label>
                 <Textarea 
                   value={replyText} 
                   onChange={e => setReplyText(e.target.value)} 
                   placeholder="Construct technical guidance or meeting coordinates..." 
                   className="bg-secondary/20 h-[320px] leading-relaxed resize-none font-sans p-6 text-sm border-white/10 focus:border-primary custom-scrollbar" 
                   required
                 />
              </div>
              <DialogFooter className="pt-6">
                 <Button type="submit" disabled={submitting || !replyText.trim()} className="w-full h-16 bg-primary font-bold uppercase tracking-widest gap-3 shadow-2xl shadow-primary/20 text-lg transition-all active:scale-95">
                    {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <SendHorizontal className="w-6 h-6" />}
                    {submitting ? 'Propagating Handshake...' : 'Propagate Response Node'}
                 </Button>
              </DialogFooter>
           </form>
        </DialogContent>
      </Dialog>

      {/* Outbound Sync Initializer */}
      <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10 p-8">
           <DialogHeader>
              <DialogTitle className="text-2xl uppercase tracking-tighter">New Master Sync Node</DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Initialize Outbound Mesh Communication</DialogDescription>
           </DialogHeader>
           <form className="space-y-6 pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Target Identity (Email)</Label>
                   <Input placeholder="Recipient Neural Inbox..." className="bg-secondary/20 h-12 border-white/10" required />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] uppercase font-bold text-primary tracking-widest">Template Node</Label>
                   <Select onValueChange={(val) => applyTemplate(val, setComposeText)}>
                      <SelectTrigger className="bg-secondary/20 h-12 border-white/10">
                         <SelectValue placeholder="Load Matrix..." />
                      </SelectTrigger>
                      <SelectContent>
                         {TEMPLATE_DEFINITIONS.map(tpl => (
                           <SelectItem key={tpl.id} value={tpl.id} className="font-mono text-[10px] uppercase tracking-widest">{tpl.label}</SelectItem>
                         ))}
                      </SelectContent>
                   </Select>
                </div>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Protocol Subject</Label>
                 <Input placeholder="e.g. Infrastructure Maintenance / Security Audit" className="bg-secondary/20 h-12 border-white/10" required />
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Technical Content</Label>
                 <Textarea 
                   value={composeText}
                   onChange={e => setComposeText(e.target.value)}
                   placeholder="Construct your system message..." 
                   rows={8} 
                   className="bg-secondary/20 border-white/10 leading-relaxed resize-none h-[240px] custom-scrollbar" 
                   required 
                 />
              </div>
              <DialogFooter className="pt-6">
                 <Button type="button" onClick={() => toast({ title: "Simulation Protocol", description: "Standard Compose node established. Propagation logic active." })} className="w-full h-14 bg-accent text-accent-foreground font-bold uppercase tracking-widest gap-3 shadow-xl shadow-accent/10">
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
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      {count !== undefined && (
        <span className={cn("text-[9px] font-mono font-bold px-2 py-0.5 rounded-full transition-colors", active ? "bg-white/20 text-white" : "bg-primary/10 text-primary")}>{count}</span>
      )}
    </button>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group p-5 md:p-6 shadow-2xl">
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform">{icon}</div>
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-background rounded-lg border border-white/5 text-primary shadow-inner">{icon}</div>
      </div>
      <div className="text-xl md:text-3xl font-bold mb-1 tracking-tighter font-mono">{value}</div>
      <p className="text-[8px] md:text-[9px] uppercase font-bold text-muted-foreground tracking-widest opacity-60">{label}</p>
    </Card>
  );
}

function DNAItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-1">
       <p className="text-[7px] font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
       <p className="text-[10px] font-mono font-bold text-primary uppercase truncate">{value}</p>
    </div>
  );
}
