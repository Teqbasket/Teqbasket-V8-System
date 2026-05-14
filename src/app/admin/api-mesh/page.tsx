'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, setDoc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Share2, 
  Globe, 
  Zap, 
  ShieldCheck, 
  Activity, 
  Loader2, 
  Search,
  ExternalLink,
  Terminal,
  Cpu,
  RefreshCcw,
  BookOpen,
  Info
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';
import { cn } from "@/lib/utils";

export default function APIMeshManager() {
  const db = useFirestore();
  const { user } = useUser();
  
  // Data Ingestion: Connected Sites & System API Settings
  const sitesQuery = useMemoFirebase(() => (db && user) ? collection(db, 'connected_sites') : null, [db, user]);
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "system") : null, [db]);
  
  const { data: sites, isLoading: loadingSites } = useCollection(sitesQuery);
  const { data: settings, isLoading: loadingSettings } = useDoc(settingsRef);

  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingSite, setEditingSite] = useState<any>(null);

  const [formData, setFormData] = useState({
    domain: '',
    owner: '',
    contactEmail: '',
    status: 'Active',
    authorizedModules: ['Services', 'Portfolio']
  });

  const filteredSites = useMemo(() => {
    if (!sites) return [];
    return sites.filter(s => 
      s.domain?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.owner?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sites, searchTerm]);

  const handleToggleAPI = (enabled: boolean) => {
    if (!settingsRef) return;
    const updateData = { publicApiEnabled: enabled, updatedAt: serverTimestamp() };
    
    // Use setDoc with merge to ensure it works even if settings/system doc doesn't exist yet
    setDoc(settingsRef, updateData, { merge: true }).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: settingsRef.path,
        operation: 'update',
        requestResourceData: updateData
      }));
    });
    toast({ title: "Mesh Control Updated", description: `Public API Bridge: ${enabled ? 'ACTIVE' : 'DEACTIVATED'}` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    const sitesRef = collection(db, 'connected_sites');
    const apiKey = `TEQ-V8-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const data = { 
      ...formData, 
      apiKey: editingSite ? (editingSite.apiKey) : apiKey,
      updatedAt: serverTimestamp() 
    };

    if (editingSite) {
      const docRef = doc(db, 'connected_sites', editingSite.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Node Synchronized" }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setSubmitting(false);
          setIsAddOpen(false);
          setEditingSite(null);
        });
    } else {
      addDoc(sitesRef, { ...data, createdAt: serverTimestamp() })
        .then(() => toast({ title: "Site Node Authorized" }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: sitesRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setSubmitting(false);
          setIsAddOpen(false);
          setFormData({ domain: '', owner: '', contactEmail: '', status: 'Active', authorizedModules: ['Services', 'Portfolio'] });
        });
    }
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'connected_sites', id))
      .then(() => toast({ title: "Connection Terminated", variant: "destructive" }));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">API Mesh Manager</h1>
          <p className="text-muted-foreground text-sm">Manage external website handshakes and CORS authorization nodes.</p>
        </div>
        <div className="flex items-center gap-4">
           <Link href="/docs/api">
             <Button variant="outline" className="h-12 border-white/5 bg-secondary/30 gap-2 font-bold uppercase tracking-widest text-[10px]">
                <BookOpen className="w-4 h-4 text-primary" /> Full API Spec
             </Button>
           </Link>
           <Dialog open={isAddOpen} onOpenChange={(open) => {
             setIsAddOpen(open);
             if (!open) setEditingSite(null);
           }}>
             <DialogTrigger asChild>
                <Button className="h-12 bg-primary font-bold uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                   <Plus className="w-5 h-5" /> Authorize Domain
                </Button>
             </DialogTrigger>
             <DialogContent className="max-w-xl bg-background/95 backdrop-blur-xl border-white/10">
                <DialogHeader>
                   <DialogTitle>{editingSite ? 'Modify Domain Authority' : 'Authorize New Domain'}</DialogTitle>
                   <DialogDescription>Register an external domain for V8 Registry synchronization.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-5 pt-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground">Domain Path (CORS)</Label>
                      <Input placeholder="e.g. partner-site.io" value={formData.domain} onChange={e => setFormData({...formData, domain: e.target.value})} required className="bg-secondary/20" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] uppercase font-bold text-muted-foreground">Owner Identity</Label>
                         <Input placeholder="Identity Name" value={formData.owner} onChange={e => setFormData({...formData, owner: e.target.value})} required className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] uppercase font-bold text-muted-foreground">Contact Inbox</Label>
                         <Input type="email" placeholder="owner@domain.com" value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} required className="bg-secondary/20" />
                      </div>
                   </div>
                   <DialogFooter className="pt-4">
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-primary font-bold uppercase tracking-widest">
                         {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
                         {editingSite ? 'Update Authorization' : 'Propagate Handshake'}
                      </Button>
                   </DialogFooter>
                </form>
             </DialogContent>
           </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Global Control Node */}
        <Card className="lg:col-span-4 bg-secondary/10 border-white/5 overflow-hidden rounded-[1.5rem] shadow-2xl">
           <CardHeader className="bg-secondary/20 border-b border-white/5 py-6">
              <CardTitle className="text-xl flex items-center gap-3">
                 <Zap className="w-5 h-5 text-accent" /> Mesh Controls
              </CardTitle>
           </CardHeader>
           <CardContent className="p-8 space-y-8">
              <div className="flex items-center justify-between p-6 bg-background/40 rounded-2xl border border-white/5 shadow-inner">
                 <div className="space-y-1">
                    <h4 className="font-bold text-sm">Public Bridge</h4>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">/api/v8/registry</p>
                 </div>
                 <Switch 
                  checked={settings?.publicApiEnabled} 
                  onCheckedChange={handleToggleAPI} 
                  className="data-[state=checked]:bg-green-500"
                 />
              </div>

              <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl space-y-4">
                 <div className="flex items-center gap-2 text-primary font-bold">
                    <Activity className="w-4 h-4 animate-pulse" />
                    <span className="text-[10px] uppercase tracking-widest">Live Telemetry</span>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest">Total Syncs</p>
                       <p className="text-xl font-mono font-bold">1,244</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest">Avg Latency</p>
                       <p className="text-xl font-mono font-bold text-green-500">14ms</p>
                    </div>
                 </div>
                 <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-primary animate-pulse" style={{ width: '92%' }} />
                 </div>
              </div>

              <div className="p-6 bg-secondary/20 border border-white/5 rounded-2xl flex items-start gap-4">
                 <Terminal className="w-5 h-5 text-primary shrink-0" />
                 <div className="space-y-1">
                    <p className="text-[9px] font-bold uppercase tracking-tight text-white">Security Guard</p>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">External handshakes are filtered through the Zero-Trust Read Mesh. Only active capability nodes are propagated.</p>
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* Authorized Domains Matrix */}
        <Card className="lg:col-span-8 bg-secondary/10 border-white/5 overflow-hidden rounded-[1.5rem] shadow-2xl">
           <CardHeader className="bg-secondary/20 border-b border-white/5 py-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle className="text-xl flex items-center gap-3">
                   <Globe className="w-5 h-5 text-primary" /> Authorized Site Mesh
                </CardTitle>
                <div className="relative w-full md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <Input placeholder="Filter domain..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 h-10 bg-background/50 border-white/5 text-xs" />
                </div>
              </div>
           </CardHeader>
           <CardContent className="p-0">
              <Table>
                 <TableHeader className="bg-secondary/30">
                    <TableRow className="border-white/5">
                       <TableHead className="text-[10px] uppercase font-bold tracking-widest">Domain Isolate</TableHead>
                       <TableHead className="text-[10px] uppercase font-bold tracking-widest">Auth Key</TableHead>
                       <TableHead className="text-[10px] uppercase font-bold tracking-widest">Status</TableHead>
                       <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {loadingSites ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                    ) : filteredSites.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-24 text-muted-foreground italic font-light">No external sites registered in current mesh layer.</TableCell></TableRow>
                    ) : filteredSites.map((site) => (
                      <TableRow key={site.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                         <TableCell>
                            <div className="flex flex-col">
                               <span className="font-bold text-sm text-white">{site.domain}</span>
                               <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter opacity-60">Owner: {site.owner}</span>
                            </div>
                         </TableCell>
                         <TableCell>
                            <code className="text-[10px] font-mono text-primary bg-primary/5 px-2 py-1 rounded border border-primary/20">{site.apiKey.slice(0, 12)}...</code>
                         </TableCell>
                         <TableCell>
                            <Badge className={cn(
                               "text-[8px] uppercase tracking-widest font-bold border-none px-3",
                               site.status === 'Active' ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-600"
                            )}>{site.status}</Badge>
                         </TableCell>
                         <TableCell className="text-right">
                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                               <Button variant="ghost" size="icon" className="h-9 w-9 hover:bg-white/10" onClick={() => { setEditingSite(site); setFormData(site); setIsAddOpen(true); }}><Edit2 className="w-4 h-4" /></Button>
                               <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(site.id)}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </CardContent>
        </Card>
      </div>

      {/* Integration Guide Quick-Reference */}
      <Card className="bg-[#050608] border border-primary/20 rounded-[2rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
         <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
         <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
            <div className="flex items-start gap-8">
               <div className="p-6 bg-primary/10 rounded-[1.5rem] border border-primary/20 shadow-xl group-hover:scale-110 transition-transform duration-700">
                  <Cpu className="w-10 h-10 text-primary" />
               </div>
               <div className="space-y-2">
                  <h4 className="text-2xl font-headline font-bold uppercase tracking-tight">Handshake <span className="text-primary">Propagation</span></h4>
                  <p className="text-sm text-muted-foreground leading-relaxed font-light max-w-xl">
                     External sites use the V8 Synchronizer to ingest capability and portfolio nodes. Authorized domains are granted higher rate limits and absolute cors handshakes.
                  </p>
               </div>
            </div>
            <Link href="/docs/guides">
              <Button className="h-16 px-10 rounded-2xl bg-white text-black hover:bg-primary hover:text-white transition-all font-bold uppercase tracking-[0.2em] text-xs gap-3">
                 <Terminal className="w-5 h-5" /> Full Integration Guide
              </Button>
            </Link>
         </div>
      </Card>
    </div>
  );
}
