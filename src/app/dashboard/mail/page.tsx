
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
  Paperplane,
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
  CreditCard
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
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
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { db } from '@/core/firebase/client';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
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
  
  // Compose State
  const [composeForm, setComposeForm] = useState({
    to: '', cc: '', bcc: '', subject: '', body: '',
    showCC: false, showBCC: false
  });

  const [linkedNode, setLinkedNode] = useState<{ type: string; id: string }>({ type: 'NONE', id: '' });

  const { data: messages, loading } = useQueryMesh<EmailMessage>('emails');
  const { data: clients } = useQueryMesh<any>('clients');
  const { data: projects } = useQueryMesh<any>('projects');
  const { data: invoices } = useQueryMesh<any>('invoices');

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
    return list;
  }, [messages, activeFolder, searchQuery]);

  const selectedEmail = useMemo(() => 
    messages.find(m => m.id === selectedEmailId), 
    [messages, selectedEmailId]
  );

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
    if (!user) return;
    setIsSending(true);
    try {
      const serial = Math.floor(Math.random() * 1000000);
      const displayId = generateAPNId('DOC', serial);
      
      const payload: any = {
        mailboxId: user.uid,
        from: { email: user.email!, name: user.displayName || 'Officer' },
        to: composeForm.to.split(',').map(e => e.trim()),
        cc: composeForm.cc ? composeForm.cc.split(',').map(e => e.trim()) : [],
        bcc: composeForm.bcc ? composeForm.bcc.split(',').map(e => e.trim()) : [],
        subject: composeForm.subject,
        body: composeForm.body,
        folder: 'SENT',
        isRead: true,
        isStarred: false,
        hasAttachments: false,
        attachments: [],
        timestamp: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isDeleted: false,
        displayId,
        // Context Links
        clientId: linkedNode.type === 'CLIENT' ? linkedNode.id : null,
        projectId: linkedNode.type === 'PROJECT' ? linkedNode.id : null,
        invoiceId: linkedNode.type === 'INVOICE' ? linkedNode.id : null,
      };

      await addDoc(collection(db, 'emails'), payload);
      
      toast({ title: "Dispatch Synchronized", description: "Message propagated and recorded in corporate history." });
      setIsComposeOpen(false);
    } catch (e) {
      toast({ variant: 'destructive', title: 'Propagation Error' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-8 animate-fade-in-up">
      
      {/* 1. Sidebar Navigation */}
      <Card className="w-64 border-none glass-card flex flex-col shrink-0 overflow-hidden">
        <div className="p-6">
          <Button onClick={() => handleCompose()} className="w-full h-14 rounded-2xl gap-3 text-sm font-black uppercase tracking-widest shadow-2xl shadow-primary/20">
            <Plus className="w-5 h-5" /> Compose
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
              {folder.id === 'INBOX' && (
                <Badge variant="secondary" className={cn("rounded-full px-2 py-0.5 text-[10px]", activeFolder === folder.id ? "bg-white/20 text-white" : "")}>
                  {messages.filter(m => m.folder === 'INBOX' && !m.isRead).length}
                </Badge>
              )}
            </button>
          ))}

          <div className="pt-8 px-4 pb-2">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Operational Mesh</p>
          </div>
          {['Client Updates', 'Operational', 'Legal'].map((label) => (
            <button key={label} className="w-full flex items-center gap-4 px-4 py-2.5 rounded-xl hover:bg-secondary/10 transition-all text-sm font-bold text-muted-foreground hover:text-primary">
              <div className="w-2 h-2 rounded-full bg-primary/40" />
              {label}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* 2. Message List Mesh */}
      <Card className={cn(
        "flex flex-col border-none glass-card overflow-hidden shrink-0 transition-all duration-500",
        selectedEmailId ? "w-96" : "flex-1"
      )}>
        <CardHeader className="p-6 border-b border-border/30 bg-secondary/5">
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
          {loading ? (
            <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 opacity-40">
               <Inbox className="w-12 h-12" />
               <p className="text-xs font-black uppercase tracking-widest">No messages detected in {activeFolder}</p>
            </div>
          ) : (
            <div className="divide-y divide-border/20">
              {filteredMessages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelectedEmailId(msg.id)}
                  className={cn(
                    "w-full text-left p-6 transition-all group flex flex-col gap-2 relative",
                    selectedEmailId === msg.id ? "bg-primary/5" : "hover:bg-secondary/5",
                    !msg.isRead && "bg-primary/[0.02]"
                  )}
                >
                  {!msg.isRead && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />}
                  <div className="flex justify-between items-center">
                    <p className={cn("text-xs font-black uppercase tracking-tight truncate flex-1", !msg.isRead ? "text-primary" : "text-muted-foreground")}>
                      {msg.from.name || msg.from.email}
                    </p>
                    <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap ml-4">
                      {format(msg.timestamp?.toDate() || new Date(), 'HH:mm')}
                    </span>
                  </div>
                  <h4 className={cn("text-sm font-bold truncate tracking-tight", !msg.isRead ? "text-foreground" : "text-muted-foreground")}>
                    {msg.subject}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    {msg.projectId && <Badge variant="outline" className="text-[8px] bg-primary/5">Project</Badge>}
                    {msg.hasAttachments && <Paperclip className="w-3 h-3 text-muted-foreground/40" />}
                    {msg.isStarred && <Star className="w-3 h-3 text-orange-400 fill-orange-400" />}
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Reading Pane */}
      <Card className="flex-1 border-none glass-card flex flex-col overflow-hidden relative">
        {!selectedEmail ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
              <Paperplane className="w-12 h-12 text-primary" />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.2em]">Select an identity node to read</p>
          </div>
        ) : (
          <>
            <header className="p-6 border-b border-border/30 bg-secondary/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="rounded-xl"><Archive className="w-5 h-5" /></Button>
                <Button variant="ghost" size="icon" className="rounded-xl"><Trash2 className="w-5 h-5" /></Button>
                <div className="h-6 w-[1px] bg-border/50 mx-2" />
                <Button variant="ghost" size="icon" className="rounded-xl"><RotateCcw className="w-5 h-5" /></Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleCompose('reply', selectedEmail)} className="rounded-xl"><Reply className="w-5 h-5" /></Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 glass-card p-2 rounded-2xl">
                    <DropdownMenuItem onClick={() => handleCompose('reply-all', selectedEmail)} className="rounded-xl gap-3 font-bold"><ReplyAll className="w-4 h-4" /> Reply All</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCompose('forward', selectedEmail)} className="rounded-xl gap-3 font-bold"><Forward className="w-4 h-4" /> Forward</DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl gap-3 font-bold text-destructive focus:text-destructive"><Trash2 className="w-4 h-4" /> Move to Trash</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-12">
              <div className="space-y-6">
                <h2 className="text-3xl font-black tracking-tighter leading-none">{selectedEmail.subject}</h2>
                <div className="flex items-center justify-between pt-4 border-t border-border/20">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary font-black uppercase">{selectedEmail.from.name?.charAt(0) || selectedEmail.from.email.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold">{selectedEmail.from.name || selectedEmail.from.email}</p>
                        <span className="text-[10px] text-muted-foreground">&lt;{selectedEmail.from.email}&gt;</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                        to {selectedEmail.to.join(', ')}
                        <Badge variant="outline" className="h-4 px-1 text-[7px]">Details</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{format(selectedEmail.timestamp?.toDate() || new Date(), 'PPPP')}</p>
                  </div>
                </div>
              </div>

              {/* Context Breadcrumb */}
              {(selectedEmail.projectId || selectedEmail.clientId) && (
                <div className="flex gap-2">
                   {selectedEmail.projectId && (
                     <Badge variant="outline" className="gap-2 py-1.5 px-4 rounded-xl bg-primary/5 text-primary border-primary/20">
                       <Briefcase className="w-3 h-3" /> Project Node Linked
                     </Badge>
                   )}
                   {selectedEmail.clientId && (
                     <Badge variant="outline" className="gap-2 py-1.5 px-4 rounded-xl bg-accent/5 text-accent border-accent/20">
                       <User className="w-3 h-3" /> Entity Node Linked
                     </Badge>
                   )}
                </div>
              )}

              <div className="text-sm font-medium leading-relaxed text-muted-foreground whitespace-pre-wrap selection:bg-primary/20">
                {selectedEmail.body}
              </div>

              {selectedEmail.hasAttachments && (
                <div className="pt-12 border-t border-border/20">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-6 flex items-center gap-2">
                    <Paperclip className="w-4 h-4" /> Technical Artifacts ({selectedEmail.attachments.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedEmail.attachments.map((file, i) => (
                      <Card key={i} className="group border-none glass-card bg-secondary/5 hover:bg-secondary/10 transition-all p-4 flex items-center gap-4">
                        <FileText className="w-5 h-5 text-primary" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{file.fileName}</p>
                          <p className="text-[9px] font-black uppercase opacity-40">{Math.round(file.size / 1024)} KB</p>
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

      {/* 4. Advanced Compose Overlay */}
      {isComposeOpen && (
        <div className={cn(
          "fixed bottom-0 right-12 z-[150] transition-all duration-500 flex flex-col",
          isMaximized ? "inset-12" : "w-[600px] h-[750px]"
        )}>
          <Card className="flex-1 border-none shadow-[0_50px_100px_rgba(0,0,0,0.2)] rounded-t-[2.5rem] flex flex-col overflow-hidden glass-card">
            <header className="p-6 bg-primary text-primary-foreground flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AtSign className="w-5 h-5" />
                <h3 className="font-black text-sm uppercase tracking-widest">Contextual Dispatch</h3>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setIsMaximized(!isMaximized)} className="text-white hover:bg-white/20 h-8 w-8 rounded-lg">
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setIsComposeOpen(false)} className="text-white hover:bg-white/20 h-8 w-8 rounded-lg">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </header>

            <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-background">
              <div className="p-4 space-y-0.5 border-b border-border/30">
                <div className="flex items-center gap-4 px-4 py-2">
                  <span className="text-[10px] font-black uppercase text-muted-foreground w-12">To</span>
                  <Input 
                    className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-bold"
                    placeholder="Recipients..."
                    value={composeForm.to}
                    onChange={e => setComposeForm({...composeForm, to: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setComposeForm({...composeForm, showCC: !composeForm.showCC})} className="text-[9px] font-black uppercase text-muted-foreground">CC</button>
                    <button onClick={() => setComposeForm({...composeForm, showBCC: !composeForm.showBCC})} className="text-[9px] font-black uppercase text-muted-foreground">BCC</button>
                  </div>
                </div>
                {composeForm.showCC && (
                  <div className="flex items-center gap-4 px-4 py-2 border-t border-border/10">
                    <span className="text-[10px] font-black uppercase text-muted-foreground w-12">Cc</span>
                    <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-bold" value={composeForm.cc} onChange={e => setComposeForm({...composeForm, cc: e.target.value})} />
                  </div>
                )}
                <div className="flex items-center gap-4 px-4 py-3 border-t border-border/10">
                  <span className="text-[10px] font-black uppercase text-muted-foreground w-12">Sub</span>
                  <Input 
                    className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-black"
                    placeholder="Technical Objective..."
                    value={composeForm.subject}
                    onChange={e => setComposeForm({...composeForm, subject: e.target.value})}
                  />
                </div>
                
                {/* Linking Node */}
                <div className="flex items-center gap-4 px-4 py-3 border-t border-border/10 bg-primary/5">
                   <LinkIcon className="w-4 h-4 text-primary shrink-0" />
                   <div className="flex gap-2 flex-1">
                      <Select value={linkedNode.type} onValueChange={v => setLinkedNode({ type: v, id: '' })}>
                         <SelectTrigger className="h-8 border-none bg-transparent text-[10px] font-black uppercase tracking-widest w-32 shadow-none">
                            <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="rounded-xl">
                            <SelectItem value="NONE">No Link</SelectItem>
                            <SelectItem value="CLIENT">Client</SelectItem>
                            <SelectItem value="PROJECT">Project</SelectItem>
                            <SelectItem value="INVOICE">Invoice</SelectItem>
                         </SelectContent>
                      </Select>
                      
                      {linkedNode.type !== 'NONE' && (
                        <Select value={linkedNode.id} onValueChange={v => setLinkedNode({ ...linkedNode, id: v })}>
                           <SelectTrigger className="h-8 border-none bg-transparent text-[10px] font-bold w-full shadow-none">
                              <SelectValue placeholder={`Select ${linkedNode.type.toLowerCase()}...`} />
                           </SelectTrigger>
                           <SelectContent className="rounded-xl">
                              {linkedNode.type === 'CLIENT' && clients.map(c => <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>)}
                              {linkedNode.type === 'PROJECT' && projects.map(p => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                              {linkedNode.type === 'INVOICE' && invoices.map(i => <SelectItem key={i.id} value={i.id}>{i.displayId}</SelectItem>)}
                           </SelectContent>
                        </Select>
                      )}
                   </div>
                </div>
              </div>

              <div className="flex-1 p-8">
                <textarea 
                  className="w-full h-full bg-transparent border-none focus:outline-none resize-none text-sm font-medium leading-relaxed"
                  placeholder="Draft corporate dispatch..."
                  value={composeForm.body}
                  onChange={e => setComposeForm({...composeForm, body: e.target.value})}
                />
              </div>

              <footer className="p-6 border-t border-border/30 bg-secondary/5 flex items-center justify-between">
                <Button onClick={handleSend} disabled={isSending} className="h-12 px-8 rounded-2xl gap-3 shadow-xl shadow-primary/30">
                  {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                  Propagate Dispatch
                </Button>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="rounded-xl"><Paperclip className="w-5 h-5" /></Button>
                  <Button variant="ghost" size="icon" className="rounded-xl text-muted-foreground/40 hover:text-destructive"><Trash2 className="w-5 h-5" /></Button>
                </div>
              </footer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
