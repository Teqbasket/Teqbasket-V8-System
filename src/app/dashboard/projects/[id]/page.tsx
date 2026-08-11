
'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Layers, 
  Plus, 
  Search, 
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Users,
  ArrowRight,
  Loader2,
  DollarSign,
  FileText,
  Zap,
  ShieldCheck,
  Monitor,
  Smartphone,
  Code,
  Activity,
  MessageSquare,
  ClipboardCheck,
  CreditCard,
  Paperclip,
  GitBranch,
  Settings,
  MoreVertical,
  ChevronRight,
  ExternalLink,
  History,
  FileSignature,
  UserPlus,
  X,
  Target,
  Timer,
  TriangleAlert,
  ThumbsUp,
  RotateCcw,
  Play,
  Pause,
  StopCircle,
  TrendingUp,
  TrendingDown,
  PieChart,
  ArrowUpRight,
  CheckCircle,
  Flag,
  Send,
  Lock,
  User
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy, query, collection, onSnapshot, limit } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { format, differenceInHours, differenceInMinutes, isBefore } from 'date-fns';
import { ProjectHealthIndicator } from '@/components/shared/project-health-indicator';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { createTaskNode, updateTaskStatus, reviewTask } from '@/app/actions/task-management';
import { toggleTimer } from '@/app/actions/time-tracking';
import { createAgreementNode } from '@/app/actions/agreement-management';
import { completeProjectNode } from '@/app/actions/project-management';
import { sendMessage, initializeChatRoom } from '@/app/actions/chat-ops';
import { db } from '@/core/firebase/client';
import type { TaskStatus } from '@/types/domain';
import Link from 'next/link';

