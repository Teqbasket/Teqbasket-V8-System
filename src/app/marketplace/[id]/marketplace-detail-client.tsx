'use client';

import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useState, useMemo } from 'react';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ShoppingBag, 
  Star, 
  Download, 
  Code, 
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
  CreditCard,
  AlertCircle,
  RefreshCcw,
  Calendar,
  Share2,
  Info,
  History,
  Activity,
  ExternalLink,
  BookOpen
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from '@/components/ui/separator';

const FALLBACK_PRODUCTS = [
  {
    id: 'v8-core-engine',
    name: "V8 Core Engine",
    price: "$499",
    category: "Web Templates",
    shortDescription: "Ultra-fast Next.js 15 starter optimized for V8 isolates. Features zero-latency hydration.",
    description: "A production-hardened web engine featuring zero-latency hydration and tree-shaken bytecode optimization.",
    version: "1.0.0",
    developer: "Teqbasket Core",
    rating: 5.0,
    sales: 42,
    isFeatured: true,
    isActive: true
  },
  {
    id: 'quantum-analytics',
    name: "Quantum Analytics",
    price: "$299",
    category: "Data Visualization",
    shortDescription: "Real-time telemetry dashboard with 3D projection.",
    description: "Establish a high-fidelity data visualization mesh for your enterprise telemetry.",
    version: "2.1.4",
    developer: "Teqbasket Core",
    rating: 4.8,
    sales: 128,
    isFeatured: false,
    isActive: true
  }
];

