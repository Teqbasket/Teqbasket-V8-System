
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MessageSquare, 
  Send, 
  Search, 
  Plus, 
  Hash, 
  Users, 
  Lock, 
  Briefcase, 
  User, 
  Loader2, 
  MoreVertical,
  Paperclip,
  CheckCheck,
  Check,
  ChevronLeft,
  Settings2,
  X,
  Pin,
  Smile,
  Reply,
  FileIcon,
  Download,
  SearchCode,
  BellRing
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
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/hooks/use-audio';
import { db } from '@/core/firebase/client';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  where,
  doc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { 
  sendMessage, 
  initializeChatRoom, 
  markRoomAsRead, 
  setTypingStatus, 
  togglePinMessage, 
  addReaction 
} from '@/app/actions/chat-ops';

export default function ChatHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [msgSearchQuery, setMsgSearchQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [replyTo, setReplyTo] = useState<any>(null);
  const [isSearchingMessages, setIsSearchingMessages] = useState(false);

  // Synchronize Room Mesh
  const { data: rooms, loading: roomsLoading } = useQueryMesh<any>('chatRooms');
  const { data: staff } = useQueryMesh<any>('staff_members');

  // Real-time Message Propagation - Optimized for Latest Nodes
  useEffect(() => {
    if (!activeRoomId || !user) return;

    markRoomAsRead(activeRoomId, user.uid);

    const q = query(
      collection(db, 'chatRooms', activeRoomId, 'messages'),
      orderBy('timestamp', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      // Forensic reversal for display
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).reverse();
      
      const lastMsg = msgs[msgs.length - 1];
      if (lastMsg && lastMsg.senderId !== user.uid && !lastMsg.readBy?.includes(user.uid)) {
        triggerSound('RECEIVED');
        updateDoc(doc(db, 'chatRooms', activeRoomId, 'messages', lastMsg.id), {
          readBy: [...(lastMsg.readBy || []), user.uid]
        });
      }
      
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });

    return () => unsubscribe();
  }, [activeRoomId, user?.uid]);

  // Strategic Handshake Throttling
  const lastTypingUpdate = useRef<number>(0);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const handleTyping = () => {
    if (!activeRoomId || !user) return;
    
    const now = Date.now();
    if (now - lastTypingUpdate.current > 3000) {
      setTypingStatus(activeRoomId, user.uid, true);
      lastTypingUpdate.current = now;
    }
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTypingStatus(activeRoomId, user.uid, false);
      lastTypingUpdate.current = 0;
    }, 4000);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeRoomId || !newMessage.trim() || !user) return;

    const content = newMessage.trim();
    setNewMessage('');
    const currentReply = replyTo;
    setReplyTo(null);
    setIsSending(true);

    try {
      await sendMessage(activeRoomId, {
        senderId: user.uid,
        senderName: user.displayName || 'System User',
        content,
        replyTo: currentReply?.id
      });
      triggerSound('SENT');
      setTypingStatus(activeRoomId, user.uid, false);
      lastTypingUpdate.current = 0;
    } catch (e) {
      toast({ variant: 'destructive', title: 'Propagation Failed' });
    } finally {
      setIsSending(false);
    }
  };

  const handleReaction = async (msgId: string, emoji: string) => {
    if (!activeRoomId || !user) return;
    await addReaction(activeRoomId, msgId, user.uid, emoji);
  };

  const handlePin = async (msgId: string, currentPin: boolean) => {
    if (!activeRoomId) return;
    await togglePinMessage(activeRoomId, msgId, !currentPin);
    toast({ title: !currentPin ? "Message Pinned" : "Message Unpinned" });
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  
  const filteredMessages = useMemo(() => {
    if (!msgSearchQuery) return messages;
    return messages.filter(m => m.content.toLowerCase().includes(msgSearchQuery.toLowerCase()));
  }, [messages, msgSearchQuery]);

  const typingUsers = useMemo(() => {
    if (!activeRoom?.typing) return [];
    return Object.entries(activeRoom.typing)
      .filter(([uid, typing]) => typing && uid !== user?.uid)
      .map(([uid]) => staff.find(s => s.uid === uid)?.name || 'Someone');
  }, [activeRoom, user?.uid, staff]);

  return (
    <div className="h-[calc(100vh-10rem)] md:h-[calc(100vh-12rem)] flex gap-4 md:gap-8 animate-fade-in-up">
      {/* Sidebar: Mobile hidden when room active */}
      <Card className={cn(
        "w-full lg:w-80 border-none glass-card flex flex-col overflow-hidden shrink-0 transition-all",
        activeRoomId ? "hidden lg:flex" : "flex"
      )}>
        <CardHeader className="p-4 md:p-6 border-b border-border/30">
          <div className="flex items-center justify-between mb-4">
            <CardTitle className="text-xl font-black tracking-tight">Chat Mesh</CardTitle>
            <Button variant="ghost" size="icon" className="rounded-xl"><Plus className="w-5 h-5" /></Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input 
              placeholder="Query Channels..." 
              className="pl-9 h-10 text-xs rounded-xl"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-2 md:p-3 custom-scrollbar space-y-1">
          {roomsLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : rooms.filter(r => r.title?.toLowerCase().includes(searchQuery.toLowerCase())).map((room) => {
            const isSelected = activeRoomId === room.id;
            const Icon = room.type === 'PROJECT' ? Briefcase : room.type === 'LEADERSHIP' ? Lock : room.type === 'DM' ? User : Hash;
            const unreadCount = room.unreadCounts?.[user?.uid || ''] || 0;

            return (
              <button
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                className={cn(
                  "w-full text-left p-3 rounded-xl transition-all flex items-center gap-4 group relative",
                  isSelected ? "bg-primary text-primary-foreground shadow-lg" : "hover:bg-secondary/10"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  isSelected ? "bg-white/20" : "bg-primary/10 text-primary"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <p className="font-bold text-sm truncate">{room.title || 'Direct Message'}</p>
                    {room.lastMessage && (
                      <span className={cn("text-[8px] uppercase font-black opacity-60 ml-2", isSelected ? "text-white" : "")}>
                        {format(room.lastMessage.timestamp?.toDate() || new Date(), 'HH:mm')}
                      </span>
                    )}
                  </div>
                  <p className={cn("text-[10px] font-medium truncate opacity-60", isSelected ? "text-white" : "text-muted-foreground")}>
                    {room.lastMessage ? `${room.lastMessage.senderName}: ${room.lastMessage.content}` : 'Initialization node active...'}
                  </p>
                </div>
                {unreadCount > 0 && !isSelected && (
                  <Badge variant="destructive" className="absolute right-2 top-2 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[8px] font-black">
                    {unreadCount}
                  </Badge>
                )}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Main Chat Pane */}
      <Card className={cn(
        "flex-1 border-none glass-card flex flex-col overflow-hidden relative transition-all",
        !activeRoomId ? "hidden lg:flex" : "flex"
      )}>
        {!activeRoomId ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40 p-8 text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
              <MessageSquare className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="text-xl font-black uppercase tracking-widest">Select Communication Node</p>
              <p className="text-sm font-medium">Synchronize with your identity mesh to begin.</p>
            </div>
          </div>
        ) : (
          <>
            <CardHeader className="p-4 md:p-6 border-b border-border/30 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2 md:gap-4">
                 <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10" onClick={() => setActiveRoomId(null)}>
                    <ChevronLeft className="w-6 h-6" />
                 </Button>
                 <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-xl md:rounded-2xl flex items-center justify-center shrink-0">
                    {activeRoom?.type === 'PROJECT' ? <Briefcase className="w-5 h-5 md:w-6 md:h-6 text-primary" /> : <Hash className="w-5 h-5 md:w-6 md:h-6 text-primary" />}
                 </div>
                 <div className="min-w-0">
                    <CardTitle className="text-lg md:text-xl font-black truncate">{activeRoom?.title || 'Active Channel'}</CardTitle>
                    <div className="flex items-center gap-2 mt-0.5 md:mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Live</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-1 md:gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("rounded-xl h-10 w-10", isSearchingMessages && "bg-primary/10 text-primary")}
                  onClick={() => setIsSearchingMessages(!isSearchingMessages)}
                >
                  <SearchCode className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 hidden xs:flex"><Settings2 className="w-5 h-5" /></Button>
              </div>
            </CardHeader>

            {isSearchingMessages && (
              <div className="px-4 md:px-6 py-3 border-b border-border/30 bg-secondary/5 animate-fade-in-up">
                 <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <Input 
                    placeholder="Search mission parameters..." 
                    className="pl-10 h-10 rounded-xl"
                    value={msgSearchQuery}
                    onChange={e => setMsgSearchQuery(e.target.value)}
                   />
                   {msgSearchQuery && (
                     <Button variant="ghost" size="icon" onClick={() => setMsgSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6">
                        <X className="w-3 h-3" />
                     </Button>
                   )}
                 </div>
              </div>
            )}

            <CardContent className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-6" ref={scrollRef}>
              {filteredMessages.map((msg) => {
                const isMe = msg.senderId === user?.uid;
                const parentMsg = msg.replyTo ? messages.find(m => m.id === msg.replyTo) : null;
                const isAllRead = activeRoom?.participants.every(p => msg.readBy?.includes(p));

                return (
                  <div key={msg.id} className={cn("flex flex-col group/msg", isMe ? "items-end" : "items-start")}>
                    <div className={cn(
                      "max-w-[85%] md:max-w-[70%] space-y-1.5 relative",
                      isMe ? "items-end" : "items-start"
                    )}>
                      {msg.isPinned && (
                        <div className="flex items-center gap-1 text-[8px] font-black uppercase text-primary mb-1 ml-1">
                          <Pin className="w-2.5 h-2.5 fill-primary" /> Pinned Node
                        </div>
                      )}

                      {!isMe && <p className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">{msg.senderName}</p>}
                      
                      {parentMsg && (
                        <div className="bg-secondary/10 border-l-4 border-primary p-2 mb-1 rounded-r-xl opacity-60 text-[10px] italic line-clamp-1 max-w-full">
                           <p className="font-black uppercase text-[8px]">{parentMsg.senderName}</p>
                           {parentMsg.content}
                        </div>
                      )}

                      <div className={cn(
                        "p-3 md:p-4 rounded-2xl md:rounded-3xl text-sm font-medium leading-relaxed shadow-xl group/bubble relative",
                        isMe 
                          ? "bg-primary text-primary-foreground rounded-tr-none" 
                          : "bg-secondary/10 text-foreground rounded-tl-none border border-border/50"
                      )}>
                        {msg.type === 'file' ? (
                          <div className="flex items-center gap-4 p-2 bg-black/5 rounded-2xl">
                             <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <FileIcon className="w-5 h-5" />
                             </div>
                             <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold truncate">{msg.fileName || 'Technical Artifact'}</p>
                             </div>
                             <Button variant="ghost" size="icon" onClick={() => window.open(msg.fileUrl)} className="text-white hover:bg-white/20 h-8 w-8">
                                <Download className="w-4 h-4" />
                             </Button>
                          </div>
                        ) : (
                          msg.content
                        )}

                        <div className={cn(
                          "absolute top-0 opacity-0 group-hover/bubble:opacity-100 transition-all flex gap-1 bg-card border border-border/50 rounded-full p-1 shadow-2xl z-10 hidden md:flex",
                          isMe ? "-left-20" : "-right-20"
                        )}>
                          <Button variant="ghost" size="icon" onClick={() => handleReaction(msg.id, '👍')} className="h-7 w-7 rounded-full text-xs">👍</Button>
                          <Button variant="ghost" size="icon" onClick={() => setReplyTo(msg)} className="h-7 w-7 rounded-full"><Reply className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handlePin(msg.id, msg.isPinned)} className="h-7 w-7 rounded-full"><Pin className={cn("w-3.5 h-3.5", msg.isPinned && "fill-primary text-primary")} /></Button>
                        </div>
                      </div>

                      {msg.reactions && Object.entries(msg.reactions).some(([_, uids]) => uids.length > 0) && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(msg.reactions).map(([emoji, uids]) => (
                            uids.length > 0 && (
                              <button
                                key={emoji}
                                onClick={() => handleReaction(msg.id, emoji)}
                                className={cn(
                                  "px-2 py-0.5 rounded-full border text-[10px] font-bold flex items-center gap-1 transition-all",
                                  uids.includes(user?.uid) ? "bg-primary/10 border-primary/30 text-primary" : "bg-secondary/10 border-border/50"
                                )}
                              >
                                <span>{emoji}</span>
                                <span>{uids.length}</span>
                              </button>
                            )
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2 px-1">
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-40">
                          {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm') : 'Syncing'}
                        </span>
                        {isMe && (
                          isAllRead ? (
                            <CheckCheck className="w-3 h-3 text-primary opacity-80" />
                          ) : (
                            <Check className="w-3 h-3 text-muted-foreground opacity-40" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {typingUsers.length > 0 && (
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse ml-1">
                   <div className="flex gap-1">
                      <div className="w-1 h-1 rounded-full bg-primary" />
                      <div className="w-1 h-1 rounded-full bg-primary" />
                      <div className="w-1 h-1 rounded-full bg-primary" />
                   </div>
                   {typingUsers.join(', ')} synchronizing...
                </div>
              )}
            </CardContent>

            <div className="p-4 md:p-6 border-t border-border/30 bg-secondary/5">
              {replyTo && (
                <div className="mb-4 p-3 md:p-4 bg-primary/5 border border-primary/20 rounded-xl md:rounded-2xl flex items-center justify-between animate-fade-in-up">
                   <div className="flex items-center gap-3">
                      <Reply className="w-4 h-4 text-primary" />
                      <div className="text-[10px]">
                         <p className="font-black uppercase tracking-widest opacity-60">Replying to {replyTo.senderName}</p>
                         <p className="font-medium line-clamp-1 truncate text-muted-foreground">{replyTo.content}</p>
                      </div>
                   </div>
                   <Button variant="ghost" size="icon" onClick={() => setReplyTo(null)} className="h-6 w-6"><X className="w-3 h-3" /></Button>
                </div>
              )}

              <form onSubmit={handleSend} className="flex gap-2 md:gap-4">
                <Button type="button" variant="ghost" size="icon" className="rounded-xl md:rounded-2xl border border-border/50 bg-background/50 h-12 w-12 md:h-14 md:w-14 shrink-0 shadow-2xl">
                  <Paperclip className="w-5 h-5 md:w-6 md:h-6 text-muted-foreground" />
                </Button>
                <div className="flex-1 relative">
                  <Input 
                    placeholder="Enter message..." 
                    className="h-12 md:h-14 rounded-xl md:rounded-2xl pl-4 md:pl-6 pr-12 md:pr-16 bg-background border-border/50 font-medium text-sm"
                    value={newMessage}
                    onChange={e => { setNewMessage(e.target.value); handleTyping(); }}
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center">
                     <Button 
                      type="submit" 
                      size="icon" 
                      disabled={isSending || !newMessage.trim()}
                      className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl shadow-2xl"
                    >
                      {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 md:w-5 md:h-5" />}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
