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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  ShoppingBag, 
  Star, 
  Tag, 
  Box, 
  User, 
  Globe, 
  Code, 
  FileText, 
  Layout, 
  Zap, 
  Link as LinkIcon, 
  History, 
  Loader2, 
  ExternalLink,
  AlertTriangle,
  Info
} from "lucide-react";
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
  const { user } = useUser();
  
  const marketplaceQuery = useMemoFirebase(() => (db && user) ? collection(db, 'marketplace') : null, [db, user]);
  const { data: products, isLoading: loading } = useCollection(marketplaceQuery);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Web Templates',
    shortDescription: '',
    longDescriptionHtml: '',
    features: '',
    changelog: '',
    demoUrl: '',
    documentationUrl: '',
    codecanyonUrl: '',
    compatibility: '',
    rating: 5.0,
    sales: 0,
    imageUrl: '',
    status: 'Live',
    version: '1.0.0',
    tags: '',
    isFeatured: false,
    isActive: true,
    developer: 'Teqbasket Core'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;

    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t !== '');
    const featuresArray = formData.features.split('\n').map(f => f.trim()).filter(f => f !== '');
    const compatibilityArray = formData.compatibility.split(',').map(c => c.trim()).filter(c => c !== '');
    
    const data = { 
      ...formData, 
      tags: tagsArray,
      features: featuresArray,
      compatibility: compatibilityArray,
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
      const colRef = collection(db, 'marketplace');
      addDoc(colRef, { ...data, createdAt: serverTimestamp() }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      });
      toast({ title: "Asset Published" });
    }

    setIsAddOpen(false);
    setEditingProduct(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ 
      name: '', price: '', category: 'Web Templates', shortDescription: '', longDescriptionHtml: '', 
      features: '', changelog: '', demoUrl: '', documentationUrl: '', codecanyonUrl: '', compatibility: '',
      rating: 5.0, sales: 0, imageUrl: '', status: 'Live', version: '1.0.0', tags: '', 
      isFeatured: false, isActive: true, developer: 'Teqbasket Core' 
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
      name: product.name || '',
      price: product.price || '',
      category: product.category || 'Web Templates',
      shortDescription: product.shortDescription || product.description || '',
      longDescriptionHtml: product.longDescriptionHtml || '',
      features: product.features?.join('\n') || '',
      changelog: product.changelog || '',
      demoUrl: product.demoUrl || '',
      documentationUrl: product.documentationUrl || '',
      codecanyonUrl: product.codecanyonUrl || '',
      compatibility: product.compatibility?.join(', ') || '',
      rating: product.rating || 5.0,
      sales: product.sales || 0,
      imageUrl: product.imageUrl || '',
      status: product.status || 'Live',
      version: product.version || '1.0.0',
      tags: product.tags?.join(', ') || '',
      isFeatured: product.isFeatured || false,
      isActive: product.isActive ?? true,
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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marketplace Inventory</h1>
          <p className="text-muted-foreground">Manage production-ready kernels and extended asset telemetry.</p>
        </div>
        <div className="flex gap-4">
          <div className="hidden lg:flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-xl max-w-xs">
            <AlertTriangle className="w-5 h-5 text-primary shrink-0" />
            <p className="text-[9px] uppercase font-bold text-muted-foreground leading-tight">
              Static Build Note: Newly initialized asset IDs require a system build to be reachable at the edge.
            </p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open);
            if (!open) setEditingProduct(null);
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 h-12 shadow-lg shadow-primary/20">
                <Plus className="w-5 h-5" /> Initialize Asset
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl overflow-y-auto max-h-[90vh] bg-background/95 backdrop-blur-xl border-white/10">
              <DialogHeader>
                <DialogTitle className="text-2xl">{editingProduct ? 'Modify Asset Node' : 'Register New Asset'}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-8 py-4">
                <Tabs defaultValue="basic" className="space-y-6">
                  <TabsList className="bg-secondary/30 grid grid-cols-4 h-12 p-1">
                    <TabsTrigger value="basic" className="gap-2"><Layout className="w-4 h-4" /> Basic</TabsTrigger>
                    <TabsTrigger value="content" className="gap-2"><FileText className="w-4 h-4" /> Content</TabsTrigger>
                    <TabsTrigger value="technical" className="gap-2"><Code className="w-4 h-4" /> Technical</TabsTrigger>
                    <TabsTrigger value="links" className="gap-2"><LinkIcon className="w-4 h-4" /> Links</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-6 animate-in fade-in-50 duration-500">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Asset Identity</Label>
                        <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required placeholder="e.g. V8 Cloud Mesh" className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Category Node</Label>
                        <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                          <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {MARKETPLACE_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Price Point</Label>
                        <Input value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required placeholder="$149" className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Version Node</Label>
                        <Input value={formData.version} onChange={(e) => setFormData({...formData, version: e.target.value})} placeholder="1.0.0" className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Propagation Status</Label>
                        <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                          <SelectTrigger className="bg-secondary/20"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Live">Live</SelectItem>
                            <SelectItem value="Draft">Draft</SelectItem>
                            <SelectItem value="Archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Short Description (Marketing)</Label>
                      <Input value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} placeholder="One-line pitch..." className="bg-secondary/20" />
                    </div>
                  </TabsContent>

                  <TabsContent value="content" className="space-y-6 animate-in fade-in-50 duration-500">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Deep Overview (HTML Supported)</Label>
                      <Textarea value={formData.longDescriptionHtml} onChange={(e) => setFormData({...formData, longDescriptionHtml: e.target.value})} rows={6} className="bg-secondary/20 font-mono text-xs" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Core Features (One per line)</Label>
                      <Textarea value={formData.features} onChange={(e) => setFormData({...formData, features: e.target.value})} rows={4} placeholder="V8 Runtime Optimized&#10;Zero-Trust Ready" className="bg-secondary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Technical Changelog</Label>
                      <Textarea value={formData.changelog} onChange={(e) => setFormData({...formData, changelog: e.target.value})} rows={4} placeholder="v1.0.1 - Minor mesh optimization..." className="bg-secondary/20" />
                    </div>
                  </TabsContent>

                  <TabsContent value="technical" className="space-y-6 animate-in fade-in-50 duration-500">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Tags (CSV)</Label>
                        <Input value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="React, Next.js, V8" className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Compatibility (CSV)</Label>
                        <Input value={formData.compatibility} onChange={(e) => setFormData({...formData, compatibility: e.target.value})} placeholder="Chrome, Safari, iOS" className="bg-secondary/20" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Developer Node</Label>
                        <Input value={formData.developer} onChange={(e) => setFormData({...formData, developer: e.target.value})} className="bg-secondary/20" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Initial Registry Sales</Label>
                        <Input type="number" value={formData.sales} onChange={(e) => setFormData({...formData, sales: Number(e.target.value)})} className="bg-secondary/20" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-secondary/20 border border-white/5 rounded-xl mt-4">
                        <div className="space-y-1">
                          <Label className="flex items-center gap-2"><Zap className="w-3 h-3 text-primary" /> Active</Label>
                        </div>
                        <Switch checked={formData.isActive} onCheckedChange={(val) => setFormData({...formData, isActive: val})} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-xl">
                      <div className="space-y-1">
                        <Label className="flex items-center gap-2"><Star className="w-3 h-3 text-accent" /> Featured Asset</Label>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Promote to global showcase</p>
                      </div>
                      <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData({...formData, isFeatured: val})} />
                    </div>
                  </TabsContent>

                  <TabsContent value="links" className="space-y-6 animate-in fade-in-50 duration-500">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Main Preview Image URL</Label>
                      <Input value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://..." className="bg-secondary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Live Demo URL</Label>
                      <Input value={formData.demoUrl} onChange={(e) => setFormData({...formData, demoUrl: e.target.value})} placeholder="https://demo..." className="bg-secondary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Documentation Path</Label>
                      <Input value={formData.documentationUrl} onChange={(e) => setFormData({...formData, documentationUrl: e.target.value})} placeholder="https://docs..." className="bg-secondary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">CodeCanyon Registry Path</Label>
                      <div className="relative">
                        <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input value={formData.codecanyonUrl} onChange={(e) => setFormData({...formData, codecanyonUrl: e.target.value})} placeholder="https://codecanyon.net/item/..." className="bg-secondary/20 pl-10" />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <DialogFooter className="pt-6 border-t border-white/5">
                  <Button type="submit" className="w-full h-14 text-lg font-bold uppercase tracking-widest shadow-xl shadow-primary/20">
                    <Zap className="w-5 h-5 mr-2" /> {editingProduct ? 'Propagate Updates' : 'Deploy to Marketplace'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="bg-secondary/10 border-white/5 overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="border-white/5">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">ID / Node</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Category</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Rate</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest">Registry Stats</TableHead>
                <TableHead className="text-right text-[10px] uppercase font-bold tracking-widest">Management</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : products?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-24 text-muted-foreground italic">Marketplace mesh empty.</TableCell></TableRow>
              ) : products?.map((product) => (
                <TableRow key={product.id} className={product.isFeatured ? "bg-primary/5 border-white/5" : "border-white/5 hover:bg-white/5 transition-colors group"}>
                  <TableCell>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{product.name}</span>
                        {product.isFeatured && <Star className="w-3 h-3 text-accent fill-current" />}
                        {product.codecanyonUrl && <Badge className="bg-orange-500/20 text-orange-400 border-none text-[7px] h-3.5 px-1 font-bold">CC</Badge>}
                      </div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold font-mono tracking-tighter">v{product.version || "1.0.0"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-background/50 border-white/10 text-[9px] uppercase tracking-widest">{product.category}</Badge>
                  </TableCell>
                  <TableCell className="font-editorial text-2xl text-accent">{product.price}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                       <span className="flex items-center gap-1.5"><History className="w-3 h-3" /> {product.sales || 0} sales</span>
                       <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> {product.isActive ? 'Active' : 'Dormant'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => openEdit(product)}><Edit2 className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive h-9 w-9 hover:bg-destructive/10" onClick={() => handleDelete(product.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="p-6 bg-secondary/5 border border-white/5 rounded-2xl flex items-start gap-4">
         <div className="p-2 bg-primary/10 rounded-lg">
            <Info className="w-5 h-5 text-primary" />
         </div>
         <div className="space-y-1">
            <p className="text-sm font-bold uppercase tracking-tight">Static Generation Note</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-light">
              This platform uses an elite V8 Static Export architecture. Newly initialized assets or capability nodes will not be accessible via their unique ID URLs until a system build and mesh propagation (deployment) has been completed.
            </p>
         </div>
      </div>
    </div>
  );
}
