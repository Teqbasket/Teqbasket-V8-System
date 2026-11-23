'use client';

import React, { useState, useMemo } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Clock, 
  User, 
  Users, 
  ChevronRight, 
  ShieldCheck, 
  Loader2,
  CheckCircle2,
  XCircle,
  History,
  Info,
  Calendar,
  Zap,
  RotateCcw,
  Mail,
  UserCheck,
  Building2,
  Monitor,
  BarChart3,
  TrendingUp,
  Target,
  RefreshCcw,
  Lock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryMesh } from '@/hooks/use-db-client';
import { format, differenceInSeconds, startOfDay, isWithinInterval, endOfDay, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { EmptyState } from '@/components/shared/empty-state';
import { usePermissions } from '@/hooks/use-permissions';
import { where, orderBy } from 'firebase/firestore';
import ChatHubMesh from '@/components/chat/chat-hub-mesh';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { normalizeStorageUrl } from '@/lib/media-utils';

/**
 * APN Mission Control Dashboard - STABILIZED v5.1
 * 
 * Resolved 'TabsContent must be used within Tabs' error by unifying the context mesh.
 * Features: Live queues, operational analytics, and forensic presence monitoring.
 */
export default function AdminChatDashboard() {
  const [activeTab, setActiveTab] = useState('waiting');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [period, setPeriod] = useState<'today' | '7d' | '30d'>('today');
  
  const { profile, isLoaded: permissionsLoaded } = usePermissions();

  const isStaff = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  // Synchronize with the VISITOR registry
  const { data: allRooms, loading } = useQueryMesh<any>(
    'chatRooms',
    [where('type', '==', 'VISITOR'), where('isDeleted', '==', false), orderBy('updatedAt', 'desc')],
    100,
    permissionsLoaded && isStaff
  );

  const { data: staff } = useQueryMesh<any>('staff_members', [where('isDeleted', '==', false)], 100);

  // --- ANALYTICS SYNTHESIS ---
  const intelligence = useMemo(() => {
    const now = new Date();
    const interval = {
      today: { start: startOfDay(now), end: endOfDay(now) },
      '7d': { start: startOfDay(subDays(now, 7)), end: endOfDay(now) },
      '30d': { start: startOfDay(subDays(now, 30)), end: endOfDay(now) }
    }[period];

    const periodRooms = allRooms.filter(r => {
      const created = r.createdAt?.toDate?.() || null;
      return created && isWithinInterval(created, interval);
    });

    const handoffs = periodRooms.filter(r => r.metadata?.handoffStatus !== 'PENDING');
    const followUps = periodRooms.filter(r => r.metadata?.handoffStatus === 'PENDING' && differenceInSeconds(now, r.metadata?.requestedAt?.toDate?.() || now) > 120);
    
    // Calculate Mean Response Time
    const acceptedRooms = periodRooms.filter(r => r.metadata?.acceptedAt);
    const totalResponseSeconds = acceptedRooms.reduce((acc, r) => {
      const requested = r.metadata.requestedAt.toDate();
      const accepted = r.metadata.acceptedAt.toDate();
      return acc + differenceInSeconds(accepted, requested);
    }, 0);
    
    const mrt = acceptedRooms.length > 0 ? Math.round(totalResponseSeconds / acceptedRooms.length) : 0;

    return {
      handoffs: handoffs.length,
      followUps: followUps.length,
      meanResponseTime: mrt,
      meshHealth: 'Optimal'
    };
  }, [allRooms, period]);

  const queues = useMemo(() => {
    const now = new Date();
    const sorted = [...allRooms].filter(r => 
      !searchQuery || r.title?.toLowerCase().includes(searchQuery.toLowerCase()) || r.metadata?.visitorEmail?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return {
      waiting: sorted.filter(r => r.metadata?.handoffStatus === 'PENDING'),
      active: sorted.filter(r => r.metadata?.handoffStatus === 'ACCEPTED'),
      followUp: sorted.filter(r => {
        if (r.metadata?.handoffStatus === 'ACCEPTED' || r.metadata?.handoffStatus === 'CLOSED') return false;
        const requested = r.metadata?.requestedAt?.toDate();
        return requested && differenceInSeconds(now, requested) > 120;
      }),
      closed: sorted.filter(r => r.metadata?.handoffStatus === 'CLOSED')
    };
  }, [allRooms, searchQuery]);

  if (!isStaff && permissionsLoaded) {
    return <EmptyState icon={Lock} title="Access Denied" description="Only authorized personnel can resolve the discovery mesh." />;
  }

  const RoomList = ({ list }: { list: any[] }) => (
    <div className="space-y-3">
      {list.length === 0 ? (
        <div className="py-20 text-center opacity-40">
           <p className="text-xs font-black uppercase tracking-widest">Registry Quiescent</p>
        </div>
      ) : (
        list.map(room => {
          const owner = staff.find(s => s.uid === room.metadata?.responderId);
          const viewers = room.metadata?.viewingUids || [];
          const requested = room.metadata?.requestedAt?.toDate();
          const waitTime = requested ? differenceInSeconds(new Date(), requested) : 0;
          
          return (
            <div 
              key={room.id}
              onClick={() => setSelectedRoomId(room.id)}
              className={cn(
                "p-5 rounded-[2rem] border-2 transition-all duration-300 cursor-pointer group flex items-center justify-between gap-6",
                selectedRoomId === room.id ? "bg-primary/5 border-primary shadow-xl" : "bg-secondary/5 border-transparent hover:border-primary/20"
              )}
            >
              <div className="flex items-center gap-5 min-w-0">
                 <div className={cn(
                   "w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110",
                   selectedRoomId === room.id ? "bg-primary text-white border-primary" : "bg-background border-border/50 text-muted-foreground"
                 )}>
                    <User className="w-6 h-6" />
                 </div>
                 <div className="min-w-0">
                    <p className="font-black text-sm uppercase truncate">{room.title}</p>
                    <p className="text-[10px] font-medium text-muted-foreground truncate">{room.metadata?.visitorEmail || 'Discovery Node'}</p>
                 </div>
              </div>

              <div className="flex items-center gap-8 shrink-0">
                 {activeTab === 'waiting' && (
                   <div className="text-center w-20">
                      <p className="text-[8px] font-black uppercase text-muted-foreground mb-1">Wait Time</p>
                      <p className={cn("text-xs font-black", waitTime > 90 ? "text-destructive" : "text-primary")}>{waitTime}s</p>
                   </div>
                 )}
                 
                 <div className="text-center w-24">
                    <p className="text-[8px] font-black uppercase text-muted-foreground mb-1">Owner</p>
                    <p className="text-[10px] font-bold truncate max-w-[100px]">{owner?.name || 'Unassigned'}</p>
                 </div>

                 <div className="flex -space-x-3">
                    {viewers.slice(0, 3).map((uid: string) => {
                       const v = staff.find(s => s.uid === uid);
                       return (
                         <Avatar key={uid} className="h-7 w-7 border-2 border-background shadow-lg">
                            <AvatarFallback className="text-[7px] font-black bg-primary/10 text-primary">{v?.name?.charAt(0)}</AvatarFallback>
                         </Avatar>
                       );
                    })}
                    {viewers.length > 3 && <div className="h-7 w-7 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-[7px] font-black">+{viewers.length - 3}</div>}
                 </div>
                 
                 <ChevronRight className="w-5 h-5 text-muted-foreground/30 group-hover:text-primary transition-all" />
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* 1. Global Intelligence Ribbon */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-secondary/10 p-2 rounded-[2rem] border border-border/50">
         <div className="flex items-center gap-6 px-6">
            <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.4)]" />
               <p className="text-[10px] font-black uppercase tracking-widest text-primary">Intelligence Mesh Online</p>
            </div>
            <div className="h-4 w-px bg-border/40" />
            <div className="flex gap-4">
               <button onClick={() => setPeriod('today')} className={cn("text-[9px] font-black uppercase tracking-widest transition-all", period === 'today' ? "text-primary" : "text-muted-foreground opacity-40 hover:opacity-100")}>Today</button>
               <button onClick={() => setPeriod('7d')} className={cn("text-[9px] font-black uppercase tracking-widest transition-all", period === '7d' ? "text-primary" : "text-muted-foreground opacity-40 hover:opacity-100")}>7 Days</button>
               <button onClick={() => setPeriod('30d')} className={cn("text-[9px] font-black uppercase tracking-widest transition-all", period === '30d' ? "text-primary" : "text-muted-foreground opacity-40 hover:opacity-100")}>30 Days</button>
            </div>
         </div>

         <div className="flex flex-wrap items-center gap-10 px-6 py-2">
            <div className="flex flex-col items-center">
               <p className="text-[8px] font-black uppercase text-muted-foreground opacity-60">Wait (MRT)</p>
               <p className="text-sm font-black text-primary">{intelligence.meanResponseTime}s</p>
            </div>
            <div className="flex flex-col items-center">
               <p className="text-[8px] font-black uppercase text-muted-foreground opacity-60">Handoffs</p>
               <p className="text-sm font-black text-foreground">{intelligence.handoffs}</p>
            </div>
            <div className="flex flex-col items-center">
               <p className="text-[8px] font-black uppercase text-muted-foreground opacity-60">Follow-ups</p>
               <p className="text-sm font-black text-accent">{intelligence.followUps}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => window.location.reload()} className="h-9 w-9 rounded-xl"><RefreshCcw className="w-4 h-4" /></Button>
         </div>
      </div>

      {/* 2. Main Mission Hub */}
      <div className="h-[calc(100vh-16rem)] md:h-[calc(100vh-18rem)] flex gap-4 md:gap-8">
        
        {/* Queues Sidebar - Unified Tabs Context */}
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className={cn(
            "w-full lg:w-[480px] flex flex-col shrink-0 overflow-hidden",
            selectedRoomId ? "hidden xl:flex" : "flex"
          )}
        >
          <Card className="flex-1 border-none glass-card flex flex-col overflow-hidden">
            <CardHeader className="p-8 border-b border-border/30 bg-secondary/5 space-y-6">
              <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black tracking-tight uppercase leading-none">Mission Control</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Discovery Queues</p>
                  </div>
              </div>
              
              <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-40" />
                  <Input 
                    placeholder="Query missions..." 
                    className="pl-12 h-12 rounded-2xl bg-background shadow-inner"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
              </div>

              <TabsList className="w-full bg-background/50 p-1 rounded-[1.5rem] border border-border/50">
                <TabsTrigger value="waiting" className="flex-1 rounded-xl text-[9px] font-black uppercase tracking-widest relative">
                    Waiting
                    {queues.waiting.length > 0 && <span className="absolute -top-1 -right-1 h-3 w-3 bg-destructive rounded-full animate-pulse" />}
                </TabsTrigger>
                <TabsTrigger value="active" className="flex-1 rounded-xl text-[9px] font-black uppercase tracking-widest">Active</TabsTrigger>
                <TabsTrigger value="followup" className="flex-1 rounded-xl text-[9px] font-black uppercase tracking-widest">Follow-up</TabsTrigger>
                <TabsTrigger value="closed" className="flex-1 rounded-xl text-[9px] font-black uppercase tracking-widest">Closed</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <TabsContent value="waiting" className="mt-0"><RoomList list={queues.waiting} /></TabsContent>
              <TabsContent value="active" className="mt-0"><RoomList list={queues.active} /></TabsContent>
              <TabsContent value="followup" className="mt-0"><RoomList list={queues.followUp} /></TabsContent>
              <TabsContent value="closed" className="mt-0"><RoomList list={queues.closed} /></TabsContent>
            </CardContent>
          </Card>
        </Tabs>

        {/* Detail Viewer */}
        <div className={cn(
          "flex-1 flex flex-col gap-8 min-w-0 transition-all",
          !selectedRoomId ? "hidden xl:flex" : "flex"
        )}>
          {selectedRoomId ? (
            <ChatHubMesh initialRoomId={selectedRoomId} />
          ) : (
            <Card className="flex-1 border-none glass-card flex flex-col items-center justify-center space-y-8 p-12 text-center">
                <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center border-4 border-dashed border-primary/20">
                  <Monitor className="w-10 h-10 text-primary opacity-20" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black uppercase tracking-tighter text-muted-foreground/30">Registry Monitoring</h3>
                  <p className="text-sm font-medium text-muted-foreground/60 max-w-xs mx-auto">Select a mission node from the queue to initialize the technical discovery mesh.</p>
                </div>
            </Card>
          )}
        </div>
      </div>

      <div className="pt-12 text-center opacity-30 select-none">
         <ShieldCheck className="w-5 h-5 text-primary mx-auto mb-3" />
         <p className="text-[9px] font-black uppercase tracking-[0.6em]">APN-MISSION-CONTROL • OPERATIONAL TELEMETRY SECURE</p>
      </div>
    </div>
  );
}
