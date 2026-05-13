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
  Edit2, 
  User, 
  Loader2, 
  Mail, 
  ShieldCheck, 
  Terminal, 
  Activity, 
  Globe, 
  MessageSquare, 
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Briefcase
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import Link from 'next/link';

export default function AdminSupport() {
  const db = useFirestore();
  const { user } = useUser();
  
  const supportQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'developer_support'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  
  const { data: supportInquiries, isLoading: loading } = useCollection(supportQuery);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const filteredInquiries = useMemo(() => {
    if (!supportInquiries) return [];
    return supportInquiries.filter(s => {
      const matchesSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           s.subject?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [supportInquiries, searchTerm, statusFilter]);

  const handleUpdateStatus = (id: string, status: string) => {
    if (!db) return;
    const docRef = doc(db, 'developer_support', id);
    const data = { status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data)
      .then(() => toast({ title: "Inquiry Updated", description: `Node status set to ${status}.` }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'developer_support', id);
    deleteDoc(docRef)
      .then(() => toast({ title: "Inquiry Node Purged", variant: "destructive" }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete'
        }));
      });
  };

  const stats = useMemo(() => {
    if (!supportInquiries) return { total: 0, new: 0, triage: 0 };
    return {
      total: supportInquiries.length,
      new: supportInquiries.filter(s => s.status === 'New' || !s.status).length,
      triage: supportInquiries.filter(s => s.status === 'Triage').length,
    };
  }, [supportInquiries]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Support Matrix</h1>
          <p className="text-muted-foreground text-sm">Manage deep-mesh technical support inquiries from global developer nodes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 gap-2 border-primary/20 text-primary uppercase tracking-widest font-mono text-[10px]">
             <CheckCircle2 className="w-3 h-3" /> System_Support: OPERATIONAL
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
         <StatCard label="Total Inquiries" value={stats.total} icon={<Terminal className="text-primary" />} />
         <StatCard label="New Packets" value={stats.new} icon={<Activity className="text-accent" />} />
         <StatCard label="In Triage" value={stats.triage} icon={<ShieldCheck className="text-green-500" />} />
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
             <div className="relative flex-1 lg:w-[400px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search identity, email, or topic..." 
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
                  <SelectItem value="New">New Packet</SelectItem>
                  <SelectItem value="Triage">In Triage</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
               </SelectContent>
             </Select>
          </div>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Developer Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Technical Category</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Topic</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredInquiries.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic font-light">No support nodes detected in this registry layer.</TableCell></TableRow>
              ) : filteredInquiries.map((inq) => (
                <TableRow key={inq.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{inq.name}</span>
                        <span className="text-[10px] text-muted-foreground lowercase truncate">{inq.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs uppercase tracking-tight text-white">{inq.category}</span>
                      <span className="text-[8px] text-muted-foreground uppercase font-mono">{inq.environment} | {inq.region}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="text-xs text-muted-foreground truncate italic">"{inq.subject || "No Subject"}"</p>
                  </TableCell>
                  <TableCell>
                    <Select defaultValue={inq.status || 'New'} onValueChange={(val) => handleUpdateStatus(inq.id, val)}>
                      <SelectTrigger className="h-8 text-[9px] w-[130px] bg-background/50 border-white/10 uppercase font-bold tracking-widest">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New Packet</SelectItem>
                        <SelectItem value="Triage">In Triage</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                        <SelectItem value="Archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-white" onClick={() => { setSelectedInquiry(inq); setIsDetailOpen(true); }}>
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(inq.id)}>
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

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10 p-8">
           <DialogHeader>
              <DialogTitle className="text-2xl uppercase tracking-tighter">Support Node Detail</DialogTitle>
              <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Technical Payload Triage</DialogDescription>
           </DialogHeader>
           
           {selectedInquiry && (
             <div className="space-y-8 pt-6">
                <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Sender Node</p>
                      <p className="text-sm font-bold text-white">{selectedInquiry.name}</p>
                      <p className="text-xs text-primary font-mono">{selectedInquiry.email}</p>
                   </div>
                   <div className="space-y-1 text-right">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Timestamp</p>
                      <p className="text-xs font-mono text-white">
                        {selectedInquiry.createdAt?.toDate ? selectedInquiry.createdAt.toDate().toLocaleString() : 'SYNC_NODE'}
                      </p>
                   </div>
                </div>

                <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl grid grid-cols-3 gap-4">
                   <div className="text-center">
                      <p className="text-[8px] font-bold uppercase text-muted-foreground tracking-widest mb-1">Category</p>
                      <p className="text-[10px] font-bold text-primary truncate">{selectedInquiry.category}</p>
                   </div>
                   <div className="text-center border-x border-white/5">
                      <p className="text-[8px] font-bold uppercase text-muted-foreground tracking-widest mb-1">Environment</p>
                      <p className="text-[10px] font-bold text-accent truncate">{selectedInquiry.environment}</p>
                   </div>
                   <div className="text-center">
                      <p className="text-[8px] font-bold uppercase text-muted-foreground tracking-widest mb-1">Region</p>
                      <p className="text-[10px] font-bold text-white truncate">{selectedInquiry.region}</p>
                   </div>
                </div>

                <div className="space-y-3">
                   <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Technical Subject</p>
                   <p className="text-lg font-headline font-bold uppercase tracking-tight text-white border-l-2 border-primary pl-4">{selectedInquiry.subject}</p>
                </div>

                <div className="space-y-3">
                   <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">Payload Message</p>
                   <div className="bg-secondary/30 p-6 rounded-2xl border border-white/5 max-h-[250px] overflow-y-auto">
                      <p className="text-sm text-muted-foreground leading-relaxed font-light whitespace-pre-wrap">{selectedInquiry.message}</p>
                   </div>
                </div>

                <div className="flex gap-4">
                   <Button variant="outline" className="flex-1 rounded-xl h-12 uppercase tracking-widest text-[10px] font-bold border-white/10" onClick={() => setIsDetailOpen(false)}>
                      Close Node
                   </Button>
                   <Link href={`mailto:${selectedInquiry.email}?subject=RE: [V8_SUPPORT] ${selectedInquiry.subject}`} className="flex-1">
                      <Button className="w-full rounded-xl h-12 bg-primary uppercase tracking-widest text-[10px] font-bold">
                        <Mail className="w-4 h-4 mr-2" /> Initialize Response
                      </Button>
                   </Link>
                </div>
             </div>
           )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <Card className="bg-secondary/10 border-white/5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">{icon}</div>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="p-2 bg-background rounded-lg border border-white/5 text-primary">{icon}</div>
        </div>
        <div className="text-2xl font-bold mb-1 tracking-tight font-mono">{value}</div>
        <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{label}</p>
      </CardContent>
    </Card>
  );
}
