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
  CalendarCheck, 
  Trash2, 
  Edit2, 
  User, 
  Loader2, 
  Clock,
  Briefcase,
  Search,
  Filter,
  Calendar as CalendarIcon,
  LayoutList,
  ChevronRight,
  Info,
  Terminal,
  Save,
  Zap,
  CheckCircle2
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO, isSameDay } from 'date-fns';

export default function AdminConsultations() {
  const db = useFirestore();
  const { user } = useUser();
  
  const consultationsQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'consultations'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  const { data: consultations, isLoading: loading } = useCollection(consultationsQuery);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [editingCon, setEditingCon] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredConsultations = useMemo(() => {
    if (!consultations) return [];
    return consultations.filter(c => {
      const matchesSearch = c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.company?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesDate = !selectedDate || (c.date && isSameDay(parseISO(c.date), selectedDate));
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [consultations, searchTerm, statusFilter, selectedDate]);

  const handleUpdateStatus = (id: string, status: string) => {
    if (!db) return;
    const docRef = doc(db, 'consultations', id);
    const data = { status, updatedAt: serverTimestamp() };
    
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

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !editingCon) return;

    setSubmitting(true);
    const docRef = doc(db, 'consultations', editingCon.id);
    const updateData = {
      name: editingCon.name,
      company: editingCon.company,
      topic: editingCon.topic,
      objective: editingCon.objective,
      internalNotes: editingCon.internalNotes || '',
      status: editingCon.status,
      updatedAt: serverTimestamp()
    };

    updateDoc(docRef, updateData)
      .then(() => {
        toast({ title: "Registry Synchronized", description: "Identity node details updated." });
        setIsEditOpen(false);
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: updateData
        }));
      })
      .finally(() => setSubmitting(false));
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

  const stats = useMemo(() => {
    if (!consultations) return { total: 0, scheduled: 0, completed: 0 };
    return {
      total: consultations.length,
      scheduled: consultations.filter(c => c.status === 'Scheduled').length,
      completed: consultations.filter(c => c.status === 'Completed').length,
    };
  }, [consultations]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight uppercase">Discovery Sessions</h1>
          <p className="text-muted-foreground text-sm">Manage scheduled consultations and initial technical handshakes.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 gap-2 border-primary/20 text-primary uppercase tracking-widest font-mono text-[10px]">
             <CheckCircle2 className="w-3 h-3" /> System_Registry: STABLE
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
         <StatCard label="Total Nodes" value={stats.total} icon={<Terminal className="text-primary" />} />
         <StatCard label="Scheduled" value={stats.scheduled} icon={<Zap className="text-accent" />} />
         <StatCard label="Completed" value={stats.completed} icon={<CalendarCheck className="text-green-500" />} />
      </div>

      <Tabs defaultValue="list" className="space-y-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <TabsList className="bg-secondary/30 p-1 h-12">
            <TabsTrigger value="list" className="gap-2 px-6 h-10 uppercase tracking-widest text-[10px] font-bold"><LayoutList className="w-4 h-4" /> Registry List</TabsTrigger>
            <TabsTrigger value="calendar" className="gap-2 px-6 h-10 uppercase tracking-widest text-[10px] font-bold"><CalendarIcon className="w-4 h-4" /> Temporal Grid</TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
             <div className="relative flex-1 lg:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search identity or topic..." 
                  className="pl-10 h-10 bg-secondary/20 border-white/5" 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
             <Select value={statusFilter} onValueChange={setStatusFilter}>
               <SelectTrigger className="w-[150px] h-10 bg-secondary/20 border-white/5 uppercase font-bold text-[10px] tracking-widest">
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
             {selectedDate && (
               <Button variant="ghost" size="sm" onClick={() => setSelectedDate(undefined)} className="h-10 text-[10px] uppercase font-bold text-destructive">
                  Clear Date
               </Button>
             )}
          </div>
        </div>

        <TabsContent value="list">
          <Card className="bg-secondary/10 border-white/5 overflow-hidden shadow-2xl">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/5">
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Identity Node</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Temporal Coordinate</TableHead>
                    <TableHead className="text-[10px] uppercase font-bold tracking-widest">Core Topic</TableHead>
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
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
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
                          <SelectTrigger className="h-8 text-[9px] w-[130px] bg-background/50 border-white/10 uppercase font-bold tracking-widest">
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
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-white" onClick={() => { setEditingCon(con); setIsEditOpen(true); }}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(con.id)}>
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

        <TabsContent value="calendar">
          <div className="grid lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-4 bg-secondary/10 border-white/5 p-6 rounded-[1.5rem]">
               <Calendar 
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border-none font-mono"
                classNames={{
                  day_selected: "bg-primary text-white font-bold shadow-[0_0_15px_rgba(20,102,204,0.4)]",
                  day_today: "bg-white/5 text-primary border border-primary/20",
                  head_cell: "text-muted-foreground uppercase font-bold text-[10px] tracking-widest",
                  day: "text-xs hover:bg-primary/20 transition-colors h-10 w-10 p-0 rounded-lg",
                  caption_label: "text-xs font-bold uppercase tracking-[0.2em]"
                }}
               />
               <div className="mt-6 pt-6 border-t border-white/5">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mb-4">Node Discovery Info</p>
                  <p className="text-xs text-muted-foreground leading-relaxed font-light">
                    Select a temporal coordinate to filter the identity registry for sessions on that specific Earth date.
                  </p>
               </div>
            </Card>

            <Card className="lg:col-span-8 bg-secondary/10 border-white/5 overflow-hidden">
               <CardHeader className="bg-secondary/20">
                  <CardTitle className="text-lg flex items-center justify-between">
                     <span>Agenda_Nodes</span>
                     {selectedDate && <Badge className="bg-primary/20 text-primary">{format(selectedDate, 'MMM dd, yyyy')}</Badge>}
                  </CardTitle>
                  <CardDescription className="text-xs">Scheduled handshakes for the selected time horizon.</CardDescription>
               </CardHeader>
               <CardContent className="p-0">
                  {filteredConsultations.length === 0 ? (
                    <div className="py-32 text-center">
                       <Terminal className="w-12 h-12 text-muted-foreground/10 mx-auto mb-4" />
                       <p className="text-sm text-muted-foreground italic font-light">No nodes mapped to this temporal coordinate.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {filteredConsultations.map(con => (
                        <div key={con.id} className="p-6 hover:bg-white/5 transition-colors flex items-center justify-between group">
                           <div className="flex gap-4 items-start">
                              <div className="p-3 bg-background rounded-xl border border-white/5 text-accent">
                                 <Clock className="w-5 h-5" />
                              </div>
                              <div className="space-y-1">
                                 <p className="text-sm font-bold text-white uppercase tracking-tight">{con.timeSlot}</p>
                                 <p className="text-[10px] text-muted-foreground uppercase font-bold flex items-center gap-2">
                                    <User className="w-3 h-3 text-primary" /> {con.name} <span className="opacity-40">|</span> <Briefcase className="w-3 h-3" /> {con.company}
                                 </p>
                              </div>
                           </div>
                           <Button variant="outline" size="sm" onClick={() => { setEditingCon(con); setIsEditOpen(true); }} className="rounded-xl border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                              View Node <ChevronRight className="w-4 h-4 ml-1" />
                           </Button>
                        </div>
                      ))}
                    </div>
                  )}
               </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Consultation Node Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur-xl border-white/10 p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl uppercase tracking-tighter">Modify Discovery Node</DialogTitle>
            <DialogDescription className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Registry Handshake Management</DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSaveEdit} className="space-y-6 pt-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Identity Name</Label>
                <Input value={editingCon?.name || ''} onChange={e => setEditingCon({...editingCon, name: e.target.value})} className="bg-secondary/20 h-12" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Enterprise</Label>
                <Input value={editingCon?.company || ''} onChange={e => setEditingCon({...editingCon, company: e.target.value})} className="bg-secondary/20 h-12" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Topic of Synchronization</Label>
              <Input value={editingCon?.topic || ''} onChange={e => setEditingCon({...editingCon, topic: e.target.value})} className="bg-secondary/20 h-12" />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Discovery Objective (Client Input)</Label>
              <Textarea value={editingCon?.objective || ''} readOnly className="bg-secondary/10 border-white/5 opacity-60 italic text-xs h-24" />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-primary tracking-widest flex items-center gap-2">
                <Info className="w-3 h-3" /> Architect Internal Notes
              </Label>
              <Textarea 
                value={editingCon?.internalNotes || ''} 
                onChange={e => setEditingCon({...editingCon, internalNotes: e.target.value})} 
                placeholder="Technical feasibility analysis, architectural requirements..."
                className="bg-secondary/20 h-32 leading-relaxed" 
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Mesh Status</Label>
              <Select value={editingCon?.status || 'Scheduled'} onValueChange={val => setEditingCon({...editingCon, status: val})}>
                <SelectTrigger className="bg-secondary/20 h-12">
                   <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-6">
              <Button type="submit" disabled={submitting} className="w-full h-14 bg-primary font-bold uppercase tracking-widest shadow-xl shadow-primary/20">
                {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                Propagate Registry Update
              </Button>
            </DialogFooter>
          </form>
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
