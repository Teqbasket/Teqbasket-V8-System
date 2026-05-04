'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  ShoppingBag, 
  Search, 
  Trash2, 
  Loader2, 
  Calendar, 
  DollarSign, 
  ExternalLink,
  PackageCheck,
  TrendingUp,
  Tag
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

export default function OrderRegistry() {
  const db = useFirestore();
  const { user } = useUser();
  
  const ordersQuery = useMemoFirebase(() => 
    (db && user) ? query(collection(db, 'orders'), orderBy('createdAt', 'desc')) : null, 
  [db, user]);
  const { data: orders, isLoading: loading } = useCollection(ordersQuery);
  
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    return orders.filter(o => 
      o.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [orders, searchTerm]);

  const totalRevenue = useMemo(() => {
    if (!orders) return 0;
    return orders.reduce((acc, o) => {
      const price = parseFloat(o.amount?.replace(/[^0-9.]/g, '') || '0');
      return acc + price;
    }, 0);
  }, [orders]);

  const handleDelete = (id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'orders', id))
      .then(() => toast({ title: "Order Log Terminated", variant: "destructive" }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Acquisition Logs</h1>
          <p className="text-muted-foreground text-sm">Real-time telemetry of marketplace transactions and asset propagations.</p>
        </div>
        <div className="bg-primary/10 border border-primary/20 px-6 py-3 rounded-2xl flex items-center gap-4">
           <TrendingUp className="w-5 h-5 text-primary" />
           <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total Revenue Mesh</p>
              <p className="text-xl font-bold font-mono">${totalRevenue.toLocaleString()}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <StatCard label="Total Acquisitions" value={orders?.length || 0} icon={<ShoppingBag className="text-primary" />} />
        <StatCard label="Paid Nodes" value={orders?.filter(o => o.status === 'Paid').length || 0} icon={<PackageCheck className="text-green-500" />} />
        <StatCard label="Active Licenses" value={orders?.length || 0} icon={<Tag className="text-accent" />} />
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardHeader className="bg-secondary/20 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-xl">Transaction Registry</CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search mesh logs..." className="pl-10 h-10 bg-background/50 border-white/5" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Asset Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Client ID</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Value</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Sync Date</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : filteredOrders.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No acquisition logs detected in the mesh.</TableCell></TableRow>
              ) : filteredOrders.map((order) => (
                <TableRow key={order.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                  <TableCell className="font-bold text-sm">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                      {order.productName}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{order.customerId.slice(0, 12)}...</TableCell>
                  <TableCell className="font-mono font-bold text-accent">{order.amount}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                       <Calendar className="w-3.5 h-3.5 opacity-50" />
                       {order.date || 'Static Node'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/20"><ExternalLink className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/20" onClick={() => handleDelete(order.id)}><Trash2 className="w-4 h-4" /></Button>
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
