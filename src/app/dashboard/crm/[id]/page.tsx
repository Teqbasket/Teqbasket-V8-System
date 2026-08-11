
'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  CreditCard, 
  DollarSign, 
  FileText, 
  Mail, 
  MessageSquare, 
  Star, 
  Activity, 
  StickyNote, 
  Settings, 
  ExternalLink,
  MapPin,
  Phone,
  Globe,
  Loader2,
  CalendarDays,
  ShieldCheck,
  User,
  Plus,
  Paperclip,
  Clock,
  Inbox
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { EmailMessage } from '@/types/domain';

export default function ClientProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', id as string);
  
  // Real-time Mesh Queries
  const { data: projects } = useQueryMesh<any>('projects', [where('clientId', '==', id)]);
  const { data: emails, loading: loadingEmails } = useQueryMesh<EmailMessage>('emails', [where('clientId', '==', id)]);
  const { data: activity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);

  if (clientLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Synchronizing Identity Node...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <EmptyState 
        icon={User}
        title="Identity Node Not Found"
        description="The requested client registry entry does not exist or has been clinically purged."
        actionLabel="Return to CRM Mesh"
        onAction={() => router.push('/dashboard/crm')}
      />
    );
  }

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'agreements', label: 'Agreements', icon: ShieldCheck },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col gap-8">
        <button 
          onClick={() => router.back()}
          className="w-fit flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Registry
        </button>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="flex items-center gap-8">
            <Avatar className="h-24 w-24 border-4 border-background shadow-2xl rounded-[2rem]">
              <AvatarFallback className="text-3xl font-black bg-primary/10 text-primary">
                {client.company?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
                  {client.company}
                </h1>
                <StatusIndicator 
                  status={client.status === 'ACTIVE' ? 'success' : client.status === 'PLANNED' ? 'pending' : 'warning'} 
                  label={client.status} 
                />
              </div>
              <div className="flex flex-wrap items-center gap-6 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/80">
                <span className="flex items-center gap-2 font-mono text-primary/70">{client.displayId}</span>
                <span className="flex items-center gap-2"><Globe className="w-3.5 h-3.5" /> {client.name}</span>
                <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {client.email}</span>
                <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {client.phone}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button variant="outline" className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12">
              <Settings className="w-4 h-4" /> Identity Ops
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto">
          {tabItems.map(item => (
            <TabsTrigger 
              key={item.id} 
              value={item.id} 
              className="px-6 py-3 rounded-[1.5rem] data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-xl font-bold transition-all gap-2"
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="animate-fade-in-up space-y-8">
          <Card className="border-none glass-card p-10 space-y-8">
            <div className="space-y-6">
              <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                <User className="w-5 h-5" /> Mission Summary
              </h3>
              <p className="text-muted-foreground font-medium text-lg leading-relaxed">
                {client.notes || "No strategic narrative established for this entity node."}
              </p>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="emails" className="animate-fade-in-up">
           {loadingEmails ? (
             <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
           ) : emails.length === 0 ? (
             <EmptyState icon={Inbox} title="No Communication Node" description="No email correspondence has been clinically linked to this identity." />
           ) : (
             <div className="space-y-4">
               {emails.map((msg) => (
                 <Card key={msg.id} className="border-none glass-card p-6 group hover:bg-primary/5 transition-all">
                   <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", msg.folder === 'INBOX' ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary")}>
                            {msg.folder === 'INBOX' ? <Inbox className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                         </div>
                         <div>
                            <p className="font-bold text-sm">{msg.subject}</p>
                            <p className="text-[10px] font-black uppercase text-muted-foreground">{msg.folder} • {format(msg.timestamp?.toDate() || new Date(), 'MMM dd, yyyy HH:mm')}</p>
                         </div>
                      </div>
                      <Badge variant="outline" className="text-[8px]">{msg.displayId}</Badge>
                   </div>
                   <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed ml-14">
                      {msg.body}
                   </p>
                 </Card>
               ))}
             </div>
           )}
        </TabsContent>

        {/* Other Tabs Fallback */}
        {['projects', 'invoices', 'agreements', 'activity'].map(tid => (
          <TabsContent key={tid} value={tid} className="animate-fade-in-up">
             <div className="p-12 text-center opacity-40"><Loader2 className="animate-spin mx-auto" /></div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
