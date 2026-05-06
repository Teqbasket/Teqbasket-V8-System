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
  CalendarCheck, 
  Trash2, 
  Edit2, 
  User, 
  Loader2, 
  Clock,
  Briefcase,
  Search,
  Filter
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function AdminConsultations() {
  const db = useFirestore();
  const { user } = useUser();
  
  const consultationsQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'consultations'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  const { data: consultations, isLoading: loading } = useCollection(consultationsQuery);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredConsultations = useMemo(() => {
    if (!consultations) return [];
    return consultations.filter(c => {
      const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.company?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [consultations, searchTerm, statusFilter]);

  const handleUpdateStatus = (id: string, status: string) => {
    if (!db) return;
    const docRef = doc(db, 'consultations', id);
    const data = { status };
    
    updateDoc(docRef, data)
      .then(() => toast({ title: "Node Updated", description: `Session status set to ${status}.` }))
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
    const docRef = doc(db, 'consultations', id);
    deleteDoc(docRef)
      .then(() => toast({ title: "Discovery Node Terminated", variant: "destructive" }))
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
          <h1 className="text-3xl font-bold tracking-tight uppercase">Discovery Sessions</h1>
          <p className="text-muted-foreground text-sm">Manage scheduled consultations and initial technical handshakes.</p>
        </div>
        <div className="flex gap-3">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search sessions..." 
                className="pl-10 h-10 bg-secondary/20 border-white/5 w-[200px] md:w-[300px]" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <Select value={statusFilter} onValueChange={setStatusFilter}>
             <SelectTrigger className="w-[150px] bg-secondary/20 border-white/5">
                <Filter className="w-3.5 h-3.5 mr-2" />
                <SelectValue placeholder="Status" />
             </SelectTrigger>
             <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
             </SelectContent>
           </Select>
        </div>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Identity Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Temporal Coordinate</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Session Topic</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Mesh Status</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredConsultations.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No discovery sessions detected in this mesh layer.</TableCell></TableRow>
              ) : filteredConsultations.map((con) => (
                <TableRow key={con.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm truncate">{con.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase truncate flex items-center gap-1">
                          <Briefcase className="w-2.5 h-2.5" /> {con.company || "Individual"}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-bold text-white uppercase">{con.date}</span>
                      <span className="text-[10px] text-muted-foreground uppercase flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" /> {con.timeSlot}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="text-xs text-muted-foreground truncate italic">"{con.topic || "Technical Inquiry"}"</p>
                  </TableCell>
                  <TableCell>
                    <Select defaultValue={con.status} onValueChange={(val) => handleUpdateStatus(con.id, val)}>
                      <SelectTrigger className="h-8 text-[10px] w-[130px] bg-background/50 border-white/10 uppercase font-bold tracking-tighter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Scheduled">Scheduled</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(con.id)}>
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
    </div>
  );
}
