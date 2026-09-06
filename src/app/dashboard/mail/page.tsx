'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Inbox, 
  Send, 
  FileText, 
  Archive, 
  Trash2, 
  Search, 
  Plus, 
  RotateCcw, 
  MoreVertical,
  Reply,
  ReplyAll,
  Forward,
  Paperclip,
  SendHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  Info,
  Clock,
  Loader2,
  AtSign,
  Maximize2,
  Minimize2,
  User,
  CheckCircle2,
  Link as LinkIcon,
  Briefcase,
  Layers,
  FileSearch,
  Zap,
  CreditCard,
  Menu,
  ChevronDown,
  Mailbox,
  Globe,
  Settings2,
  RefreshCcw
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
  DialogFooter 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { getAuthorizedMailboxes } from '@/app/actions/mail-settings';
import { syncMailboxAction } from '@/app/actions/mail-sync';
import { sendEmailAction } from '@/app/actions/mail-ops';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { db } from '@/core/firebase/client';
import { collection, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { generateAPNId } from '@/lib/id-generator';
import type { EmailMessage, EmailFolder } from '@/types/domain';

const FOLDERS: { id: EmailFolder; label: string; icon: any }[] = [
  { id: 'INBOX', label: 'Inbox', icon: Inbox },
  { id: 'SENT', label: 'Sent', icon: Send },
  { id: 'DRAFTS', label: 'Drafts', icon: FileText },
  { id: 'ARCHIVE', label: 'Archive', icon: Archive },
  { id: 'TRASH', label: 'Trash', icon: Trash2 },
];

export default function MailCenter() {
  const { user } = useUser();
  const { toast } = useToast();
  
  const [activeFolder, setActiveFolder] = useState<EmailFolder>('INBOX');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [mailboxes, setMailboxes] = useState<any[]>([]);
  const [activeMailboxId, setActiveMailboxId] = useState<string | null>(null);
  const [loadingMailboxes, setLoadingMailboxes] = useState(true);
  
  const [composeForm, setComposeForm] = useState({
    to: '', cc: '', bcc: '', subject: '', body: '',
    showCC: false, showBCC: false
  });

  const [linkedNode, setLinkedNode] = useState<{ type: string; id: string }>({ type: 'NONE', id: '' });

  // Load Authorized Mailboxes Handshake
  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoadingMailboxes(true);
      const res = await getAuthorizedMailboxes(user.uid);
      if (res.success && res.data) {
        setMailboxes(res.data);
        if (res.data.length > 0) {
          const firstMailbox = res.data[0];
          setActiveMailboxId(firstMailbox.id);
          // Initial sync of the first mailbox
          handleSync(firstMailbox.id);
        }
      }
      setLoadingMailboxes(false);
    }
    load();
  }, [user]);

  // Registry Constraints: Multi-mailbox isolation mesh
  const mailConstraints = useMemo(() => {
    if (!activeMailboxId) return [where('isDeleted', '==', true)];
    return [where('mailboxId', '==', activeMailboxId)];
  }, [activeMailboxId]);

  const { data: messages, loading: messagesLoading } = useQueryMesh<EmailMessage>('emails', mailConstraints, 200, !!activeMailboxId);

  const filteredMessages = useMemo(() => {
    let list = messages.filter(m => m.folder === activeFolder);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m => 
        m.subject.toLowerCase().includes(q) || 
        m.from.email.toLowerCase().includes(q) || 
        m.body.toLowerCase().includes(q)
      );
    }
    // Newest first by timestamp
    return list.sort((a, b) => {
      const ta = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : 0;
      const tb = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : 0;
      return tb - ta;
    });
  }, [messages, activeFolder, searchQuery]);

  const activeMailbox = mailboxes.find(m => m.id === activeMailboxId);
  const selectedEmail = useMemo(() => 
    messages.find(m => m.id === selectedEmailId), 
    [messages, selectedEmailId]
  );

  const handleSync = async (id?: string) => {
    const targetId = id || activeMailboxId;
    if (!targetId || isSyncing) return;

    setIsSyncing(true);
    try {
      const result = await syncMailboxAction(targetId);
      if (result.success) {
        toast({ title: "Mesh Synchronized", description: `${result.count} dispatches resolved from remote host.` });
      } else {
        toast({ variant: "destructive", title: "Handshake Failed", description: result.error });
      }
    } catch (e) {
      console.warn('[MAIL UI] Sync anomaly', e);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCompose = (type: 'new' | 'reply' | 'reply-all' | 'forward' = 'new', source?: EmailMessage) => {
    if (type === 'new') {
      setComposeForm({ to: '', cc: '', bcc: '', subject: '', body: '', showCC: false, showBCC: false });
      setLinkedNode({ type: 'NONE', id: '' });
    } else if (source) {
      const prefix = type === 'forward' ? 'Fwd: ' : 'Re: ';
      setComposeForm({
        to: source.from.email,
        cc: type === 'reply-all' ? source.cc.join(', ') : '',
        bcc: '',
        subject: source.subject.startsWith(prefix) ? source.subject : prefix + source.subject,
        body: `\n\n--- Original Message ---\nFrom: ${source.from.email}\nSent: ${format(source.timestamp?.toDate() || new Date(), 'PPpp')}\nSubject: ${source.subject}\n\n${source.body}`,
        showCC: type === 'reply-all',
        showBCC: false
      });
      setLinkedNode({ 
        type: source.projectId ? 'PROJECT' : source.clientId ? 'CLIENT' : 'NONE', 
        id: source.projectId || source.clientId || '' 
      });
    }
    setIsComposeOpen(true);
  };

  const handleSend = async () => {
    if (!user || !activeMailboxId) return;
    setIsSending(true);
    try {
      const result = await sendEmailAction({
        mailboxId: activeMailboxId,
        to: composeForm.to,
        cc: composeForm.cc,
        bcc: composeForm.bcc,
        subject: composeForm.subject,
        body: composeForm.body,
        clientId: linkedNode.type === 'CLIENT' ? linkedNode.id : undefined,
        projectId: linkedNode.type === 'PROJECT' ? linkedNode.id : undefined
      });

      if (result.success) {
        toast({ title: "Dispatch Propagated", description: "Message sent and stabilized in registry." });
        setIsComposeOpen(false);
      } else {
        toast({ variant: "destructive", title: "Transmission Failed", description: result.error });
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "System Error", description: e.message });
    } finally {
      setIsSending(false);
    }
  };

  if (loadingMailboxes) {
    return (
      <div className="flex flex-col items-center justify-center p-24 gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Orchestrating Mail Mesh...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-10rem)] md:h-[calc(100vh-12rem)] flex gap-4 md:gap-8 animate-fade-in-up">
      
      {/* Sidebar Navigation */}
      <Card className={cn(
        "w-72 border-none glass-card flex flex-col shrink-0 overflow-hidden transition-all",
        selectedEmailId ? "hidden xl:flex" : "hidden md:flex"
      )}>
        {/* Mailbox Switcher Node */}
        <div className="p-4 md:p-6 border-b border-border/30 bg-secondary/5">
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <button className="w-full flex items-center justify-between p-3 rounded-2xl bg-background border border-border/50 hover:border-primary/40 transition-all group">
                    <div className="flex items-center gap-3 min-w-0">
                       <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shrink-0">
                          <Mailbox className="w-5 h-5 text-primary" />
                       </div>
                       <div className="min-w-0 text-left">
                          <p className="text-xs font-black uppercase tracking-tight truncate">{activeMailbox?.displayName || 'Select Node'}</p>
                          <p className="text-[9px] font-medium text-muted-foreground truncate">{activeMailbox?.email}</p>
                       </div>
                    </div>
                    <ChevronDown className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity ml-2 shrink-0" />
                 </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 glass-card p-2 rounded-2xl" align="start">
                 <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-4 py-2 opacity-60">Identity Contexts</DropdownMenuLabel>
                 <DropdownMenuSeparator className="bg-border/30" />
                 {mailboxes.map(m => (
                   <DropdownMenuItem 
                    key={m.id} 
                    onClick={() => { setActiveMailboxId(m.id); setSelectedEmailId(null); handleSync(m.id); }}
                    className={cn("rounded-xl px-4 py-2 font-bold gap-3", activeMailboxId === m.id ? "bg-primary/10 text-primary" : "")}
                   >
                      <Globe className="w-4 h-4" /> 
                      <div className="flex flex-col">
                        <span className="text-xs">{m.displayName}</span>
                        <span className="text-[8px] opacity-60 font-black">{m.email}</span>
                      </div>
                   </DropdownMenuItem>
                 ))}
                 <DropdownMenuSeparator className="bg-border/30" />
                 <Link href="/dashboard/mail/settings">
                   <DropdownMenuItem className="rounded-xl px-4 py-2 font-bold gap-3 text-primary">
                      <Settings2 className="w-4 h-4" /> Manage Nodes
                   </DropdownMenuItem>
                 </Link>
              </DropdownMenuContent>
           </DropdownMenu>

           <Button onClick={() => handleCompose()} className="w-full h-12 rounded-2xl gap-3 text-xs font-black uppercase tracking-widest shadow-2xl mt-4 bg-primary text-white">
            <Plus className="w-4 h-4" /> Compose Dispatch
          </Button>
        </div>

        <CardContent className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
          {FOLDERS.map((folder) => (
            <button
              key={folder.id}
              onClick={() => { setActiveFolder(folder.id); setSelectedEmailId(null); }}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                activeFolder === folder.id ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10"
              )}
            >
              <div className="flex items-center gap-4">
                <folder.icon className={cn("w-5 h-5", activeFolder === folder.id ? "" : "text-muted-foreground group-hover:text-primary")} />
                <span className="text-sm font-bold">{folder.label}</span>
              </div>
              {folder.id === 'INBOX' && activeMailboxId && (
                <Badge variant="secondary" className={cn("rounded-full px-2 py-0.5 text-[10px]", activeFolder === folder.id ? "bg-white/20 text-white" : "")}>
                  {messages.filter(m => m.folder === 'INBOX' && !m.isRead).length}
                </Badge>
              )}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Message List Mesh */}
      <Card className={cn(
        "flex flex-col border-none glass-card overflow-hidden shrink-0 transition-all duration-500",
        selectedEmailId ? "hidden lg:flex lg:w-96" : "w-full md:flex-1"
      )}>
        <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 space-y-4">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-2">
                <h3 className="font-black uppercase tracking-widest text-xs">{activeFolder}</h3>
             </div>
             <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("h-9 w-9 rounded-lg", isSyncing && "animate-spin")} 
                  onClick={() => handleSync()}
                  disabled={isSyncing}
                >
                  <RefreshCcw className="w-4 h-4" />
                </Button>
                <Button onClick={() => handleCompose()} size="icon" className="h-9 w-9 rounded-lg md:hidden"><Plus className="w-4 h-4" /></Button>
             </div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Query corporate mail..." 
              className="pl-12 h-11 rounded-xl bg-background"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-y-auto custom-scrollbar">
          {messagesLoading || isSyncing ? (
            <div className="flex flex-col items-center justify-center p-24 space-y-4 opacity-40">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest">{isSyncing ? 'Syncing Server...' : 'Resolving Local Mesh...'}</p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 opacity-40">
               <Inbox className="w-12 h-12" />
               <p className="text-xs font-black uppercase tracking-widest">Registry node empty</p>
            </div>
          ) : (
            <div className="divide-y divide-border/10">
              {filteredMessages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelectedEmailId(msg.id)}
                  className={cn(
                    "w-full text-left p-4 md:p-6 transition-all group flex flex-col gap-2 relative border-l-4",
                    selectedEmailId === msg.id ? "bg-primary/5 border-primary" : (!msg.isRead ? "border-accent/40 bg-accent/5" : "border-transparent hover:bg-secondary/5")
                  )}
                >
                  <div className="flex justify-between items-center">
                    <p className={cn("text-[10px] md:text-xs font-black uppercase tracking-tight truncate flex-1", !msg.isRead ? "text-primary" : "text-muted-foreground")}>
                      {msg.from.name || msg.from.email}
                    </p>
                    <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap ml-4">
                      {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Sync'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <h4 className={cn("text-xs md:text-sm font-bold truncate tracking-tight flex-1", !msg.isRead ? "text-foreground" : "text-muted-foreground")}>
                      {msg.subject}
                    </h4>
                    {msg.hasAttachments && <Paperclip className="w-3 h-3 text-muted-foreground opacity-40" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1 truncate opacity-60">
                    {msg.body.substring(0, 100)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reading Pane */}
      <Card className={cn(
        "flex-1 border-none glass-card flex flex-col overflow-hidden relative transition-all",
        !selectedEmailId ? "hidden lg:flex" : "flex"
      )}>
        {!selectedEmail ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 p-12 text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
              <Send className="w-12 h-12 text-primary" />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.2em]">Select an identity node to read</p>
          </div>
        ) : (
          <>
            <header className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10" onClick={() => setSelectedEmailId(null)}>
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <div className="hidden xs:flex items-center gap-1 md:gap-2">
                  <Button variant="ghost" size="icon" className="rounded-xl"><Archive className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="rounded-xl text-destructive hover:bg-destructive/10"><Trash2 className="w-5 h-5" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleCompose('reply', selectedEmail)} className="rounded-xl"><Reply className="w-5 h-5" /></Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => handleCompose('reply-all', selectedEmail)} className="rounded-xl gap-3 font-bold text-xs"><ReplyAll className="w-4 h-4" /> Reply All</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCompose('forward', selectedEmail)} className="rounded-xl gap-3 font-bold text-xs"><Forward className="w-4 h-4" /> Forward</DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs text-destructive focus:text-destructive"><Trash2 className="w-4 h-4" /> Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-8 md:space-y-12">
              <div className="space-y-6">
                <h2 className="text-2xl md:text-3xl font-black tracking-tighter leading-tight">{selectedEmail.subject}</h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border/20">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary font-black uppercase">{selectedEmail.from.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 truncate">
                        <p className="font-bold text-sm">{selectedEmail.from.name || selectedEmail.from.email}</p>
                        <span className="text-[10px] text-muted-foreground hidden xs:block">&lt;{selectedEmail.from.email}&gt;</span>
                      </div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 truncate">to {selectedEmail.to.join(', ')}</p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{selectedEmail.timestamp ? format(selectedEmail.timestamp.toDate(), 'PPPP HH:mm') : '---'}</p>
                  </div>
                </div>
              </div>

              <div className="text-sm font-medium leading-relaxed text-muted-foreground whitespace-pre-wrap selection:bg-primary/20 bg-secondary/5 p-6 rounded-[2rem] border border-border/30">
                {selectedEmail.body}
              </div>

              {selectedEmail.hasAttachments && (
                <div className="pt-8 md:pt-12 border-t border-border/20">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-6 flex items-center gap-2">
                    <Paperclip className="w-4 h-4" /> Artifacts ({selectedEmail.attachments.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedEmail.attachments.map((file, i) => (
                      <Card key={i} className="group border-none glass-card bg-secondary/5 hover:bg-secondary/10 transition-all p-4 flex items-center gap-4">
                        <FileText className="w-5 h-5 text-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{file.fileName}</p>
                          <p className="text-[8px] font-black uppercase opacity-40">{Math.round(file.size / 1024)} KB</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </Card>

      {/* Compose Overlay */}
      {isComposeOpen && (
        <div className={cn(
          "fixed z-[150] transition-all duration-500 flex flex-col bg-background lg:bg-transparent",
          isMaximized || typeof window !== 'undefined' && window.innerWidth < 1024 ? "inset-0 md:inset-6 lg:inset-12" : "bottom-0 right-12 w-[600px] h-[750px]"
        )}>
          <Card className="flex-1 border-none shadow-2xl lg:rounded-t-[2.5rem] flex flex-col overflow-hidden glass-card">
            <header className="p-4 md:p-6 bg-primary text-primary-foreground flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <AtSign className="w-5 h-5" />
                <div className="flex flex-col">
                  <h3 className="font-black text-[10px] uppercase tracking-widest">New Dispatch</h3>
                  <p className="text-[8px] font-bold opacity-60 uppercase">From: {activeMailbox?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setIsMaximized(!isMaximized)} className="text-white hover:bg-white/20 h-8 w-8 rounded-lg hidden lg:flex">
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setIsComposeOpen(false)} className="text-white hover:bg-white/20 h-10 w-10 md:h-8 md:w-8 rounded-lg">
                  <X className="w-6 h-6 md:w-5 md:h-5" />
                </Button>
              </div>
            </header>

            <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-background">
              <div className="p-2 md:p-4 space-y-1 border-b border-border/10">
                <div className="flex items-center gap-4 px-4 py-1">
                  <span className="text-[9px] font-black uppercase text-muted-foreground w-8 shrink-0">To</span>
                  <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-bold" value={composeForm.to} onChange={e => setComposeForm({...composeForm, to: e.target.value})} />
                  <div className="flex gap-2">
                    <button onClick={() => setComposeForm(f => ({...f, showCC: !f.showCC}))} className="text-[8px] font-black uppercase opacity-40 hover:opacity-100 transition-opacity">CC</button>
                    <button onClick={() => setComposeForm(f => ({...f, showBCC: !f.showBCC}))} className="text-[8px] font-black uppercase opacity-40 hover:opacity-100 transition-opacity">BCC</button>
                  </div>
                </div>
                {composeForm.showCC && (
                  <div className="flex items-center gap-4 px-4 py-1 border-t border-border/5">
                    <span className="text-[9px] font-black uppercase text-muted-foreground w-8 shrink-0">CC</span>
                    <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none" value={composeForm.cc} onChange={e => setComposeForm({...composeForm, cc: e.target.value})} />
                  </div>
                )}
                {composeForm.showBCC && (
                  <div className="flex items-center gap-4 px-4 py-1 border-t border-border/5">
                    <span className="text-[9px] font-black uppercase text-muted-foreground w-8 shrink-0">BCC</span>
                    <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none" value={composeForm.bcc} onChange={e => setComposeForm({...composeForm, bcc: e.target.value})} />
                  </div>
                )}
                <div className="flex items-center gap-4 px-4 py-2 border-t border-border/10">
                  <span className="text-[9px] font-black uppercase text-muted-foreground w-8 shrink-0">Sub</span>
                  <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-black" value={composeForm.subject} onChange={e => setComposeForm({...composeForm, subject: e.target.value})} />
                </div>
              </div>

              <div className="flex-1 p-4 md:p-8">
                <textarea 
                  className="w-full h-full bg-transparent border-none focus:outline-none resize-none text-sm font-medium leading-relaxed custom-scrollbar"
                  placeholder="Draft dispatch..."
                  value={composeForm.body}
                  onChange={e => setComposeForm({...composeForm, body: e.target.value})}
                />
              </div>

              <footer className="p-4 md:p-6 border-t border-border/30 bg-secondary/5 flex items-center justify-between shrink-0">
                <Button onClick={handleSend} disabled={isSending || !activeMailboxId || !composeForm.to} className="h-12 px-8 rounded-2xl gap-3 shadow-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">
                  {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                  <span className="hidden sm:inline">Propagate Dispatch</span>
                  <span className="sm:hidden">Send</span>
                </Button>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50"><RotateCcw className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50"><Paperclip className="w-5 h-5" /></Button>
                </div>
              </footer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
