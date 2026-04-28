
'use client';

import { useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Edit2, CreditCard, CheckCircle2, Star, Zap, DollarSign } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

export default function AdminPricing() {
  const db = useFirestore();
  const { data: plans, loading } = useCollection(db ? collection(db, 'pricing-plans') : null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: '',
    stripeMonthlyPriceId: '',
    stripeYearlyPriceId: '',
    isPopular: false,
    status: 'Active',
    priority: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const plansRef = collection(db, 'pricing-plans');
    const featuresArray = formData.features.split('\n').map(f => f.trim()).filter(f => f !== '');
    const data = { 
      ...formData, 
      features: featuresArray,
      monthlyPrice: Number(formData.monthlyPrice),
      yearlyPrice: Number(formData.yearlyPrice),
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingPlan) {
      const docRef = doc(db, 'pricing-plans', editingPlan.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Pricing Plan Updated" });
    } else {
      addDoc(plansRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: plansRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Pricing Plan Created" });
    }

    setIsAddOpen(false);
    setEditingPlan(null);
    setFormData({ 
      name: '', description: '', monthlyPrice: 0, yearlyPrice: 0, 
      features: '', stripeMonthlyPriceId: '', stripeYearlyPriceId: '', 
      isPopular: false, status: 'Active', priority: 0 
    });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'pricing-plans', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Plan Removed", variant: "destructive" });
  };

  const openEdit = (plan: any) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || '',
      monthlyPrice: plan.monthlyPrice || 0,
      yearlyPrice: plan.yearlyPrice || 0,
      features: plan.features?.join('\n') || '',
      stripeMonthlyPriceId: plan.stripeMonthlyPriceId || '',
      stripeYearlyPriceId: plan.stripeYearlyPriceId || '',
      isPopular: plan.isPopular || false,
      status: plan.status || 'Active',
      priority: plan.priority || 0
    });
    setIsAddOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          <p className="text-muted-foreground">Manage your monthly and yearly pricing tiers for customers.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingPlan(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingPlan ? 'Edit Pricing Tier' : 'Define New Pricing Tier'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plan Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Professional" />
                </div>
                <div className="space-y-2">
                  <Label>Display Priority</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Monthly Price ($)</Label>
                  <Input type="number" value={formData.monthlyPrice} onChange={(e) => setFormData({...formData, monthlyPrice: Number(e.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <Label>Yearly Price ($)</Label>
                  <Input type="number" value={formData.yearlyPrice} onChange={(e) => setFormData({...formData, yearlyPrice: Number(e.target.value)})} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Features (one per line)</Label>
                <Textarea value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} placeholder="Feature 1&#10;Feature 2&#10;Feature 3" rows={5} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Stripe Monthly Price ID</Label>
                  <Input value={formData.stripeMonthlyPriceId} onChange={(e) => setFormData({...formData, stripeMonthlyPriceId: e.target.value})} placeholder="price_..." />
                </div>
                <div className="space-y-2">
                  <Label>Stripe Yearly Price ID</Label>
                  <Input value={formData.stripeYearlyPriceId} onChange={(e) => setFormData({...formData, stripeYearlyPriceId: e.target.value})} placeholder="price_..." />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 border border-border rounded-xl">
                <div className="space-y-1">
                  <Label className="flex items-center gap-2"><Star className="w-3 h-3 text-accent" /> Highlight as Popular</Label>
                  <p className="text-[10px] text-muted-foreground uppercase">Adds 'Best Value' badge to public view</p>
                </div>
                <Switch checked={formData.isPopular} onCheckedChange={(val) => setFormData({...formData, isPopular: val})} />
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" className="w-full h-12 text-lg font-bold">
                  {editingPlan ? 'Update Plan' : 'Publish Plan'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-border overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Tier Name</TableHead>
                <TableHead>Pricing (M/Y)</TableHead>
                <TableHead>Features</TableHead>
                <TableHead>Stripe Integration</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12">Fetching subscription tiers...</TableCell></TableRow>
              ) : plans?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">No pricing plans defined yet.</TableCell></TableRow>
              ) : [...(plans || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((plan) => (
                <TableRow key={plan.id} className={plan.isPopular ? "bg-accent/5" : ""}>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{plan.name}</span>
                        {plan.isPopular && <Badge className="bg-accent text-accent-foreground text-[8px] h-4">Best Value</Badge>}
                      </div>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Priority: {plan.priority || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-xs font-bold">${plan.monthlyPrice}/mo</span>
                      <span className="font-mono text-[10px] text-muted-foreground">${plan.yearlyPrice}/yr</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {plan.features?.slice(0, 3).map((f: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-[8px] px-1 h-4">{f}</Badge>
                      ))}
                      {plan.features?.length > 3 && <span className="text-[8px] text-muted-foreground">+{plan.features.length - 3} more</span>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-[10px]">
                      <div className="flex items-center gap-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${plan.stripeMonthlyPriceId ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-muted-foreground">Monthly ID</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${plan.stripeYearlyPriceId ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className="text-muted-foreground">Yearly ID</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(plan)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(plan.id)} className="text-destructive">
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
