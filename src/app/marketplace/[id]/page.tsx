
'use client';

import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { use, useState } from 'react';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Star, 
  Download, 
  Code, 
  Cpu, 
  Loader2, 
  Box, 
  User, 
  Zap, 
  Terminal, 
  ArrowLeft, 
  ShieldCheck, 
  Globe, 
  CheckCircle2,
  Layers,
  ChevronRight,
  Database,
  Lock,
  CreditCard,
  AlertCircle
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const db = useFirestore();
  const { user } = useUser();
  
  const productRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'marketplace', id);
  }, [db, id]);

  const { data: product, loading, error } = useDoc(productRef);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  const handleAcquireNode = async () => {
    if (!user) {
      toast({
        title: "Identity Handshake Required",
        description: "Please sign in to acquire assets from the global mesh.",
        variant: "destructive"
      });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const confirmPurchase = async () => {
    if (!db || !user || !product) return;
    
    setIsPurchasing(true);
    const orderData = {
      customerId: user.uid,
      productName: product.name,
      amount: product.price,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      type: 'Marketplace',
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'orders'), orderData);
      toast({
        title: "Propagation Successful",
        description: "Asset node has been mapped to your dashboard repository.",
      });
      setIsCheckoutOpen(false);
    } catch (e) {
      toast({
        title: "Handshake Failed",
        description: "The V8 mesh rejected the transaction node. Try again.",
        variant: "destructive"
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Propagating_Node_Data...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <Terminal className="w-16 h-16 text-destructive mb-6 opacity-20" />
        <h1 className="text-4xl font-editorial uppercase mb-4">Node_Not_Found</h1>
        <p className="text-muted-foreground max-w-md mb-8">The digital asset registry could not map the requested ID to any active kernel in the V8 mesh.</p>
        <Link href="/marketplace">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Return to Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-32 pb-24 lg:pt-40">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          
          <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-12">
            <Link href="/marketplace" className="hover:text-primary transition-colors">Registry</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-primary/60">{product.category}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground">{product.name}</span>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-start">
            
            <div className="lg:col-span-7 space-y-12">
              <div className="relative aspect-video rounded-[2.5rem] lg:rounded-[4rem] overflow-hidden border border-white/5 bg-secondary/10 group">
                <Image 
                  src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} 
                  alt={product.name}
                  fill
                  className="object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
                
                <div className="absolute top-8 left-8">
                  <Badge className="bg-primary/20 backdrop-blur-xl text-primary border-primary/20 text-[10px] uppercase tracking-widest font-bold px-4 py-1.5">
                    V8_Kernel_Ready
                  </Badge>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-headline font-bold mb-6 tracking-tight">Technical <span className="text-primary">Overview</span></h2>
                  <p className="text-muted-foreground text-lg leading-relaxed font-light">
                    {product.description || `This high-performance ${product.category} module is architected for elite scalability and zero-trust security. It leverages modular kernel structures and V8-optimized runtimes to ensure absolute efficiency in any enterprise production environment.`}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                   <div className="p-6 bg-secondary/10 border border-white/5 rounded-3xl group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-3 mb-4 text-primary">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest">Security Audit</span>
                      </div>
                      <p className="text-sm text-muted-foreground font-light leading-relaxed">
                        Verified 100% secure with automated dependency tree scanning and zero-trust verification nodes.
                      </p>
                   </div>
                   <div className="p-6 bg-secondary/10 border border-white/5 rounded-3xl group hover:border-accent/30 transition-all">
                      <div className="flex items-center gap-3 mb-4 text-accent">
                        <Zap className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-widest">Hydration Speed</span>
                      </div>
                      <p className="text-sm text-muted-foreground font-light leading-relaxed">
                        Optimized for ultra-fast edge hydration with pre-compiled bytecode kernels for immediate execution.
                      </p>
                   </div>
                </div>
              </div>

              <div className="pt-12 border-t border-white/5">
                <h3 className="text-xl font-headline font-bold mb-8 uppercase tracking-widest">Kernel DNA</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Format", value: "React/TSX", icon: Code },
                    { label: "Deployment", value: "Vercel/V8", icon: Globe },
                    { label: "DB Engine", value: "Firebase", icon: Database },
                    { label: "Optimization", value: "Tree-Shaken", icon: Layers }
                  ].map((spec, i) => (
                    <div key={i} className="p-4 bg-background border border-white/5 rounded-2xl flex flex-col items-center text-center gap-3">
                       <spec.icon className="w-5 h-5 text-muted-foreground/50" />
                       <div>
                         <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{spec.label}</p>
                         <p className="text-[10px] font-mono font-bold">{spec.value}</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 sticky top-32 space-y-8">
              <div className="bg-[#050608] border border-primary/20 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <ShoppingBag className="w-24 h-24 text-primary" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8">
                    <Badge variant="outline" className="border-accent/30 text-accent font-bold text-[10px] uppercase px-3 py-1">
                      Status: CORE_STABLE
                    </Badge>
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-bold">{product.rating || "5.0"}</span>
                    </div>
                  </div>

                  <h1 className="text-4xl lg:text-5xl font-headline font-bold tracking-tight mb-2 leading-none">{product.name}</h1>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em] mb-10">Asset_Ref: {id.slice(0, 12)}</p>

                  <div className="space-y-4 mb-12">
                     <div className="flex justify-between items-center pb-4 border-b border-white/5">
                        <span className="text-muted-foreground text-xs uppercase tracking-widest font-bold">Standard License</span>
                        <span className="text-5xl font-editorial text-white">{product.price}</span>
                     </div>
                     <div className="space-y-3 pt-4">
                        {[
                          "Lifetime Source Access",
                          "V8 Mesh Compatibility",
                          "Priority Propagation Support",
                          "Commercial Usage Rights"
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3 text-xs text-foreground/80">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            {item}
                          </div>
                        ))}
                     </div>
                  </div>

                  <Button 
                    onClick={handleAcquireNode}
                    className="w-full h-16 bg-primary hover:bg-accent text-white font-bold rounded-2xl text-lg gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95"
                  >
                    <Download className="w-6 h-6" />
                    Acquire Asset Node
                  </Button>

                  <div className="mt-8 flex flex-col items-center gap-4">
                    <div className="flex items-center gap-4 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                       <span className="flex items-center gap-1.5"><Box className="w-3.5 h-3.5" /> v{product.version || '1.0.0'}</span>
                       <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {product.developer || 'Teqbasket'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-secondary/20 border border-white/5 rounded-[2.5rem] space-y-6">
                <div className="flex items-center gap-3 text-primary">
                  <Terminal className="w-5 h-5" />
                  <h4 className="text-sm font-bold uppercase tracking-widest">Deploy Instruction</h4>
                </div>
                <div className="bg-background/50 rounded-xl p-5 border border-white/5 relative overflow-hidden group">
                  <pre className="text-[10px] font-mono text-primary/80 leading-relaxed whitespace-pre-wrap">
                    <code>{`$ teq acquire ${id}\n$ syncing mesh...\n$ node_hydrated_successfully`}</code>
                  </pre>
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                  *Acquisition grants access to the core repository node. Instant propagation to your Teqbasket dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Handshake Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline font-bold uppercase tracking-tight">Acquisition Handshake</DialogTitle>
            <DialogDescription className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Initializing Secure Transaction Tunnel</DialogDescription>
          </DialogHeader>
          
          <div className="py-8 space-y-6">
             <div className="p-6 bg-secondary/20 rounded-2xl border border-white/5 space-y-4">
                <div className="flex justify-between items-center text-sm">
                   <span className="text-muted-foreground font-light">Asset Name</span>
                   <span className="font-bold">{product.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                   <span className="text-muted-foreground font-light">Mesh License</span>
                   <span className="text-accent font-bold">Standard_Node</span>
                </div>
                <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                   <span className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Total Liability</span>
                   <span className="text-4xl font-editorial text-white">{product.price}</span>
                </div>
             </div>

             <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
                   <ShieldCheck className="w-5 h-5 text-primary" />
                   <div className="text-[10px] leading-tight">
                      <p className="font-bold text-foreground uppercase">Zero-Trust Verified</p>
                      <p className="text-muted-foreground">Planetary edge encryption active.</p>
                   </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-background border border-white/5 rounded-xl">
                   <CreditCard className="w-5 h-5 text-muted-foreground" />
                   <div className="text-[10px] leading-tight">
                      <p className="font-bold text-foreground uppercase">Payment Mesh</p>
                      <p className="text-muted-foreground">Stored secure wallet nodes.</p>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter>
            <Button 
              onClick={confirmPurchase} 
              disabled={isPurchasing}
              className="w-full h-14 bg-primary hover:bg-accent text-white font-bold rounded-xl gap-3 text-lg transition-all shadow-xl shadow-primary/20"
            >
              {isPurchasing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
              {isPurchasing ? 'Propagating Node...' : 'Initialize Acquisition'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
