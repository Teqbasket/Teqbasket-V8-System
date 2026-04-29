
'use client';

import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Download, Calendar, CreditCard, DollarSign, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMemo } from 'react';

export default function PortalInvoices() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, 'invoices'), where('customerId', '==', user.uid));
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Verified Paid</Badge>;
      case 'Overdue': return <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20">Payment Required</Badge>;
      case 'Pending': return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Awaiting Sync</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Billing & Invoices</h1>
          <p className="text-muted-foreground">Access your financial history and current billing status.</p>
        </div>
        <div className="p-3 bg-secondary/50 border border-white/5 rounded-xl flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <DollarSign className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Security Protocol</p>
            <p className="text-sm font-bold">256-bit Mesh Encryption Active</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <Card className="lg:col-span-2 bg-secondary/10 border-white/5 overflow-hidden">
          <CardHeader className="bg-secondary/20">
            <CardTitle className="text-lg">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Invoice ID</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Amount</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Status</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Due Date</TableHead>
                  <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">Retrieving financial nodes...</TableCell></TableRow>
                ) : !invoices || invoices.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No transaction history detected.</TableCell></TableRow>
                ) : invoices.map((inv) => (
                  <TableRow key={inv.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-bold">{inv.invoiceNumber}</TableCell>
                    <TableCell className="font-mono font-bold text-primary">{inv.amount}</TableCell>
                    <TableCell>{getStatusBadge(inv.status)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{inv.dueDate}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="sm" className="h-8 gap-2 text-[10px] uppercase font-bold hover:bg-primary/20">
                         <Download className="w-3.5 h-3.5" /> PDF
                       </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <CreditCard className="w-12 h-12" />
            </div>
            <CardHeader>
              <CardTitle className="text-lg">Payment Methods</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-background/50 border border-white/5 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-6 bg-slate-800 rounded flex items-center justify-center font-bold text-[8px]">VISA</div>
                  <span className="text-sm font-mono">•••• 4242</span>
                </div>
                <Badge variant="outline" className="text-[8px] uppercase">Default</Badge>
              </div>
              <Button variant="outline" className="w-full border-dashed border-white/10 hover:bg-white/5 text-xs h-10 uppercase tracking-widest font-bold">
                Link New Wallet Node
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 bg-secondary/10 border border-white/5 rounded-2xl space-y-4">
             <div className="flex items-center gap-2 text-accent">
                <Info className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-widest">Financial Protocol</h4>
             </div>
             <p className="text-xs text-muted-foreground leading-relaxed">
               Invoices are generated on the 1st of each month. Payments are due within 14 Earth days of propagation. Contact your Account Manager for V8-Isolate billing exceptions.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
