'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Zap, Calendar, FileText, ArrowRight, Loader2, Database, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';

export default function PortalEstimates() {
  const { user } = useUser();
  const db = useFirestore();

  const estimatesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'estimates'), 
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: estimates, isLoading: loading } = useCollection(estimatesQuery);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Accepted': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Accepted Node</Badge>;
      case 'Proposed': return <Badge className="bg-primary/10 text-primary border-primary/20">Proposal Active</Badge>;
      case 'Inquiry': return <Badge variant="secondary" className="opacity-60">Pending Review</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Proposals & Estimates</h1>
          <p className="text-muted-foreground">Track your custom project architectural nodes and cost mesh.</p>
        </div>
        <Link href="/estimate">
          <Button className="gap-2 h-12 bg-primary">
            <Zap className="w-4 h-4" /> New Architect Inquiry
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-secondary/10 border-white/5 overflow-hidden">
          <CardHeader className="bg-secondary/20">
            <CardTitle className="text-lg">Saved Estimates</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Project Core</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Estimated Cost</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest">Status</TableHead>
                  <TableHead className="text-[10px] uppercase font-bold tracking-widest text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-20 italic">Scanning project nodes...</TableCell></TableRow>
                ) : !estimates || estimates.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-24 text-muted-foreground italic">No architectural inquiries found.</TableCell></TableRow>
                ) : estimates.map((est) => (
                  <TableRow key={est.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold">{est.category}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{est.complexity}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono font-bold text-accent">{est.estimatedCost}</TableCell>
                    <TableCell>{getStatusBadge(est.status)}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="sm" className="h-8 gap-2 text-[10px] uppercase font-bold hover:bg-primary/20">
                         View Details <ArrowRight className="w-3.5 h-3.5" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
           <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                 <CardTitle className="text-lg">Proposal Methodology</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex gap-4">
                    <div className="p-2 bg-background rounded-lg border border-white/5 h-fit">
                       <Database className="w-4 h-4 text-primary" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-sm font-bold">V8 Isolate Pricing</p>
                       <p className="text-xs text-muted-foreground">Our rates are calculated based on dedicated runtime allocation and edge throughput.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="p-2 bg-background rounded-lg border border-white/5 h-fit">
                       <Layers className="w-4 h-4 text-accent" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-sm font-bold">Complexity Matrix</p>
                       <p className="text-xs text-muted-foreground">Higher complexity nodes involve deeper zero-trust audits and multi-region failover.</p>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <div className="p-6 bg-secondary/10 border border-white/5 rounded-2xl">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-accent mb-4">Support Link</h4>
              <p className="text-xs text-muted-foreground leading-relaxed mb-6">
                Want to discuss your estimate with a lead architect? Initialize a direct neural handshake via support.
              </p>
              <Link href="/portal/support">
                <Button variant="outline" className="w-full text-xs font-bold uppercase tracking-widest border-white/10">
                  Open Support Node
                </Button>
              </Link>
           </div>
        </div>
      </div>
    </div>
  );
}