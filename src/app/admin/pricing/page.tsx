'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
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
import { Plus, Trash2, Edit2, CreditCard, Star, Zap, Settings2, Clock, Users2, Headphones, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

export default function AdminPricing() {
  const db = useFirestore();
  const { user } = useUser();
  
  const pricingQuery = useMemoFirebase(() => (db && user) ? collection(db, 'pricing-plans') : null, [db, user]);
  const { data: plans, isLoading: loading } = useCollection(pricingQuery);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: '',
    stripeMonthlyPriceId: '',
    stripeYearlyPriceId: '',
    trialDays: 14,
    maxUsers: 5,
    supportTier: 'Standard',
    isPopular: false,
    status: 'Active',
    priority: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    setSubmitting(true);
    const featuresArray = formData.features.split('\n').map(f => f.trim()).filter(f => f !== '');
    const data = { 
      ...formData, 
      features: featuresArray,
      monthlyPrice: Number(formData.monthlyPrice),
      yearlyPrice: Number(formData.yearlyPrice),
      trialDays: Number(formData.trialDays),
      maxUsers: Number(formData.maxUsers),
      priority: Number(formData.priority),
      updatedAt: serverTimestamp() 
    };

    if (editingPlan) {
      const docRef = doc(db, 'pricing-plans', editingPlan.id);
      updateDoc(docRef, data)
        .then(() => toast({ title: "Pricing Plan Updated", description: "V8 Propagation synchronized." }))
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
          setEditingPlan(null);
        });
    } else {
      const colRef = collection(db, 'pricing-plans');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() })
        .then(() => toast({ title: "Pricing Plan Created", description: "New tier published to the mesh." }))
        .catch(async (e: any) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: colRef.path,
            operation: 'create',
            requestResourceData: data
          }));
        })
        .finally(() => {
          setSubmitting(false);
          setIsAddOpen(false);
          setFormData({ 
            name: '', description: '', monthlyPrice: 0, yearlyPrice: 0, 
            features: '', stripeMonthlyPriceId: '', stripeYearlyPriceId: '', 
            trialDays: 14, maxUsers: 5, supportTier: 'Standard',
            isPopular: false, status: 'Active', priority: 0 
          });
        });
    }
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
    toast({ title: "Plan Terminated", variant: "destructive" });
  };

  const openEdit = (plan: any) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name || '',
      description: plan.description || '',
      monthlyPrice: plan.monthlyPrice || 0,
      yearlyPrice: plan.yearlyPrice || 0,
      features: plan.features?.join('\n') || '',
      stripeMonthlyPriceId: plan.stripeMonthlyPriceId || '',
      stripeYearlyPriceId: plan.stripeYearlyPriceId || '',
      trialDays: plan.trialDays || 0,
      maxUsers: plan.maxUsers || 0,
      supportTier: plan.supportTier || 'Standard',
      isPopular: plan.isPopular || false,
      status: plan.status || 'Active',
      priority: plan.priority || 0
    });
    setIsAddOpen(true);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Subscription Management</h1>
          <p className="text-sm text-muted-foreground">Define tiers and configure automated payment processes across the mesh.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingPlan(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20 h-12 w-full md:w-auto">
              <Plus className="w-5 h-5" /> Create Pricing Tier
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl overflow-y-auto max-h-[90vh] bg-background/95 backdrop-blur-xl border-white/10">
            <DialogHeader>
              <DialogTitle className="text-xl">{editingPlan ? 'Modify Pricing Node' : 'Define New Pricing Tier'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Tier Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Enterprise" className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Display Priority</Label>
                  <Input type="number" value={formData.priority} onChange={(e) => setFormData({...formData, priority: Number(e.target.value)})} className="bg-secondary/20" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Monthly Rate ($)</Label>
                  <Input type="number" value={formData.monthlyPrice} onChange={(e) => setFormData({...formData, monthlyPrice: Number(e.target.value)})} required className="bg-secondary/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Yearly Rate ($)</Label>
                  <Input type="number" value={formData.yearlyPrice} onChange={(e) => setFormData({...formData, yearlyPrice: Number(e.target.value)})} required className="bg-secondary/20" />
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-xl border border-primary/20">
                <div className="flex items-center gap-2 mb-4 text-primary font-bold">
                  <Zap className="w-4 h-4" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Tech Stack Options</span>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-muted-foreground"><Clock className="w-3 h-3" /> Free Trial (Days)</Label>
                    <Input type="number" value={formData.trialDays} onChange={(e) => setFormData({...formData, trialDays: Number(e.target.value)})} className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-muted-foreground"><Users2 className="w-3 h-3" /> User Seats</Label>
                    <Input type="number" value={formData.maxUsers} onChange={(e) => setFormData({...formData, maxUsers: Number(e.target.value)})} className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-[10px] uppercase font-bold text-muted-foreground"><Headphones className="w-3 h-3" /> Support Tier</Label>
                    <Select value={formData.supportTier} onValueChange={(val) => setFormData({...formData, supportTier: val})}>
                      <SelectTrigger className="bg-background h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Standard">Standard</SelectItem>
                        <SelectItem value="Priority">Priority Email</SelectItem>
                        <SelectItem value="Dedicated 24/7">Dedicated 24/7</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Included Features (One per line)</Label>
                <Textarea value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} placeholder="Unlimited Users&#10;Cloud Storage&#10;24/7 Support" rows={4} className="bg-secondary/20" />
              </div>

              <div className="bg-secondary/20 p-6 rounded-xl border border-white/5 space-y-4">
                <div className="flex items-center gap-2 mb-2 text-primary font-bold">
                  <Settings2 className="w-4 h-4" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Checkout Setup</span>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Stripe Monthly Price ID</Label>
                    <Input value={formData.stripeMonthlyPriceId} onChange={(e) => setFormData({...formData, stripeMonthlyPriceId: e.target.value})} placeholder="price_..." className="bg-background font-mono text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Stripe Yearly Price ID</Label>
                    <Input value={formData.stripeYearlyPriceId} onChange={(e) => setFormData({...formData, stripeYearlyPriceId: e.target.value})} placeholder="price_..." className="bg-background font-mono text-xs" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 border border-white/5 rounded-xl">
                <div className="space-y-1">
                  <Label className="flex items-center gap-2 text-xs font-bold"><Star className="w-3 h-3 text-accent" /> Featured Tier</Label>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Highlight as 'Best Value' on the site</p>
                </div>
                <Switch checked={formData.isPopular} onCheckedChange={(val) => setFormData({...formData, isPopular: val})} />
              </div>

              <DialogFooter className="pt-4 border-t border-white/5">
                <Button type="submit" disabled={submitting} className="w-full h-12 text-sm font-bold uppercase tracking-widest">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
                  {editingPlan ? 'Propagate Updates' : 'Deploy Pricing Node'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Tier Profile</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Tech Specs</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Rates</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Process Node</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : !plans || plans.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">No pricing tiers established in the mesh.</TableCell></TableRow>
              ) : [...(plans || [])].sort((a,b) => (a.priority || 0) - (b.priority || 0)).map((plan) => (
                <TableRow key={plan.id} className={plan.isPopular ? "bg-primary/5 border-white/5" : "border-white/5 hover:bg-white/5 transition-colors"}>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{plan.name}</span>
                        {plan.isPopular && <Badge className="bg-accent text-accent-foreground text-[8px] h-4 leading-none uppercase font-bold">Featured</Badge>}
                      </div>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Priority: {plan.priority || 0}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-[10px] font-bold">
                      <div className="flex items-center gap-1.5 text-blue-400">
                        <Clock className="w-3 h-3" /> {plan.trialDays || 0} Day Trial
                      </div>
                      <div className="flex items-center gap-1.5 text-indigo-400">
                        <Users2 className="w-3 h-3" /> {plan.maxUsers || 0} Seats
                      </div>
                      <div className="flex items-center gap-1.5 text-accent">
                        <Headphones className="w-3 h-3" /> {plan.supportTier || 'Standard'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-sm font-bold text-white">${plan.monthlyPrice}/mo</span>
                      <span className="font-mono text-[10px] text-muted-foreground">${plan.yearlyPrice}/yr</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${plan.stripeMonthlyPriceId ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500/50'}`} />
                        <span className="text-[9px] uppercase font-bold text-muted-foreground">Monthly_Node</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${plan.stripeYearlyPriceId ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500/50'}`} />
                        <span className="text-[9px] uppercase font-bold text-muted-foreground">Yearly_Node</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(plan)} className="h-9 w-9 hover:bg-white/10">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(plan.id)} className="h-9 w-9 text-destructive hover:bg-destructive/10">
                        <Trash2 <Trash2 className="w-4 h-4" />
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