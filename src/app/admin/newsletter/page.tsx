'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Send, 
  Users, 
  Megaphone, 
  Mail, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  Search,
  Filter,
  BarChart3,
  Zap
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

export default function NewsletterDashboard() {
  const db = useFirestore();
  const { user } = useUser();
  
  const campaignsQuery = useMemoFirebase(() => (db && user) ? query(collection(db, 'newsletters'), orderBy('createdAt', 'desc')) : null, [db, user]);
  const subscribersQuery = useMemoFirebase(() => (db && user) ? query(collection(db, 'subscribers'), orderBy('joinedAt', 'desc')) : null, [db, user]);

  const { data: campaigns, isLoading: loadingCampaigns } = useCollection(campaignsQuery);
  const { data: subscribers } = useCollection(subscribersQuery);
  
  const [isCampaignOpen, setIsCampaignOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    content: '',
    status: 'Draft'
  });

  const filteredSubscribers = subscribers?.filter(s => 
    s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.name?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    const data = { 
      ...formData, 
      updatedAt: serverTimestamp() 
    };

    if (editingCampaign) {
      const docRef = doc(db, 'newsletters', editingCampaign.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Campaign Updated", description: "V8 Propagation node synchronized." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setSubmitting(false);
          setIsCampaignOpen(false);
          setEditingCampaign(null);
        });
    } else {
      const colRef = collection(db, 'newsletters');
      addDoc(colRef, { ...data, createdAt: serverTimestamp(), sentCount: 0 })
        .then(() => toast({ title: "Campaign Initialized", description: "Ready for mesh propagation." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: colRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setSubmitting(false);
          setIsCampaignOpen(false);
          setFormData({ title: '', subject: '', content: '', status: 'Draft' });
        });
    }
  };

  const handleSendCampaign = (campaign: any) => {
    if (!db || campaign.status === 'Sent') return;

    setSubmitting(true);
    const subscriberCount = subscribers?.length || 0;
    const updateData = {
      status: 'Sent',
      sentAt: serverTimestamp(),
      sentCount: subscriberCount,
      updatedAt: serverTimestamp()
    };
    
    const docRef = doc(db, 'newsletters', campaign.id);
    updateDoc(docRef, updateData)
      .then(() => toast({ title: "Propagation Complete", description: `Successfully broadcasted to ${subscriberCount} nodes.` }))
      .catch((e) => toast({ title: "Propagation Failed", variant: "destructive" }))
      .finally(() => setSubmitting(false));
  };

  const handleDeleteCampaign = (id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'newsletters', id))
      .then(() => toast({ title: "Campaign Terminated", variant: "destructive" }))
      .catch(() => toast({ title: "Termination Failed", variant: "destructive" }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Newsletter Mesh</h1>
          <p className="text-muted-foreground text-sm">Manage technical bulletins and planetary subscriber nodes.</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={isCampaignOpen} onOpenChange={(open) => {
            setIsCampaignOpen(open);
            if (!open) setEditingCampaign(null);
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 h-12 bg-primary font-bold">
                <Plus className="w-5 h-5" /> Initialize Campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10">
              <DialogHeader>
                <DialogTitle>{editingCampaign ? 'Modify Propagation Node' : 'Initialize New Campaign'}</DialogTitle>
                <DialogDescription>Draft your technical update for global mesh delivery.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCampaignSubmit} className="space-y-5 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Internal Title</Label>
                  <Input 
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})} 
                    required 
                    placeholder="e.g. Q3 Infrastructure Update"
                    className="bg-secondary/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Subject Line</Label>
                  <Input 
                    value={formData.subject} 
                    onChange={(e) => setFormData({...formData, subject: e.target.value})} 
                    required 
                    placeholder="Elevating Your Enterprise Mesh"
                    className="bg-secondary/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Technical Content (HTML Supported)</Label>
                  <Textarea 
                    value={formData.content} 
                    onChange={(e) => setFormData({...formData, content: e.target.value})} 
                    rows={8} 
                    required
                    className="bg-secondary/20 font-mono text-xs" 
                  />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="submit" disabled={submitting} className="w-full h-12 font-bold uppercase tracking-widest">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                    {editingCampaign ? 'Synchronize Campaign' : 'Deploy Draft Node'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <StatCard label="Total Nodes" value={subscribers?.length || 0} icon={<Users className="text-primary" />} />
        <StatCard label="Active Campaigns" value={campaigns?.length || 0} icon={<Megaphone className="text-accent" />} />
        <StatCard label="Total Reach" value={campaigns?.reduce((acc, c) => acc + (c.sentCount || 0), 0) || 0} icon={<Send className="text-green-500" />} />
      </div>

      <Tabs defaultValue="campaigns" className="space-y-6">
        <TabsList className="bg-secondary/30">
          <TabsTrigger value="campaigns" className="gap-2"><Megaphone className="w-4 h-4" /> Campaigns</TabsTrigger>
          <TabsTrigger value="subscribers" className="gap-2"><Users className="w-4 h-4" /> Subscriber Mesh</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns">
          <Card className="bg-secondary/10 border-white/5 overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/5">
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Campaign Node</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Subject</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Reach</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingCampaigns ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : !campaigns || campaigns.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No propagation campaigns detected.</TableCell></TableRow>
                  ) : campaigns.map((camp) => (
                    <TableRow key={camp.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{camp.title}</span>
                          <span className="text-[9px] text-muted-foreground uppercase">{camp.createdAt?.toDate ? camp.createdAt.toDate().toLocaleDateString() : 'Draft Node'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">{camp.subject}</TableCell>
                      <TableCell>
                        {camp.status === 'Sent' ? (
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Propagated</Badge>
                        ) : (
                          <Badge variant="secondary" className="opacity-60">Draft Engine</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-accent">{camp.sentCount || 0} nodes</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {camp.status === 'Draft' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-primary hover:bg-primary/20"
                              onClick={() => handleSendCampaign(camp)}
                              disabled={submitting}
                            >
                              <Send className="w-4 h-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-white/10"
                            onClick={() => { setEditingCampaign(camp); setFormData(camp); setIsCampaignOpen(true); }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:bg-destructive/20"
                            onClick={() => handleDeleteCampaign(camp.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscribers">
          <Card className="bg-secondary/10 border-white/5 overflow-hidden">
            <CardHeader className="bg-secondary/20 py-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle className="text-xl">Subscriber Registry</CardTitle>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search mesh nodes..." 
                    className="pl-10 h-10 bg-background/50 border-white/5" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/5">
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Neural Inbox</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Identity</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Joined Mesh</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Node Status</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!filteredSubscribers || filteredSubscribers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No subscriber nodes found in this mesh layer.</TableCell></TableRow>
                  ) : filteredSubscribers.map((sub) => (
                    <TableRow key={sub.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-mono text-xs text-primary">{sub.email}</TableCell>
                      <TableCell className="text-sm font-bold">{sub.name || 'Anonymous Node'}</TableCell>
                      <TableCell className="text-[10px] text-muted-foreground uppercase">
                        {sub.joinedAt?.toDate ? sub.joinedAt.toDate().toLocaleDateString() : 'Static Node'}
                      </TableCell>
                      <TableCell>
                        <Badge className={sub.status === 'Active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}>
                          {sub.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          onClick={() => { if (db) deleteDoc(doc(db, 'subscribers', sub.id)); }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-background rounded-lg border border-white/5">{icon}</div>
        </div>
        <div className="text-2xl font-bold mb-1 tracking-tight">{value}</div>
        <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{label}</p>
      </CardContent>
    </Card>
  );
}