const STATUS_MESH: TaskStatus[] = ['TODO', 'READY', 'IN_PROGRESS', 'BLOCKED', 'SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'DONE'];

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { hasPermission, profile } = usePermissions();
  const [currentTime, setCurrentTime] = useState(new Date());

  const isClient = profile?.roles?.includes('CLIENT');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: staff } = useQueryMesh<any>('staff_members');
  const { data: tasks, loading: tasksLoading } = useQueryMesh<any>('tasks', [where('projectId', '==', id)]);
  const { data: timelineEvents } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);

  // Chat Mesh State
  const [projectRoomId, setProjectRoomId] = useState<string | null>(null);
  const [internalRoomId, setInternalRoomId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [internalMessages, setInternalMessages] = useState<any[]>([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [newInternalMessage, setNewInternalMessage] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const internalScrollRef = useRef<HTMLDivElement>(null);

  // Initialize Chats
  useEffect(() => {
    if (!id || projectLoading || !project) return;
    
    const setupRooms = async () => {
      // 1. Client Hub (Public Project Chat)
      const qPublic = query(collection(db, 'chatRooms'), where('projectId', '==', id), where('type', '==', 'PROJECT'), limit(1));
      onSnapshot(qPublic, (snap) => {
        if (!snap.empty) setProjectRoomId(snap.docs[0].id);
        else initializeChatRoom({ type: 'PROJECT', participants: [...(project.team || []), project.clientId], title: `Mission Hub: ${project.title}`, projectId: id as string });
      });

      // 2. Internal Hub (Team Only)
      if (!isClient) {
        const qInternal = query(collection(db, 'chatRooms'), where('projectId', '==', id), where('type', '==', 'INTERNAL'), limit(1));
        onSnapshot(qInternal, (snap) => {
          if (!snap.empty) setInternalRoomId(snap.docs[0].id);
          else initializeChatRoom({ type: 'INTERNAL', participants: [...(project.team || [])], title: `Team Sync: ${project.title}`, projectId: id as string, isInternalOnly: true });
        });
      }
    };
    setupRooms();
  }, [id, projectLoading, project, isClient]);

  // Real-time Messages
  useEffect(() => {
    if (!projectRoomId) return;
    const unsubscribe = onSnapshot(query(collection(db, 'chatRooms', projectRoomId, 'messages'), orderBy('timestamp', 'asc'), limit(50)), (snap) => {
      setChatMessages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setTimeout(() => chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });
    return () => unsubscribe();
  }, [projectRoomId]);

  useEffect(() => {
    if (!internalRoomId) return;
    const unsubscribe = onSnapshot(query(collection(db, 'chatRooms', internalRoomId, 'messages'), orderBy('timestamp', 'asc'), limit(50)), (snap) => {
      setInternalMessages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setTimeout(() => internalScrollRef.current?.scrollTo({ top: internalScrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });
    return () => unsubscribe();
  }, [internalRoomId]);

  const handleSendChat = async (e: React.FormEvent, room: string, msg: string, setter: any) => {
    e.preventDefault();
    if (!room || !msg.trim() || !user) return;
    setter('');
    await sendMessage(room, { senderId: user.uid, senderName: user.displayName || 'Agent', content: msg.trim() });
  };

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'activity', label: 'Activity', icon: History },
    { id: 'completion', label: 'Completion', icon: CheckCircle2 },
  ];

  if (projectLoading) return <div className="flex items-center justify-center p-24"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"><ArrowLeft className="w-4 h-4" /> Back</button>
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-none">{project?.title}</h1>
          <p className="text-muted-foreground text-lg font-medium">{client?.company}</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
          {tabItems.map(item => (
            <TabsTrigger key={item.id} value={item.id} className="px-5 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary font-bold gap-2">
              <item.icon className="w-4 h-4" /> {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="communication" className="animate-fade-in-up space-y-8">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[600px]">
              {/* Public/Client Hub */}
              <Card className="border-none glass-card flex flex-col overflow-hidden">
                <CardHeader className="p-6 border-b border-border/30 bg-secondary/5 flex flex-row items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                         <MessageSquare className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg font-black tracking-tight">Client Hub</CardTitle>
                   </div>
                   <Badge variant="outline" className="text-[8px] uppercase">Registry Live</Badge>
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar" ref={chatScrollRef}>
                   {chatMessages.map(msg => (
                     <div key={msg.id} className={cn("flex flex-col", msg.senderId === user?.uid ? "items-end" : "items-start")}>
                        <div className={cn("max-w-[85%] p-3 rounded-2xl text-xs font-medium", msg.senderId === user?.uid ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-secondary/10 border border-border/50 rounded-tl-none")}>
                           <p className="text-[8px] font-black uppercase opacity-50 mb-1">{msg.senderName}</p>
                           {msg.content}
                        </div>
                     </div>
                   ))}
                </CardContent>
                <div className="p-4 border-t border-border/30">
                   <form onSubmit={e => handleSendChat(e, projectRoomId!, newChatMessage, setNewChatMessage)} className="flex gap-3">
                      <Input placeholder="Propagate to client..." className="rounded-xl h-11 bg-background" value={newChatMessage} onChange={e => setNewChatMessage(e.target.value)} />
                      <Button type="submit" size="icon" className="h-11 w-11 rounded-xl"><Send className="w-4 h-4" /></Button>
                   </form>
                </div>
              </Card>

              {/* Team Only / Internal Hub */}
              {!isClient ? (
                <Card className="border-none glass-card border-primary/20 flex flex-col overflow-hidden bg-primary/[0.02]">
                  <CardHeader className="p-6 border-b border-primary/10 bg-primary/5 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                           <Lock className="w-5 h-5 text-primary" />
                        </div>
                        <CardTitle className="text-lg font-black tracking-tight">Internal Mission Sync</CardTitle>
                     </div>
                     <Badge variant="outline" className="text-[8px] uppercase border-primary/30 text-primary">Team Only</Badge>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar" ref={internalScrollRef}>
                     {internalMessages.map(msg => (
                       <div key={msg.id} className={cn("flex flex-col", msg.senderId === user?.uid ? "items-end" : "items-start")}>
                          <div className={cn("max-w-[85%] p-3 rounded-2xl text-xs font-medium", msg.senderId === user?.uid ? "bg-primary/20 text-foreground rounded-tr-none border border-primary/20" : "bg-background border border-border/50 rounded-tl-none")}>
                             <p className="text-[8px] font-black uppercase opacity-50 mb-1">{msg.senderName}</p>
                             {msg.content}
                          </div>
                       </div>
                     ))}
                  </CardContent>
                  <div className="p-4 border-t border-primary/10">
                     <form onSubmit={e => handleSendChat(e, internalRoomId!, newInternalMessage, setNewInternalMessage)} className="flex gap-3">
                        <Input placeholder="Internal team brief..." className="rounded-xl h-11 bg-background border-primary/10" value={newInternalMessage} onChange={e => setNewInternalMessage(e.target.value)} />
                        <Button type="submit" size="icon" className="h-11 w-11 rounded-xl bg-primary shadow-xl shadow-primary/20"><Send className="w-4 h-4" /></Button>
                     </form>
                  </div>
                </Card>
              ) : (
                <Card className="border-none glass-card p-12 flex flex-col items-center justify-center text-center space-y-4">
                   <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center">
                      <ShieldCheck className="w-8 h-8 text-muted-foreground" />
                   </div>
                   <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Internal telemetry restricted</p>
                </Card>
              )}
           </div>
        </TabsContent>

        <TabsContent value="activity" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <div className="space-y-8">
                 <h3 className="text-2xl font-black tracking-tight flex items-center gap-3"><History className="w-6 h-6 text-primary" /> Forensic Mission Timeline</h3>
                 <div className="space-y-8 relative">
                    <div className="absolute left-6 top-2 bottom-0 w-[2px] bg-border/50" />
                    {timelineEvents.map((log: any, i: number) => (
                      <div key={i} className="flex gap-8 relative z-10 group">
                         <div className="w-12 h-12 rounded-xl bg-background border-2 border-primary flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                            {log.action.includes('CHAT') ? <MessageSquare className="w-5 h-5 text-primary" /> : <Activity className="w-5 h-5 text-primary" />}
                         </div>
                         <div className="flex-1 pb-8 border-b border-border/30">
                            <div className="flex justify-between items-start mb-2">
                               <p className="text-xs font-black uppercase tracking-widest text-primary">{log.action.replace(/_/g, ' ')}</p>
                               <span className="text-[10px] font-bold text-muted-foreground">{log.createdAt ? format(log.createdAt.toDate(), 'MMM dd, HH:mm') : 'Recently'}</span>
                            </div>
                            <p className="text-sm font-medium text-muted-foreground">{log.actorEmail} initialized a technical handshake node.</p>
                            {log.metadata?.roomId && (
                               <Link href="/dashboard/chat" className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-primary mt-3 hover:underline">
                                  Access Room Mesh <ChevronRight className="w-3 h-3" />
                               </Link>
                            )}
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </Card>
        </TabsContent>

        {/* Fallback tabs */}
        {['overview', 'tasks', 'completion'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
             <div className="flex items-center justify-center p-32"><Loader2 className="animate-spin" /></div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
