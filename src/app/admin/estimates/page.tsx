'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Zap, 
  Trash2, 
  Edit2, 
  User, 
  Loader2, 
  TrendingUp,
  Inbox,
  Filter
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminEstimates() {
  const db = useFirestore();
  const { user } = useUser();
  
  const estimatesQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'estimates'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  const { data: estimates, isLoading: loading } = useCollection(estimatesQuery);
  
  const [filter, setFilter] = useState('all');

  const filteredEstimates = useMemo(() => {
    if (!estimates) return [];
    if (filter === 'all') return estimates;
    return estimates.filter(e => e.status === filter);
  }, [estimates, filter]);

  const stats = useMemo(() => {
    if (!estimates) return { total: 0, highValue: 0, converted: 0 };
    return {
      total: estimates.length,
      highValue: estimates.filter(e => parseFloat(e.estimatedCost?.replace(/[^0-9.]/g, '') || '0') > 15000).length,
      converted: estimates.filter(e => e.status === 'Converted').length
    };
  }, [estimates]);

  const handleUpdateStatus = (id: string, status: string) => {
    if (!db) return;
    const docRef = doc(db, 'estimates', id);
    const data = { status };
    
    updateDoc(docRef, data)
      .then(() => toast({ title: "Node Updated", description: `Estimate status set to ${status}.` }))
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
    const docRef = doc(db, 'estimates', id);
    deleteDoc(docRef)
      .then(() => toast({ title: "Node Terminated", variant: "destructive" }))
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete'
        }));
      });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Architectural Inquiries</h1>
          <p className="text-muted-foreground text-sm">Manage project estimates and high-value project leads.</p>
        </div>
        <div className="flex gap-3">
           <Select value={filter} onValueChange={setFilter}>
             <SelectTrigger className="w-[180px] bg-secondary/20">
                <Filter className="w-3 h-3 mr-2" />
                <SelectValue placeholder="Filter Status" />
             </SelectTrigger>
             <SelectContent>
                <SelectItem value="all">All Inquiries</SelectItem>
                <SelectItem value="Inquiry">Pending Review</SelectItem>
                <SelectItem value="Proposed">Proposed</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
             </SelectContent>
           </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <StatCard label="Total Inquiries" value={stats.total.toString()} icon={<Inbox className="text-primary" />} />
        <StatCard label="High Value Nodes" value={stats.highValue.toString()} icon={<TrendingUp className="text-accent" />} />
        <StatCard label="Conversion Mesh" value={stats.converted.toString()} icon={<Zap className="text-green-500" />} />
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Client Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Core Architecture</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Estimated cost</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredEstimates.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No architectural inquiries detected in this filtered mesh.</TableCell></TableRow>
              ) : filteredEstimates.map((est) => (
                <TableRow key={est.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{est.customerName}</span>
                        <span className="text-[9px] text-muted-foreground uppercase">{est.customerId.slice(0, 8)}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{est.category}</span>
                      <span className="text-[9px] text-muted-foreground uppercase">{est.complexity}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono font-bold text-accent">{est.estimatedCost}</TableCell>
                  <TableCell>
                    <Select defaultValue={est.status} onValueChange={(val) => handleUpdateStatus(est.id, val)}>
                      <SelectTrigger className="h-8 text-[10px] w-[130px] bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inquiry">Inquiry</SelectItem>
                        <SelectItem value="Proposed">Proposed</SelectItem>
                        <SelectItem value="Accepted">Accepted</SelectItem>
                        <SelectItem value="Converted">Converted</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/20"><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(est.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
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
