
'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  ChevronLeft,
  Settings2,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { sendMessage, initializeChatRoom } from '@/app/actions/chat-ops';

export default function ChatHub() {
  const { user } = useUser();
  const { toast } = useToast();
  const { triggerSound } = useAudio();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Synchronize Room Mesh
  const { data: rooms, loading: roomsLoading } = useQueryMesh<any>('chatRooms');
  const { data: staff } = useQueryMesh<any>('staff_members');
  const { data: clients } = useQueryMesh<any>('clients');

  // Real-time Message Propagation
  useEffect(() => {
    if (!activeRoomId) return;

    const q = query(
      collection(db, 'chatRooms', activeRoomId, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Trigger sound for new incoming messages
      if (msgs.length > messages.length && msgs[msgs.length - 1].senderId !== user?.uid) {
        triggerSound('RECEIVED');
      }
      
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });

    return () => unsubscribe();
  }, [activeRoomId, user?.uid]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeRoomId || !newMessage.trim() || !user) return;

    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    try {
      await sendMessage(activeRoomId, {
        senderId: user.uid,
        senderName: user.displayName || 'System User',
        content
      });
      triggerSound('SENT');
    } catch (e) {
      toast({ variant: 'destructive', title: 'Propagation Failed' });
    } finally {
      setIsSending(false);
    }
  };

  const activeRoom = rooms.find(r => r.id === activeRoomId);

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-8 animate-fade-in-up">
      {/* Sidebar Navigation */}
      <Card className="w-80 border-none glass-card flex flex-col overflow-hidden shrink-0">
        <CardHeader className="p-6 border-b border-border/30">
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
        
        <CardContent className="flex-1 overflow-y-auto p-3 custom-scrollbar space-y-1">
          {roomsLoading ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : rooms.map((room) => {
            const isSelected = activeRoomId === room.id;
            const Icon = room.type === 'PROJECT' ? Briefcase : room.type === 'LEADERSHIP' ? Lock : room.type === 'DM' ? User : Hash;
            
            return (
              <button
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                className={cn(
                  "w-full text-left p-3 rounded-xl transition-all flex items-center gap-4 group",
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
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Primary Message Stream */}
      <Card className="flex-1 border-none glass-card flex flex-col overflow-hidden relative">
        {!activeRoomId ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 opacity-40">
            <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center">
              <MessageSquare className="w-12 h-12 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl font-black uppercase tracking-widest">Select Communication Node</p>
              <p className="text-sm font-medium">Synchronize with your identity mesh to begin.</p>
            </div>
          </div>
        ) : (
          <>
            <CardHeader className="p-6 border-b border-border/30 flex flex-row items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                    {activeRoom?.type === 'PROJECT' ? <Briefcase className="w-6 h-6 text-primary" /> : <Hash className="w-6 h-6 text-primary" />}
                 </div>
                 <div>
                    <CardTitle className="text-xl font-black">{activeRoom?.title || 'Active Channel'}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Registry Live</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="rounded-xl"><Settings2 className="w-5 h-5" /></Button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6" ref={scrollRef}>
              {messages.map((msg, i) => {
                const isMe = msg.senderId === user?.uid;
                return (
                  <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                    <div className={cn(
                      "max-w-[70%] space-y-1.5",
                      isMe ? "items-end" : "items-start"
                    )}>
                      {!isMe && <p className="text-[9px] font-black uppercase tracking-widest text-primary ml-1">{msg.senderName}</p>}
                      <div className={cn(
                        "p-4 rounded-3xl text-sm font-medium leading-relaxed shadow-xl",
                        isMe 
                          ? "bg-primary text-primary-foreground rounded-tr-none" 
                          : "bg-secondary/10 text-foreground rounded-tl-none border border-border/50"
                      )}>
                        {msg.content}
                      </div>
                      <div className="flex items-center gap-2 px-1">
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-40">
                          {msg.timestamp ? format(msg.timestamp.toDate(), 'HH:mm:ss') : 'Propagating...'}
                        </span>
                        {isMe && <CheckCheck className="w-3 h-3 text-primary opacity-40" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>

            <div className="p-6 border-t border-border/30 bg-secondary/5">
              <form onSubmit={handleSend} className="flex gap-4">
                <Button type="button" variant="ghost" size="icon" className="rounded-2xl border border-border/50 bg-background/50 h-14 w-14">
                  <Paperclip className="w-6 h-6 text-muted-foreground" />
                </Button>
                <div className="flex-1 relative">
                  <Input 
                    placeholder="Enter technical brief..." 
                    className="h-14 rounded-2xl pl-6 pr-16 bg-background border-border/50 font-medium"
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    disabled={isSending || !newMessage.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-xl shadow-2xl"
                  >
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-5 h-5" />}
                  </Button>
                </div>
              </form>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
