'use client';

import React, { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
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
  RefreshCcw,
  Box,
  Tags,
  LayoutTemplate,
  Monitor,
  AlertCircle,
  Target,
  FileEdit,
  Binary,
  Sparkles,
  Paintbrush,
  BadgeCheck,
  Trophy,
  HeartPulse,
  ListTodo,
  HelpCircle,
  MessageSquare,
  Radio,
  Timer,
  PlusCircle,
  CalendarCheck,
  File as FileIcon,
  Download
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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
  DialogDescription,
  DialogFooter 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useQueryMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { getAuthorizedMailboxes } from '@/app/actions/mail-settings';
import { syncMailboxAction } from '@/app/actions/mail-sync';
import { sendEmailAction, stabilizeDraftAction, purgeEmailAction, moveEmailToFolderAction, recordMailAudit } from '@/app/actions/mail-ops';
import { cn } from '@/lib/utils';
import { format, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { where } from 'firebase/firestore';
import type { EmailMessage, EmailFolder } from '@/types/domain';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * APN Mail Center - SECURITY & SESSION HARDENED v6.1
 * 
 * Orchestrates technical communications with real-time zero-trust authorization monitoring.
 * FIXED: Added File as FileIcon to lucide imports to resolve usage in reading pane.
 */

const FOLDERS: { id: EmailFolder; label: string; icon: any }[] = [
  { id: 'INBOX', label: 'Inbox', icon: Inbox },
  { id: 'SENT', label: 'Sent', icon: Send },
  { id: 'DRAFTS', label: 'Drafts', icon: FileText },
  { id: 'ARCHIVE', label: 'Archive', icon: Archive },
  { id: 'SPAM', label: 'Spam', icon: AlertCircle },
  { id: 'TRASH', label: 'Trash', icon: Trash2 },
];

function MailCenterContent() {
  const { user } = useUser();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  
  const [activeFolder, setActiveFolder] = useState<EmailFolder>('INBOX');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);
  
  const [mailboxes, setMailboxes] = useState<any[]>([]);
  const [activeMailboxId, setActiveMailboxId] = useState<string | null>(null);
  const [loadingMailboxes, setLoadingMailboxes] = useState(true);
  
  const [composeForm, setComposeForm] = useState({
    id: '', 
    to: '', cc: '', bcc: '', subject: '', body: '',
    showCC: false, showBCC: false
  });

  const [linkedNode, setLinkedNode] = useState<{ type: string; id: string }>({ type: 'NONE', id: '' });
  const [isDraftSaving, setIsDraftSaving] = useState(false);
  const [lastAutoSave, setLastAutoSave] = useState<Date | null>(null);
  const [isActionProcessing, setIsActionProcessing] = useState<string | null>(null);

  // Advanced Search Mesh
  const [searchFilters, setSearchFilters] = useState({
    sender: '',
    recipient: '',
    subject: '',
    keywords: '',
    dateStart: '',
    dateEnd: '',
    hasAttachment: false,
    status: 'ALL' as 'ALL' | 'READ' | 'UNREAD'
  });

  // Load Authorized Mailboxes & Monitor Session Rights
  const loadMailboxes = useCallback(async () => {
    if (!user) return;
    const res = await getAuthorizedMailboxes(user.uid);
    if (res.success && res.data) {
      setMailboxes(res.data);
      
      // --- AUTHORIZATION SESSION GUARD ---
      // If the active mailbox is no longer permitted, displace the identity
      if (activeMailboxId && !res.data.some(m => m.id === activeMailboxId)) {
        console.warn(`[MAIL SECURITY] Access revoked for mailbox ${activeMailboxId}`);
        setActiveMailboxId(null);
        setSelectedEmailId(null);
        toast({ 
          variant: "destructive", 
          title: "Access Revoked", 
          description: "Your permissions for this communication node have shifted." 
        });
      }

      const urlMailboxId = searchParams.get('mailboxId');
      if (urlMailboxId && res.data.some(m => m.id === urlMailboxId)) {
        setActiveMailboxId(urlMailboxId);
      } else if (res.data.length > 0 && !activeMailboxId) {
        const firstMailbox = res.data[0];
        setActiveMailboxId(firstMailbox.id);
        handleSync(firstMailbox.id);
      }
    }
    setLoadingMailboxes(false);
  }, [user, activeMailboxId, searchParams, toast]);

  useEffect(() => {
    loadMailboxes();
  }, [loadMailboxes]);

  // Registry Constraints
  const mailConstraints = useMemo(() => {
    if (!activeMailboxId) return [where('isDeleted', '==', true)];
    return [where('mailboxId', '==', activeMailboxId)];
  }, [activeMailboxId]);

  const { data: messages, loading: messagesLoading } = useQueryMesh<EmailMessage>('emails', mailConstraints, 500, !!activeMailboxId);

  useEffect(() => {
    const urlEmailId = searchParams.get('emailId');
    if (urlEmailId && urlEmailId !== 'multiple') {
      if (messages.some(m => m.id === urlEmailId)) {
        setSelectedEmailId(urlEmailId);
        const targetEmail = messages.find(m => m.id === urlEmailId);
        if (targetEmail && targetEmail.folder !== activeFolder) {
          setActiveFolder(targetEmail.folder);
        }
      }
    } else if (urlEmailId === 'multiple') {
      setSelectedEmailId(null);
      setActiveFolder('INBOX');
    }
  }, [searchParams, messages, activeFolder]);

  // --- AUDIT PROTOCOLS ---
  
  useEffect(() => {
    if (activeMailboxId) {
      recordMailAudit({ action: 'MAILBOX_SELECT', mailboxId: activeMailboxId });
    }
  }, [activeMailboxId]);

  useEffect(() => {
    if (selectedEmailId && activeMailboxId) {
      const email = messages.find(m => m.id === selectedEmailId);
      if (email) {
        recordMailAudit({ 
          action: 'EMAIL_OPEN', 
          mailboxId: activeMailboxId, 
          messageId: email.displayId || selectedEmailId 
        });
      }
    }
  }, [selectedEmailId, activeMailboxId, messages]);

  const handleDownload = (email: EmailMessage, fileName: string) => {
    if (activeMailboxId) {
      recordMailAudit({ 
        action: 'ATTACHMENT_DOWNLOAD', 
        mailboxId: activeMailboxId, 
        messageId: email.displayId,
        metadata: { fileName }
      });
    }
  };

  const isFilterActive = useMemo(() => {
    return !!(searchFilters.sender || searchFilters.recipient || searchFilters.subject || searchFilters.keywords || searchFilters.dateStart || searchFilters.dateEnd || searchFilters.hasAttachment || searchFilters.status !== 'ALL');
  }, [searchFilters]);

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

    if (isFilterActive) {
      list = list.filter(m => {
        const matchesSender = !searchFilters.sender || m.from.email.toLowerCase().includes(searchFilters.sender.toLowerCase()) || m.from.name?.toLowerCase().includes(searchFilters.sender.toLowerCase());
        const matchesRecipient = !searchFilters.recipient || m.to.some(t => t.toLowerCase().includes(searchFilters.recipient.toLowerCase()));
        const matchesSubject = !searchFilters.subject || m.subject.toLowerCase().includes(searchFilters.subject.toLowerCase());
        const matchesKeywords = !searchFilters.keywords || m.body.toLowerCase().includes(searchFilters.keywords.toLowerCase());
        const matchesAttachment = !searchFilters.hasAttachment || m.hasAttachments;
        
        let matchesStatus = true;
        if (searchFilters.status === 'READ') matchesStatus = m.isRead === true;
        if (searchFilters.status === 'UNREAD') matchesStatus = m.isRead === false;

        let matchesDate = true;
        if (m.timestamp) {
          const date = m.timestamp.toDate();
          if (searchFilters.dateStart && isBefore(date, startOfDay(new Date(searchFilters.dateStart)))) matchesDate = false;
          if (searchFilters.dateEnd && isAfter(date, endOfDay(new Date(searchFilters.dateEnd)))) matchesDate = false;
        }

        return matchesSender && matchesRecipient && matchesSubject && matchesKeywords && matchesAttachment && matchesStatus && matchesDate;
      });
    }

    return list.sort((a, b) => {
      const ta = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : 0;
      const tb = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : 0;
      return tb - ta;
    });
  }, [messages, activeFolder, searchQuery, searchFilters, isFilterActive]);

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
      if (result.success && result.count > 0) {
        toast({ title: "Mesh Synchronized", description: `${result.count} dispatches resolved.` });
      } else if (!result.success && result.error?.includes('Denied')) {
        // DISPLACEMENT PROTOCOL: Revoke active session if sync refused
        setActiveMailboxId(null);
        setSelectedEmailId(null);
        toast({ variant: "destructive", title: "Access Revoked", description: "Authorization protocol failed." });
      }
    } catch (e) {
      console.warn('[MAIL UI] Sync anomaly', e);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCompose = (type: 'new' | 'reply' | 'reply-all' | 'forward' | 'draft' = 'new', source?: EmailMessage) => {
    if (activeMailboxId) {
      recordMailAudit({ 
        action: 'EMAIL_COMPOSE_INIT', 
        mailboxId: activeMailboxId, 
        messageId: source?.displayId,
        metadata: { type }
      });
    }

    if (type === 'new') {
      setComposeForm({ id: '', to: '', cc: '', bcc: '', subject: '', body: '', showCC: false, showBCC: false });
      setLinkedNode({ type: 'NONE', id: '' });
    } else if (type === 'draft' && source) {
      setComposeForm({
        id: source.id,
        to: source.to.join(', '),
        cc: source.cc.join(', '),
        bcc: source.bcc.join(', '),
        subject: source.subject,
        body: source.body,
        showCC: source.cc.length > 0,
        showBCC: source.bcc.length > 0
      });
      setLinkedNode({ 
        type: source.projectId ? 'PROJECT' : source.clientId ? 'CLIENT' : 'NONE', 
        id: source.projectId || source.clientId || '' 
      });
    } else if (source) {
      const prefix = type === 'forward' ? 'Fwd: ' : 'Re: ';
      setComposeForm({
        id: '',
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

  const handleSaveDraft = useCallback(async (isAuto = false) => {
    if (!activeMailboxId || isDraftSaving) return;
    setIsDraftSaving(true);
    try {
      const result = await stabilizeDraftAction({
        id: composeForm.id,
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
        setComposeForm(prev => ({ ...prev, id: result.id! }));
        setLastAutoSave(new Date());
        if (!isAuto) toast({ title: "Draft Stabilized" });
      } else if (result.error?.includes('Denied')) {
        setIsComposeOpen(false);
        setActiveMailboxId(null);
        toast({ variant: "destructive", title: "Access Revoked" });
      }
    } finally {
      setIsDraftSaving(false);
    }
  }, [activeMailboxId, composeForm, linkedNode, isDraftSaving, toast]);

  useEffect(() => {
    if (!isComposeOpen || (!composeForm.to && !composeForm.subject && !composeForm.body)) return;
    const timer = setTimeout(() => handleSaveDraft(true), 30000); 
    return () => clearTimeout(timer);
  }, [isComposeOpen, composeForm.to, composeForm.subject, composeForm.body, handleSaveDraft]);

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
        projectId: linkedNode.type === 'PROJECT' ? linkedNode.id : undefined,
        draftId: composeForm.id || undefined
      });

      if (result.success) {
        toast({ title: "Dispatch Propagated", description: "Message sent and stabilized." });
        setIsComposeOpen(false);
      } else {
        toast({ variant: "destructive", title: "Transmission Failed", description: result.error });
        if (result.error?.includes('Denied')) {
           setIsComposeOpen(false);
           setActiveMailboxId(null);
        }
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleMoveToFolder = async (id: string, folder: EmailFolder) => {
    setIsActionProcessing(id);
    try {
      const res = await moveEmailToFolderAction(id, folder);
      if (res.success) {
        const folderLabel = FOLDERS.find(f => f.id === folder)?.label || folder;
        toast({ title: "Dispatch Relocated", description: `Node moved to ${folderLabel} mesh.` });
        if (selectedEmailId === id) setSelectedEmailId(null);
      } else {
        toast({ variant: "destructive", title: "Relocation Failed", description: res.error });
        if (res.error?.includes('Denied')) {
           setActiveMailboxId(null);
           setSelectedEmailId(null);
        }
      }
    } finally {
      setIsActionProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical removal of this node?')) return;
    const res = await purgeEmailAction(id);
    if (res.success) {
      toast({ title: "Registry Node Purged" });
      if (selectedEmailId === id) setSelectedEmailId(null);
    } else {
      toast({ variant: "destructive", title: "Purge Failed", description: res.error });
    }
  };

  const clearFilters = () => {
    setSearchFilters({
      sender: '', recipient: '', subject: '', keywords: '',
      dateStart: '', dateEnd: '', hasAttachment: false, status: 'ALL'
    });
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
                 {mailboxes.map(m => (
                   <DropdownMenuItem 
                    key={m.id} 
                    onClick={() => { setActiveMailboxId(m.id); setSelectedEmailId(null); handleSync(m.id); }}
                    className={cn("rounded-xl px-4 py-2 font-bold gap-3", activeMailboxId === m.id ? "bg-primary/10 text-primary" : "")}
                   >
                      <Globe className="w-4 h-4" /> 
                      <div className="flex flex-col">
                        <span className="text-xs">{m.displayName}</span>
                        <span className="text-[8px] font-black opacity-60">{m.email}</span>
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

      {/* Message List */}
      <Card className={cn(
        "flex flex-col border-none glass-card overflow-hidden shrink-0 transition-all duration-500",
        selectedEmailId ? "hidden lg:flex lg:w-96" : "w-full md:flex-1"
      )}>
        <CardHeader className="p-4 md:p-6 border-b border-border/30 bg-secondary/5 space-y-4">
          <div className="flex items-center justify-between">
             <h3 className="font-black uppercase tracking-widest text-xs">{activeFolder}</h3>
             <div className="flex items-center gap-2">
                {isFilterActive && (
                  <Badge variant="success" onClick={clearFilters} className="cursor-pointer gap-2 h-7 px-3 animate-fade-in-up">
                    <CheckCircle2 className="w-3 h-3" /> Filters Active
                  </Badge>
                )}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("h-9 w-9 rounded-lg", isFilterActive && "text-primary bg-primary/10")} 
                  onClick={() => setIsSearchDialogOpen(true)}
                >
                  <Filter className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("h-9 w-9 rounded-lg", isSyncing && "animate-spin")} 
                  onClick={() => handleSync()}
                  disabled={isSyncing}
                >
                  <RefreshCcw className="w-4 h-4" />
                </Button>
             </div>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Quick search..." 
              className="pl-12 h-11 rounded-xl bg-background"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-y-auto custom-scrollbar">
          {messagesLoading ? (
            <div className="flex justify-center p-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filteredMessages.length === 0 ? (
            <EmptyState icon={Inbox} title="Registry empty" description={isFilterActive ? "No dispatches match your filter criteria." : "No dispatches found in this folder."} className="border-none" />
          ) : (
            <div className="divide-y divide-border/10">
              {filteredMessages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => activeFolder === 'DRAFTS' ? handleCompose('draft', msg) : setSelectedEmailId(msg.id)}
                  className={cn(
                    "w-full text-left p-4 md:p-6 transition-all group flex flex-col gap-2 relative border-l-4",
                    selectedEmailId === msg.id ? "bg-primary/5 border-primary" : (!msg.isRead ? "border-accent/40 bg-accent/5" : "border-transparent hover:bg-secondary/5")
                  )}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 truncate flex-1">
                      {msg.hasAttachments && <Paperclip className="w-3 h-3 text-muted-foreground shrink-0" />}
                      <p className={cn("text-[10px] md:text-xs font-black uppercase truncate", !msg.isRead ? "text-primary" : "text-muted-foreground")}>
                        {activeFolder === 'SENT' ? msg.to.join(', ') : (msg.from.name || msg.from.email)}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground ml-4 shrink-0">
                      {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Sync'}
                    </span>
                  </div>
                  <h4 className={cn("text-xs md:text-sm font-bold truncate tracking-tight", !msg.isRead ? "text-foreground" : "text-muted-foreground")}>
                    {msg.subject}
                  </h4>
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
                
                <div className="flex gap-1 items-center bg-background/50 p-1 rounded-xl border border-border/50">
                  <Button variant="ghost" size="icon" onClick={() => handleMoveToFolder(selectedEmail.id, 'ARCHIVE')} title="Archive" className="h-8 w-8 rounded-lg"><Archive className="w-4 h-4" /></Button>
                  
                  {activeFolder === 'SPAM' ? (
                    <Button variant="ghost" size="icon" onClick={() => handleMoveToFolder(selectedEmail.id, 'INBOX')} title="Not Spam / Restore" className="h-8 w-8 rounded-lg text-primary">
                      <ShieldCheck className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="icon" onClick={() => handleMoveToFolder(selectedEmail.id, 'SPAM')} title="Mark as Spam" className="h-8 w-8 rounded-lg text-orange-500">
                      <ShieldAlert className="w-4 h-4" />
                    </Button>
                  )}

                  <Button variant="ghost" size="icon" onClick={() => handleMoveToFolder(selectedEmail.id, 'TRASH')} title="Trash" className="h-8 w-8 rounded-lg text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleCompose('reply', selectedEmail)} className="rounded-xl"><Reply className="w-5 h-5" /></Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 glass-card p-2 rounded-2xl">
                    <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-3 py-2">Mission Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleCompose('reply-all', selectedEmail)} className="rounded-xl gap-3 font-bold text-xs"><ReplyAll className="w-4 h-4" /> Reply All</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCompose('forward', selectedEmail)} className="rounded-xl gap-3 font-bold text-xs"><Forward className="w-4 h-4" /> Forward</DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border/30" />
                    <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-widest px-3 py-2">Relocate Node</DropdownMenuLabel>
                    {FOLDERS.filter(f => f.id !== activeFolder).map(folder => (
                      <DropdownMenuItem key={folder.id} onClick={() => handleMoveToFolder(selectedEmail.id, folder.id)} className="rounded-xl gap-3 font-bold text-xs">
                        <folder.icon className={cn("w-3.5 h-3.5", folder.id === 'SPAM' ? "text-orange-500" : "")} /> Move to {folder.label}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator className="bg-border/30" />
                    <DropdownMenuItem onClick={() => handlePurge(selectedEmail.id)} className="rounded-xl gap-3 font-bold text-xs text-destructive">
                      <X className="w-4 h-4" /> Purge from Registry
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-8">
              {isActionProcessing === selectedEmail.id && (
                <div className="absolute inset-0 z-50 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                  <Loader2 className="w-10 h-10 animate-spin text-primary" />
                </div>
              )}
              
              <div className="space-y-6">
                <h2 className="text-2xl md:text-3xl font-black tracking-tighter leading-tight">{selectedEmail.subject}</h2>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border/20">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary font-black uppercase">{selectedEmail.from.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-bold text-sm">{selectedEmail.from.name || selectedEmail.from.email}</p>
                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 truncate">to {selectedEmail.to.join(', ')}</p>
                    </div>
                  </div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{selectedEmail.timestamp ? format(selectedEmail.timestamp.toDate(), 'PPPP HH:mm') : '---'}</p>
                </div>
              </div>

              {activeFolder === 'SPAM' && (
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-center justify-between gap-4">
                   <div className="flex items-center gap-3">
                      <ShieldAlert className="w-5 h-5 text-orange-500" />
                      <p className="text-[10px] font-bold text-orange-800 dark:text-orange-200 uppercase tracking-widest">Registry Node isolated as Spam.</p>
                   </div>
                   <Button variant="ghost" size="sm" onClick={() => handleMoveToFolder(selectedEmail.id, 'INBOX')} className="h-8 rounded-xl font-black text-[9px] uppercase tracking-widest border border-orange-500/30 text-orange-600 hover:bg-orange-500 hover:text-white">
                      Not Spam
                   </Button>
                </div>
              )}

              <div className="text-sm font-medium leading-relaxed text-muted-foreground whitespace-pre-wrap bg-secondary/5 p-6 rounded-[2rem] border border-border/30">
                {selectedEmail.body}
              </div>
              
              {selectedEmail.hasAttachments && selectedEmail.attachments?.length > 0 && (
                <div className="space-y-4 pt-8 border-t border-border/20">
                   <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Technical Artifacts</h4>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedEmail.attachments.map((at: any, idx: number) => (
                        <div key={idx} className="p-4 bg-background border border-border/50 rounded-2xl flex items-center justify-between group hover:border-primary/40 transition-all">
                           <div className="flex items-center gap-4 min-w-0">
                              <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center">
                                 <Paperclip className="w-5 h-5 text-primary" />
                              </div>
                              <div className="min-w-0">
                                 <p className="text-xs font-bold truncate">{at.fileName}</p>
                                 <p className="text-[9px] font-black uppercase opacity-40">{Math.round(at.size / 1024)} KB</p>
                              </div>
                           </div>
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             onClick={() => { window.open(at.url); handleDownload(selectedEmail, at.fileName); }} 
                             className="rounded-xl group-hover:bg-primary group-hover:text-white transition-all"
                           >
                             <Download className="w-4 h-4" />
                           </Button>
                        </div>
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
          "fixed z-[150] transition-all duration-500 flex flex-col bg-background lg:bg-transparent shadow-2xl",
          isMaximized ? "inset-0 md:inset-6 lg:inset-12" : "bottom-0 right-12 w-[600px] h-[750px]"
        )}>
          <Card className="flex-1 border-none shadow-2xl lg:rounded-t-[2.5rem] flex flex-col overflow-hidden glass-card">
            <header className="p-4 md:p-6 bg-primary text-primary-foreground flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <AtSign className="w-5 h-5" />
                <div className="flex flex-col">
                  <h3 className="font-black text-[10px] uppercase tracking-widest">New Dispatch</h3>
                  <p className="text-[8px] font-bold opacity-60 uppercase">{activeMailbox?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {lastAutoSave && <span className="text-[8px] font-black uppercase opacity-40 mr-4">Auto-saved {format(lastAutoSave, 'HH:mm:ss')}</span>}
                <Button variant="ghost" size="icon" onClick={() => setIsMaximized(!isMaximized)} className="text-white hover:bg-white/20 h-8 w-8 rounded-lg hidden lg:flex">
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setIsComposeOpen(false)} className="text-white hover:bg-white/20 h-8 w-8 rounded-lg">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </header>

            <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-background">
              <div className="p-2 md:p-4 space-y-1 border-b border-border/10">
                <div className="flex items-center gap-4 px-4 py-1">
                  <span className="text-[9px] font-black uppercase text-muted-foreground w-8 shrink-0">To</span>
                  <Input className="border-none bg-transparent h-8 p-0 text-sm focus-visible:ring-0 shadow-none font-bold" value={composeForm.to} onChange={e => setComposeForm({...composeForm, to: e.target.value})} />
                </div>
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
                <div className="flex gap-4">
                  <Button onClick={handleSend} disabled={isSending || !composeForm.to} className="h-12 px-8 rounded-2xl gap-3 shadow-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest">
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                    Propagate
                  </Button>
                  <Button variant="outline" onClick={() => handleSaveDraft()} disabled={isDraftSaving} className="h-12 px-6 rounded-2xl gap-2 font-black uppercase text-[10px] border-border/50">
                    {isDraftSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3 h-3" />}
                    Draft
                  </Button>
                </div>
                <Button variant="ghost" size="icon" className="rounded-xl h-12 w-12 border border-border/50"><Paperclip className="w-5 h-5" /></Button>
              </footer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Advanced Search Dialog */}
      <Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 mx-auto">
               <Filter className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tight text-center">Advanced Mesh Search</DialogTitle>
            <DialogDescription className="text-center font-medium">Orchestrate complex registry queries across the communication mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Sender</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Email or Name" className="pl-12" value={searchFilters.sender} onChange={e => setSearchFilters({...searchFilters, sender: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Recipient</label>
                <div className="relative">
                  <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Recipient email" className="pl-12" value={searchFilters.recipient} onChange={e => setSearchFilters({...searchFilters, recipient: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject Narrative</label>
              <Input placeholder="Search subject lines..." value={searchFilters.subject} onChange={e => setSearchFilters({...searchFilters, subject: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Technical Keywords (Body)</label>
              <Input placeholder="Search message content..." value={searchFilters.keywords} onChange={e => setSearchFilters({...searchFilters, keywords: e.target.value})} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Start Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="date" className="pl-12" value={searchFilters.dateStart} onChange={e => setSearchFilters({...searchFilters, dateStart: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="date" className="pl-12" value={searchFilters.dateEnd} onChange={e => setSearchFilters({...searchFilters, dateEnd: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/10">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Read Status</label>
                  <Select value={searchFilters.status} onValueChange={(v: any) => setSearchFilters({...searchFilters, status: v})}>
                    <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="ALL">ALL STATUSES</SelectItem>
                      <SelectItem value="READ">READ ONLY</SelectItem>
                      <SelectItem value="UNREAD">UNREAD ONLY</SelectItem>
                    </SelectContent>
                  </Select>
               </div>
               <div className="flex items-center gap-3 pt-6 px-2">
                  <Checkbox 
                    id="has-attachment" 
                    checked={searchFilters.hasAttachment} 
                    onCheckedChange={(c) => setSearchFilters({...searchFilters, hasAttachment: c === true})} 
                  />
                  <Label htmlFor="has-attachment" className="text-[10px] font-black uppercase tracking-widest cursor-pointer">Has Attachments Only</Label>
               </div>
            </div>
          </div>

          <DialogFooter className="pt-8 border-t border-border/20">
            <Button variant="ghost" onClick={clearFilters} className="rounded-xl gap-2 h-12 px-6 border-border/50 text-muted-foreground">
               <RotateCcw className="w-4 h-4" /> Reset Filters
            </Button>
            <Button onClick={() => setIsSearchDialogOpen(false)} className="px-12 shadow-2xl h-12 rounded-xl font-black uppercase text-[10px] tracking-widest">
              Stabilize Search
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MailCenter() {
  return (
    <Suspense fallback={<div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>}>
      <MailCenterContent />
    </Suspense>
  );
}