export default function MarketplaceDetailClient({ id }: { id: string }) {
  const db = useFirestore();
  const { user } = useUser();
  
  const productRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'marketplace', id);
  }, [db, id]);

  const { data: remoteProduct, isLoading } = useDoc(productRef);
  
  const product = useMemo(() => {
    if (remoteProduct) return remoteProduct;
    return FALLBACK_PRODUCTS.find(p => p.id === id);
  }, [remoteProduct, id]);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  const handleShareNode = async () => {
    if (!product) return;
    const url = typeof window !== 'undefined' ? window.location.href : '';
    
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `Teqbasket Asset: ${product.name}`,
          text: product.shortDescription || `Check out this V8 technical kernel: ${product.name}`,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast({
          title: "URL Synchronized",
          description: "Asset link copied to clipboard mesh.",
        });
      }
    } catch (e) {
      try {
        await navigator.clipboard.writeText(url);
        toast({
          title: "URL Synchronized",
          description: "Asset link copied to clipboard mesh.",
        });
      } catch (clipErr) {
        console.error("Share Handshake Failed:", clipErr);
      }
    }
  };

  const handleFlagPath = () => {
    toast({
      variant: "destructive",
      title: "Path Discrepancy Flagged",
      description: "Technical node has been marked for architectural review.",
    });
  };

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

  const confirmPurchase = () => {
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

    const ordersRef = collection(db, 'orders');
    
    addDoc(ordersRef, orderData)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: ordersRef.path,
          operation: 'create',
          requestResourceData: orderData
        }));
      });

    toast({
      title: "Acquisition Initialized",
      description: "Asset node is being propagated to your repository.",
    });
    
    setTimeout(() => {
      setIsCheckoutOpen(false);
      setIsPurchasing(false);
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.4em]">Propagating_Node_Data...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <Terminal className="w-16 h-16 text-destructive mb-6 opacity-20" />
        <h1 className="text-4xl font-editorial uppercase mb-4">Node_Not_Found</h1>
        <p className="text-muted-foreground max-w-md mb-8">The digital asset registry could not map the requested ID path. Ensure you have seeded the data mesh in the admin panel.</p>
        <Link href="/marketplace">
          <Button variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Return to Marketplace Registry
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-20 lg:pt-32 pb-12">
        {/* Compressed Header Section */}
        <div className="bg-secondary/20 border-y border-white/5 py-8 lg:py-12 mb-8 lg:mb-12">
           <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 lg:gap-10">
                 <div className="max-w-3xl">
                    <div className="flex items-center gap-2 text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-3 lg:mb-4">
                      <Link href="/marketplace" className="hover:text-primary transition-colors shrink-0">Asset_Registry</Link>
                      <ChevronRight className="w-3 h-3 shrink-0" />
                      <span className="text-primary/60 truncate">{product.category}</span>
                    </div>
                    <h1 className="text-2xl lg:text-5xl font-headline font-bold tracking-tight mb-3 leading-tight uppercase break-words">{product.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-2">
                       <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5 text-yellow-500">
                             {[...Array(5)].map((_, i) => <Star key={i} className={cn("w-3 h-3 md:w-4 md:h-4", i < Math.floor(product.rating || 5) ? "fill-current" : "opacity-30")} />)}
                          </div>
                          <span className="text-[10px] md:text-sm font-bold text-muted-foreground">({product.rating || "5.0"})</span>
                       </div>
                       <div className="flex items-center gap-2 text-muted-foreground">
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span className="text-[10px] md:text-sm font-medium">{product.sales || 0} Syncs</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 mt-2 md:mt-0 w-full md:w-auto">
                    <Button onClick={handleAcquireNode} size="lg" className="flex-1 md:flex-none rounded-xl bg-primary hover:bg-accent text-white gap-2 font-bold uppercase text-[8px] md:text-xs tracking-[0.2em] h-12 md:h-14 px-6 md:px-10 shadow-xl shadow-primary/20 transition-all active:scale-95">
                       <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" /> Acquire Node
                    </Button>
                    {product.codecanyonUrl && (
                      <Link href={product.codecanyonUrl} target="_blank" className="flex-1 md:flex-none">
                        <Button variant="outline" size="lg" className="w-full md:w-auto rounded-xl border-orange-500/30 bg-orange-500/5 text-orange-400 hover:bg-orange-500 hover:text-white transition-all gap-2 font-bold uppercase text-[8px] md:text-xs tracking-[0.2em] h-12 md:h-14 px-4 md:px-8">
                           <ExternalLink className="w-4 h-4 md:w-5 md:h-5" /> CodeCanyon
                        </Button>
                      </Link>
                    )}
                 </div>
              </div>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            <div className="lg:col-span-8 space-y-8 lg:space-y-12">
              <div className="relative aspect-video rounded-[1.5rem] md:rounded-[2rem] overflow-hidden border border-white/5 bg-secondary/10 group shadow-2xl">
                <Image 
                  src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/1200/800"} 
                  alt={product.name}
                  fill
                  className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                <div className="absolute inset-0 border-[10px] md:border-[20px] border-white/5 pointer-events-none" />
                
                <div className="absolute top-4 left-4 md:top-8 md:left-8">
                  <Badge className="bg-primary/20 backdrop-blur-2xl text-primary border-primary/20 text-[6px] md:text-[10px] uppercase tracking-[0.3em] font-bold px-3 py-1.5 md:px-4 md:py-2 rounded-full shadow-2xl">
                    V8_KERNEL_QUALIFIED
                  </Badge>
                </div>
              </div>

              <Tabs defaultValue="overview" className="space-y-6 md:space-y-8">
                <div className="w-full overflow-x-auto no-scrollbar">
                  <TabsList className="bg-secondary/30 w-full lg:w-fit justify-start h-10 md:h-12 p-1 rounded-xl border border-white/5 flex-nowrap min-w-max">
                    <TabsTrigger value="overview" className="gap-2 px-4 md:px-8 rounded-lg text-[9px] md:text-xs font-bold uppercase tracking-widest"><Info className="w-3.5 h-3.5" /> Overview</TabsTrigger>
                    <TabsTrigger value="features" className="gap-2 px-4 md:px-8 rounded-lg text-[9px] md:text-xs font-bold uppercase tracking-widest"><Layers className="w-3.5 h-3.5" /> Features</TabsTrigger>
                    <TabsTrigger value="changelog" className="gap-2 px-4 md:px-8 rounded-lg text-[9px] md:text-xs font-bold uppercase tracking-widest"><History className="w-3.5 h-3.5" /> Changelog</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="overview" className="space-y-6 md:space-y-10 animate-in fade-in-50 duration-500 mt-0">
                  <div className="p-6 md:p-10 lg:p-14 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[2rem] space-y-6 md:space-y-10 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                       <Zap className="w-24 h-24 text-primary" />
                    </div>
                    <div className="flex items-center gap-4 text-primary relative z-10">
                      <Zap className="w-5 h-5 md:w-6 md:h-6" />
                      <h2 className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight">Strategic <span className="text-white">Analysis</span></h2>
                    </div>
                    <div 
                      className="text-muted-foreground text-xs md:text-lg lg:text-xl leading-relaxed font-light prose prose-invert max-w-none relative z-10"
                      dangerouslySetInnerHTML={{ __html: product.longDescriptionHtml || `<p>${product.description || product.shortDescription || 'This high-performance technical kernel is architected for elite scalability and zero-trust security integration.'}</p>` }}
                    />
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/5 relative z-10">
                      <div className="space-y-4">
                         <div className="flex items-center gap-2 text-accent">
                            <Activity className="w-4 h-4 md:w-5 md:h-5" />
                            <h4 className="text-[9px] md:text-xs font-bold uppercase tracking-[0.3em]">Performance Matrix</h4>
                         </div>
                         <ul className="space-y-3">
                            {["Low latency hydration", "Bytecode optimization", "Edge-optimized state", "V8 isolate compatibility"].map((item, i) => (
                              <li key={i} className="flex items-center gap-2 text-[10px] md:text-base text-muted-foreground font-light">
                                 <div className="w-1 h-1 rounded-full bg-accent" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                      <div className="space-y-4">
                         <div className="flex items-center gap-2 text-primary">
                            <ShieldCheck className="w-4 h-4 md:w-5 md:h-5" />
                            <h4 className="text-[9px] md:text-xs font-bold uppercase tracking-[0.3em]">Security Protocol</h4>
                         </div>
                         <ul className="space-y-3">
                            {["Zero-trust access", "256-bit encryption", "Dependency audits", "Secure auth handshake"].map((item, i) => (
                              <li key={i} className="flex items-center gap-2 text-[10px] md:text-base text-muted-foreground font-light">
                                 <div className="w-1 h-1 rounded-full bg-primary" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-6 animate-in fade-in-50 duration-500 mt-0">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(product.features || [
                        "Production-Grade V8 Isolate",
                        "High-Concurrency Throughput",
                        "Modular Component Architecture",
                        "Zero-Dependency Runtime",
                        "Integrated Error Telemetry",
                        "Elastic Scaling Logic",
                        "Multi-Region Edge Ready",
                        "Automated Build Tunnels",
                        "Secure API Synchronization",
                        "Dynamic Asset Propagation"
                      ]).map((feature: string, i: number) => (
                        <div key={i} className="flex items-center gap-3 p-4 md:p-6 bg-background border border-white/5 rounded-xl md:rounded-[1.5rem] group hover:border-primary/30 transition-all duration-500">
                           <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-500 shrink-0" />
                           <span className="text-[10px] md:text-base font-medium text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-tight">{feature}</span>
                        </div>
                      ))}
                   </div>
                </TabsContent>

                <TabsContent value="changelog" className="animate-in fade-in-50 duration-500 mt-0">
                  <div className="p-6 md:p-10 bg-secondary/10 border border-white/5 rounded-xl md:rounded-[2rem] shadow-2xl">
                    <h3 className="text-lg md:text-2xl font-headline font-bold mb-4 md:mb-6 flex items-center gap-3 uppercase tracking-tighter">
                      <Terminal className="w-4 h-4 md:w-6 md:h-6 text-primary" /> Propagation_History
                    </h3>
                    <pre className="text-[9px] md:text-sm text-muted-foreground font-mono leading-relaxed bg-black/40 p-4 md:p-8 rounded-lg md:rounded-xl border border-white/5 whitespace-pre-wrap">
                      {product.changelog || `v${product.version || '1.0.0'} - Initial node deployment.\n- Established zero-trust tunnel.\n- Initialized high-speed hydration path.`}
                    </pre>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Compressed Sidebar */}
            <div className="lg:col-span-4 space-y-6 md:space-y-10 sticky top-24 lg:top-32">
              
              <div className="bg-[#050608] border border-primary/20 rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-12 h-12 md:w-16 md:h-16 text-primary" />
                </div>

                <div className="relative z-10">
                  <div className="mb-6">
                    <Badge variant="outline" className="border-accent/30 text-accent font-bold text-[6px] md:text-[8px] uppercase px-3 py-1 rounded-full tracking-[0.2em]">
                      Protocol: STANDARD_LICENSE
                    </Badge>
                  </div>

                  <div className="flex items-baseline gap-2 mb-8 justify-center lg:justify-start">
                     <span className="text-4xl md:text-6xl font-editorial text-white leading-none">{product.price}</span>
                     <span className="text-[7px] md:text-[10px] font-bold text-muted-foreground uppercase tracking-widest">CAD_NODE</span>
                  </div>

                  <div className="space-y-3 mb-8">
                     {[
                       "Lifetime Mesh Updates",
                       "V8 Runtime Compatibility",
                       "6 Months Support",
                       "Core Team Verified"
                     ].map((item, i) => (
                       <div key={i} className="flex items-center gap-3 text-[10px] md:text-sm text-foreground/80">
                         <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                         {item}
                       </div>
                     ))}
                  </div>

                  <Button 
                    onClick={handleAcquireNode}
                    className="w-full h-12 md:h-16 bg-primary hover:bg-accent text-white font-bold rounded-xl md:rounded-[1.5rem] text-xs md:text-lg gap-3 shadow-xl transition-all active:scale-95 uppercase tracking-[0.2em]"
                  >
                    <Download className="w-4 h-4 md:w-6 md:h-6" />
                    Acquire Node
                  </Button>
                </div>
              </div>

              <div className="p-6 md:p-10 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[2rem] space-y-6 md:space-y-8 shadow-xl">
                 <h4 className="text-[9px] md:text-xs font-bold uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                    <Box className="w-4 h-4" /> Registry Telemetry
                 </h4>
                 
                 <div className="space-y-4">
                    {[
                      { label: "Latest Version", value: `v${product.version || "1.0.0"}`, icon: RefreshCcw },
                      { label: "Deployment Node", value: "EDGE", icon: Globe },
                      { label: "Creator Node", value: "CORE", icon: User },
                      { label: "License Path", value: "V8_STD", icon: ShieldCheck }
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between items-center text-[8px] md:text-xs">
                         <div className="flex items-center gap-2 text-muted-foreground">
                            <row.icon className="w-3 h-3" />
                            <span className="uppercase font-bold tracking-[0.15em]">{row.label}</span>
                         </div>
                         <span className="font-mono font-bold text-white uppercase">{row.value}</span>
                      </div>
                    ))}
                 </div>

                 {product.documentationUrl && (
                   <Link href={product.documentationUrl} target="_blank" className="block w-full">
                     <Button variant="outline" className="w-full h-10 md:h-12 rounded-lg gap-2 text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/5">
                        <BookOpen className="w-3.5 h-3.5 text-accent" /> Documentation
                     </Button>
                   </Link>
                 )}

                 <div className="space-y-3">
                    <h4 className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Compatibility</h4>
                    <div className="flex flex-wrap gap-1.5">
                       {(product.compatibility || product.tags || ["Next.js", "V8", "Stripe"]).map((tag: string) => (
                         <Badge key={tag} variant="outline" className="bg-white/5 border-white/10 text-[6px] md:text-[10px] px-2 py-0.5">
                           {tag}
                         </Badge>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="flex gap-3">
                 <Button onClick={handleShareNode} variant="outline" className="flex-1 rounded-xl border-white/5 bg-secondary/10 text-[7px] md:text-[10px] uppercase font-bold tracking-[0.2em] gap-2 h-10 md:h-12">
                    <Share2 className="w-3.5 h-3.5" /> Share
                 </Button>
                 <Button onClick={handleFlagPath} variant="outline" className="flex-1 rounded-xl border-white/5 bg-secondary/10 text-[7px] md:text-[10px] uppercase font-bold tracking-[0.2em] gap-2 h-10 md:h-12 text-destructive/60 hover:text-destructive">
                    <AlertCircle className="w-3.5 h-3.5" /> Flag
                 </Button>
              </div>

            </div>
          </div>
        </div>
      </main>

      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 max-w-[95vw] md:max-w-lg rounded-2xl md:rounded-[3rem] p-6 md:p-12">
          <DialogHeader className="mb-6 md:mb-10">
            <DialogTitle className="text-xl md:text-3xl font-headline font-bold uppercase tracking-tight text-center">Acquisition Handshake</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
             <div className="p-6 md:p-10 bg-secondary/30 rounded-2xl md:rounded-[2rem] border border-white/10 space-y-4 shadow-2xl">
                <div className="flex justify-between items-center text-xs md:text-lg">
                   <span className="text-muted-foreground font-light uppercase tracking-widest">Asset_Node</span>
                   <span className="font-bold truncate ml-4 text-white">{product.name}</span>
                </div>
                <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                   <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground tracking-[0.3em]">Total Liability</span>
                   <span className="text-3xl md:text-5xl font-editorial text-white leading-none">{product.price}</span>
                </div>
             </div>
          </div>

          <DialogFooter className="mt-8 md:mt-12">
            <Button 
              onClick={confirmPurchase} 
              disabled={isPurchasing}
              className="w-full h-14 md:h-20 bg-primary hover:bg-accent text-white font-bold rounded-xl md:rounded-[2rem] gap-3 text-sm md:text-xl transition-all shadow-xl shadow-primary/20 uppercase tracking-[0.2em]"
            >
              {isPurchasing ? <Loader2 className="w-5 h-5 md:w-8 md:h-8 animate-spin" /> : <Zap className="w-5 h-5 md:w-8 md:h-8" />}
              {isPurchasing ? 'Syncing...' : 'Authorize Acquisition'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
