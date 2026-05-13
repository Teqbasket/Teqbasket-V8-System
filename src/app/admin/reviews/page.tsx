
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Loader2, 
  User, 
  Search, 
  Filter, 
  Zap, 
  Activity,
  MessageSquare,
  ShieldCheck,
  Archive,
  BarChart3
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function AdminReviews() {
  const db = useFirestore();
  const { user } = useUser();
  
  const reviewsQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'reviews'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  
  const { data: reviews, isLoading: loading } = useCollection(reviewsQuery);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredReviews = useMemo(() => {
    if (!reviews) return [];
    return reviews.filter(r => {
      const matchesSearch = r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           r.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           r.comment?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [reviews, searchTerm, statusFilter]);

  const handleUpdateStatus = (id: string, status: string) => {
    if (!db) return;
    const docRef = doc(db, 'reviews', id);
    const data = { status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data)
      .then(() => toast({ title: "Node Registry Updated", description: `Review status set to ${status}.` }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
  };

  const handleToggleFeatured = (id: string, isFeatured: boolean) => {
    if (!db) return;
    const docRef = doc(db, 'reviews', id);
    updateDoc(docRef, { isFeatured, updatedAt: serverTimestamp() })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: { isFeatured }
        }));
      });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'reviews', id);
    deleteDoc(docRef)
      .then(() => toast({ title: "Review Node Purged", variant: "destructive" }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete'
        }));
      });
  };

  const stats = useMemo(() => {
    if (!reviews) return { total: 0, pending: 0, approved: 0, featured: 0 };
    return {
      total: reviews.length,
      pending: reviews.filter(r => r.status === 'Pending').length,
      approved: reviews.filter(r => r.status === 'Approved').length,
      featured: reviews.filter(r => r.isFeatured).length,
    };
  }, [reviews]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Reputation Mesh</h1>
          <p className="text-muted-foreground text-sm">Manage technical endorsements and customer satisfaction telemetry.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 gap-2 border-primary/20 text-primary uppercase tracking-widest font-mono text-[10px]">
             <ShieldCheck className="w-3 h-3" /> System_Registry: STABLE
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 md:gap-6">
         <StatCard label="Total Nodes" value={stats.total} icon={<Zap className="text-primary" />} />
         <StatCard label="Awaiting Audit" value={stats.pending} icon={<Activity className="text-accent" />} />
         <StatCard label="Approved Nodes" value={stats.approved} icon={<CheckCircle2 className="text-green-500" />} />
         <StatCard label="Featured Mesh" value={stats.featured} icon={<Star className="text-yellow-500" />} />
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
             <div className="relative flex-1 lg:w-[400px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Scan endorsements..." 
                  className="pl-10 h-11 bg-secondary/20 border-white/5" 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
             <Select value={statusFilter} onValueChange={setStatusFilter}>
               <SelectTrigger className="w-[180px] h-11 bg-secondary/20 border-white/5 uppercase font-bold text-[10px] tracking-widest">
                  <Filter className="w-3.5 h-3.5 mr-2" />
                  <SelectValue placeholder="Status" />
               </SelectTrigger>
               <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  <SelectItem value="Pending">Awaiting Audit</SelectItem>
                  <SelectItem value="Approved">Verified Node</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
               </SelectContent>
             </Select>
          </div>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl rounded-[1.5rem]">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Identity Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Telemetry Score</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Technical Feedback</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest text-center">Featured</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredReviews.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-24 text-muted-foreground italic font-light">No reputation nodes detected in this registry layer.</TableCell></TableRow>
              ) : filteredReviews.map((rev) => (
                <TableRow key={rev.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{rev.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase truncate">{rev.company || "Individual"}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-yellow-500">
                       {[...Array(5)].map((_, j) => <Star key={j} className={cn("w-3.5 h-3.5", j < rev.rating ? "fill-current" : "opacity-20")} />)}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[250px]">
                    <p className="text-xs text-muted-foreground truncate italic">"{rev.comment}"</p>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch 
                      checked={rev.isFeatured} 
                      onCheckedChange={(val) => handleToggleFeatured(rev.id, val)}
                      className="data-[state=checked]:bg-primary"
                    />
                  </TableCell>
                  <TableCell>
                    <Select defaultValue={rev.status || 'Pending'} onValueChange={(val) => handleUpdateStatus(rev.id, val)}>
                      <SelectTrigger className="h-8 text-[9px] w-[130px] bg-background/50 border-white/10 uppercase font-bold tracking-widest">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Awaiting Audit</SelectItem>
                        <SelectItem value="Approved">Verified Node</SelectItem>
                        <SelectItem value="Archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(rev.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="p-8 bg-[#050608] border border-white/5 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group shadow-2xl">
         <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent pointer-events-none" />
         <div className="flex items-center gap-8 relative z-10">
            <div className="p-6 bg-primary/10 rounded-2xl border border-primary/20 shadow-xl group-hover:scale-110 transition-transform">
               <Zap className="w-10 h-10 text-primary" />
            </div>
            <div className="space-y-2">
               <h4 className="text-2xl font-headline font-bold uppercase tracking-tight">Reputation <span className="text-primary">Synergy</span></h4>
               <p className="text-sm text-muted-foreground font-light leading-relaxed max-w-xl">
                  Featured nodes are automatically propagated to the public mesh, providing high-fidelity social proof to incoming identity nodes.
               </p>
            </div>
         </div>
         <Badge variant="outline" className="px-6 py-2 border-primary/20 text-primary uppercase font-mono tracking-widest text-[10px]">Registry_Audit: AUTO</Badge>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">{icon}</div>
      <CardContent className="p-6 text-center sm:text-left">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-background rounded-lg border border-white/5 mx-auto sm:mx-0">{icon}</div>
        </div>
        <div className="text-2xl md:text-3xl font-bold mb-1 tracking-tighter font-mono">{value}</div>
        <p className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em]">{label}</p>
      </CardContent>
    </Card>
  );
}
