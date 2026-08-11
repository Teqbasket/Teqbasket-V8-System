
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
  User,
  Mail,
  Inbox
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
import { db } from '@/core/firebase/client';
import type { TaskStatus, EmailMessage } from '@/types/domain';
import Link from 'next/link';

export default function ProjectDetailNode() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { profile } = usePermissions();
  
  const isClient = profile?.roles?.includes('CLIENT');

  const { data: project, loading: projectLoading } = useDocMesh<any>('projects', id as string);
  const { data: client } = useDocMesh<any>('clients', project?.clientId || '');
  const { data: emails, loading: emailsLoading } = useQueryMesh<EmailMessage>('emails', [where('projectId', '==', id)]);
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
    
    const qPublic = query(collection(db, 'chatRooms'), where('projectId', '==', id), where('type', '==', 'PROJECT'), limit(1));
    const unsubPublic = onSnapshot(qPublic, (snap) => {
      if (!snap.empty) setProjectRoomId(snap.docs[0].id);
    });

    if (!isClient) {
      const qInternal = query(collection(db, 'chatRooms'), where('projectId', '==', id), where('type', '==', 'INTERNAL'), limit(1));
      const unsubInternal = onSnapshot(qInternal, (snap) => {
        if (!snap.empty) setInternalRoomId(snap.docs[0].id);
      });
      return () => { unsubPublic(); unsubInternal(); };
    }
    return () => unsubPublic();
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

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: Briefcase },
    { id: 'communication', label: 'Chat Hub', icon: MessageSquare },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'tasks', label: 'Tasks', icon: ClipboardCheck },
    { id: 'activity', label: 'Activity', icon: History },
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

        <TabsContent value="overview" className="animate-fade-in-up">
           <Card className="border-none glass-card p-10">
              <div className="space-y-6">
                <h3 className="text-2xl font-black tracking-tight">Mission Narrative</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{project.description}</p>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="emails" className="animate-fade-in-up">
           {emailsLoading ? (
             <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
           ) : emails.length === 0 ? (
             <EmptyState icon={Mail} title="No Linked Dispatches" description="No corporate email nodes have been clinically anchored to this mission." />
           ) : (
             <div className="space-y-4">
                {emails.map(msg => (
                  <Card key={msg.id} className="border-none glass-card p-6 group hover:bg-primary/5 transition-all">
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center gap-4">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                             {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                          </div>
                          <div>
                             <p className="font-bold text-sm">{msg.subject}</p>
                             <p className="text-[10px] font-black uppercase text-muted-foreground">{msg.folder} • {format(msg.timestamp?.toDate() || new Date(), 'MMM dd, HH:mm')}</p>
                          </div>
                       </div>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed ml-14">{msg.body}</p>
                  </Card>
                ))}
             </div>
           )}
        </TabsContent>

        {/* Other Tabs Placeholder */}
        {['communication', 'tasks', 'activity'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
             <div className="p-24 text-center opacity-40"><Loader2 className="animate-spin mx-auto" /></div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
