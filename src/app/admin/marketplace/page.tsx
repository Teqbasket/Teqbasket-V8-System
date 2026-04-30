'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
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
import { Plus, Trash2, Edit2, ShoppingBag, Star, Tag, Box, User, Globe } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from "@/components/ui/badge";

const MARKETPLACE_CATEGORIES = [
  "Web Templates",
  "UI Kits",
  "Backend Engines",
  "Mobile Starters",
  "AI Models",
  "Plugins & Addons",
  "Data Visualization",
  "Full Stack Apps"
];

export default function AdminMarketplace() {
  const db = useFirestore();
  const marketplaceQuery = useMemoFirebase(() => db ? collection(db, 'marketplace') : null, [db]);
  const { data: products, loading } = useCollection(marketplaceQuery);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Web Templates',
    description: '',
    rating: 5.0,
    sales: 0,
    imageUrl: '',
    status: 'Live',
    version: '1.0.0',
    tags: '',
    isFeatured: false,
    developer: 'Teqbasket Core'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const marketplaceRef = collection(db, 'marketplace');
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t !== '');
    const data = { 
      ...formData, 
      tags: tagsArray,
      rating: Number(formData.rating),
      sales: Number(formData.sales),
      updatedAt: serverTimestamp() 
    };

    if (editingProduct) {
      const docRef = doc(db, 'marketplace', editingProduct.id);
      updateDoc(docRef, data).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data
        }));
      });
      toast({ title: "Asset Updated" });
    } else {
      addDoc(marketplaceRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: marketplaceRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Asset Published" });
    }

    setIsAddOpen(false);
    setEditingProduct(null);
    setFormData({ 
      name: '', price: '', category: 'Web Templates', description: '', rating: 5.0, sales: 0, 
      imageUrl: '', status: 'Live', version: '1.0.0', tags: '', isFeatured: false, developer: 'Teqbasket Core' 
    });
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    const docRef = doc(db, 'marketplace', id);
    deleteDoc(docRef).catch(async (e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      }));
    });
    toast({ title: "Asset Removed", variant: "destructive" });
  };

  const openEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category || 'Web Templates',
      description: product.description || '',
      rating: product.rating || 5.0,
      sales: product.sales || 0,
      imageUrl: product.imageUrl || '',
      status: product.status || 'Live',
      version: product.version || '1.0.0',
      tags: product.tags?.join(', ') || '',
      isFeatured: product.isFeatured || false,
      developer: product.developer || 'Teqbasket Core'
    });
    setIsAddOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Live': return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Live</Badge>;
      case 'Draft': return <Badge variant="outline">Draft</Badge>;
      case 'Archived': return <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">Archived</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Marketplace Inventory</h1>
          <p className="text-muted-foreground">Manage your production-ready code assets and digital products.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingProduct(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Asset
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Digital Asset' : 'Register New Digital Asset'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Asset Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Asset Category</Label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {MARKETPLACE_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Listing Status</Label>
                  <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Live">Live</SelectItem>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Price (e.g., $99)</Label>
                  <Input value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Version</Label>
                  <Input value={formData.version} onChange={(e) => setFormData({...formData, version: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Developer / Team</Label>
                <Input value={formData.developer} onChange={(e) => setFormData({...formData, developer: e.target.value})} />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tags (comma separated)</Label>
                  <Input value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="React, UI, Backend" />
                </div>
                <div className="space-y-2">
                  <Label>Initial Sales Count</Label>
                  <Input type="number" value={formData.sales} onChange={(e) => setFormData({...formData, sales: Number(e.target.value)})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Preview Image URL</Label>
                <Input value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} />
              </div>

              <div className="flex items-center justify-between p-4 bg-secondary/20 border border-border rounded-xl">
                <div className="space-y-1">
                  <Label className="flex items-center gap-2"><Star className="w-3 h-3 text-accent" /> Featured Asset</Label>
                  <p className="text-[10px] text-muted-foreground uppercase">Highlight in marketplace showcase</p>
                </div>
                <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData({...formData, isFeatured: val})} />
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button type="submit" className="w-full h-12 text-lg font-bold">
                  {editingProduct ? 'Update Asset Details' : 'Publish to Marketplace'}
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
                <TableHead>Asset Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status / Version</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stats</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-12">Loading inventory...</TableCell></TableRow>
              ) : products?.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No assets in marketplace.</TableCell></TableRow>
              ) : products?.map((product) => (
                <TableRow key={product.id} className={product.isFeatured ? "bg-accent/5" : ""}>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{product.name}</span>
                        {product.isFeatured && <Star className="w-3 h-3 text-accent fill-current" />}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-widest">
                        <User className="w-2 h-2" /> {product.developer || "Core Team"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="secondary" className="w-fit text-[9px] uppercase font-bold tracking-tight bg-accent/10 text-accent border-accent/20">
                        {product.category || 'Standard'}
                      </Badge>
                      <div className="flex flex-wrap gap-1">
                        {product.tags?.slice(0, 2).map((tag: string, i: number) => (
                          <span key={i} className="text-[9px] bg-primary/10 text-primary px-1.5 rounded-sm border border-primary/20">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(product.status)}
                      <span className="text-[10px] text-muted-foreground font-mono">v{product.version || "1.0.0"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-accent font-bold">{product.price}</TableCell>
                  <TableCell>
                    <div className="flex flex-col text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-500 fill-current" /> {product.rating || "5.0"}</span>
                      <span>{product.sales || 0} sales</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(product)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-destructive">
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
