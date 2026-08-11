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
  Paperclip
} from 'lucide-react';
import { useDocMesh, useQueryMesh } from '@/hooks/use-db-client';
import { where } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { format } from 'date-fns';

export default function ClientProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  
  const { data: client, loading: clientLoading } = useDocMesh<any>('clients', id as string);
  
  // Real-time Mesh Queries
  const { data: projects } = useQueryMesh<any>('projects', [where('clientId', '==', id)]);
  const { data: invoices } = useQueryMesh<any>('invoices', [where('clientId', '==', id)]);
  const { data: activity } = useQueryMesh<any>('auditLogs', [where('resourceId', '==', id)]);
  const { data: reviews } = useQueryMesh<any>('reviews', [where('clientName', '==', client?.company)]);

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
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'agreements', label: 'Agreements', icon: ShieldCheck },
    { id: 'documents', label: 'Documents', icon: Paperclip },
    { id: 'emails', label: 'Emails', icon: Mail },
    { id: 'sms', label: 'SMS', icon: MessageSquare },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'notes', label: 'Notes', icon: StickyNote },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Profile Header Node */}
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
            <Button className="rounded-2xl gap-2 font-black uppercase text-[10px] tracking-widest h-12 shadow-2xl shadow-primary/20">
              <Plus className="w-4 h-4" /> New Operation
            </Button>
          </div>
        </div>
      </div>

      {/* Main Tab Mesh */}
      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-[2rem] border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap overflow-x-auto custom-scrollbar">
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none glass-card p-10 space-y-8">
              <div className="space-y-6">
                <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <User className="w-5 h-5" /> Mission Summary
                </h3>
                <p className="text-muted-foreground font-medium text-lg leading-relaxed">
                  {client.notes || "No strategic narrative established for this entity node."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-border/20">
                <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Contact Mesh</h4>
                  <div className="space-y-4">
                    {client.contacts?.length > 0 ? client.contacts.map((contact: any, i: number) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="font-bold text-xs">{contact.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-bold text-sm">{contact.name}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">{contact.role}</p>
                        </div>
                      </div>
                    )) : <p className="text-xs font-bold text-muted-foreground italic">No contacts registered.</p>}
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Registry Attributes</h4>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center gap-4 text-sm font-bold">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="opacity-80">{client.address || 'Address Restricted'}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm font-bold">
                      <CalendarDays className="w-4 h-4 text-accent" />
                      <span className="opacity-80">Stabilized {client.createdAt ? format(client.createdAt.toDate(), 'MMMM dd, yyyy') : 'N/A'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {client.tags?.map((tag: string) => (
                        <Badge key={tag} variant="outline" className="text-[8px]">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-8">
              <Card className="border-none glass-card bg-primary text-primary-foreground p-10 space-y-6 shadow-2xl shadow-primary/20">
                <h4 className="text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Node Health
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold opacity-60">Propagation Level</span>
                    <span className="text-2xl font-black">88%</span>
                  </div>
                  <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-[88%] rounded-full shadow-lg shadow-white/20" />
                  </div>
                </div>
                <div className="pt-6 border-t border-white/10 space-y-4">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span>Active Projects</span>
                    <span>{projects?.length || 0} Nodes</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span>Pending Capital</span>
                    <span>$12,400</span>
                  </div>
                </div>
              </Card>

              <Card className="border-none glass-card p-10 space-y-6">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Quick Handshake</h4>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start rounded-2xl gap-3 text-xs font-bold">
                    <Mail className="w-4 h-4 text-primary" /> Send Clinical Brief
                  </Button>
                  <Button variant="outline" className="w-full justify-start rounded-2xl gap-3 text-xs font-bold">
                    <CreditCard className="w-4 h-4 text-accent" /> Generate Invoice
                  </Button>
                  <Button variant="outline" className="w-full justify-start rounded-2xl gap-3 text-xs font-bold">
                    <ExternalLink className="w-4 h-4 text-orange-500" /> Client Portal View
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Other Tabs Placeholder Mesh */}
        {tabItems.slice(1).map(item => (
          <TabsContent key={item.id} value={item.id} className="animate-fade-in-up">
            <EmptyState 
              icon={item.icon}
              title={`${item.label} Mesh`}
              description={`The ${item.label.toLowerCase()} synchronization for this entity node is currently being stabilized.`}
              actionLabel={`Initialize ${item.label}`}
              onAction={() => {}}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
