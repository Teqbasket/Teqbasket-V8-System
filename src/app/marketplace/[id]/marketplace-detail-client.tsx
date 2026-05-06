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
    
    // Initiate non-blocking mutation
    addDoc(ordersRef, orderData)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: ordersRef.path,
          operation: 'create',
          requestResourceData: orderData
        }));
      });

    // Optimistic completion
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
      
      <main className="pt-20 md:pt-32 lg:pt-40 pb-20 md:pb-24">
        {/* Breadcrumb & Title Section */}
        <div className="bg-secondary/20 border-y border-white/5 py-8 md:py-12 lg:py-16 mb-8 md:mb-12 lg:mb-16">
           <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 lg:gap-12">
                 <div className="max-w-4xl">
                    <div className="flex items-center gap-2 text-[8px] md:text-[10px] lg:text-xs uppercase font-bold tracking-widest text-muted-foreground mb-4 lg:mb-6">
                      <Link href="/marketplace" className="hover:text-primary transition-colors shrink-0">Asset_Registry</Link>
                      <ChevronRight className="w-3 h-3 shrink-0" />
                      <span className="text-primary/60 truncate">{product.category}</span>
                    </div>
                    <h1 className="text-3xl lg:text-7xl font-headline font-bold tracking-tight mb-4 leading-none uppercase break-words">{product.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 md:gap-8 mt-4 md:mt-6">
                       <div className="flex items-center gap-2 lg:gap-3">
                          <div className="flex items-center gap-0.5 md:gap-1 text-yellow-500">
                             {[...Array(5)].map((_, i) => <Star key={i} className={cn("w-3.5 h-3.5 md:w-5 md:h-5", i < Math.floor(product.rating || 5) ? "fill-current" : "opacity-30")} />)}
                          </div>
                          <span className="text-[10px] md:text-base lg:text-lg font-bold text-muted-foreground">({product.rating || "5.0"})</span>
                       </div>
                       <div className="flex items-center gap-2 md:gap-3 text-muted-foreground">
                          <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
                          <span className="text-[10px] md:text-base lg:text-lg font-medium">{product.sales || 0} Successful_Syncs</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 md:gap-6 mt-4 md:mt-0 w-full md:w-auto">
                    <Button onClick={handleAcquireNode} size="lg" className="flex-1 md:flex-none rounded-xl lg:rounded-2xl bg-primary hover:bg-accent text-white gap-3 font-bold uppercase text-[9px] md:text-xs lg:text-sm tracking-[0.2em] h-12 md:h-16 lg:h-20 px-8 md:px-12 lg:px-16 shadow-2xl shadow-primary/20 transition-all active:scale-95">
                       <ShoppingBag className="w-5 h-5 md:w-6 md:h-6" /> Acquire Node
                    </Button>
                    {product.codecanyonUrl && (
                      <Link href={product.codecanyonUrl} target="_blank" className="flex-1 md:flex-none">
                        <Button variant="outline" size="lg" className="w-full md:w-auto rounded-xl lg:rounded-2xl border-orange-500/30 bg-orange-500/5 text-orange-400 hover:bg-orange-500 hover:text-white transition-all gap-3 font-bold uppercase text-[9px] md:text-xs lg:text-sm tracking-[0.2em] h-12 md:h-16 lg:h-20 px-6 md:px-10 lg:px-12">
                           <ExternalLink className="w-5 h-5 md:w-6 md:h-6" /> CodeCanyon
                        </Button>
                      </Link>
                    )}
                 </div>
              </div>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            
            {/* Main Content Node */}
            <div className="lg:col-span-8 space-y-10 md:space-y-16 lg:space-y-20">
              <div className="relative aspect-video lg:aspect-[16/9] rounded-[1.5rem] md:rounded-[3rem] lg:rounded-[4rem] overflow-hidden border border-white/5 bg-secondary/10 group shadow-2xl">
                <Image 
                  src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/1200/800"} 
                  alt={product.name}
                  fill
                  className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                <div className="absolute inset-0 border-[12px] md:border-[24px] lg:border-[32px] border-white/5 pointer-events-none" />
                
                <div className="absolute top-6 left-6 md:top-12 md:left-12">
                  <Badge className="bg-primary/20 backdrop-blur-2xl text-primary border-primary/20 text-[8px] md:text-xs lg:text-sm uppercase tracking-[0.3em] font-bold px-4 py-2 lg:px-6 lg:py-3 rounded-full shadow-2xl">
                    V8_KERNEL_QUALIFIED
                  </Badge>
                </div>
              </div>

              <Tabs defaultValue="overview" className="space-y-8 md:space-y-12 lg:space-y-16">
                <div className="w-full overflow-x-auto no-scrollbar">
                  <TabsList className="bg-secondary/30 w-full lg:w-fit justify-start h-12 md:h-16 lg:h-20 p-1.5 lg:p-2 rounded-xl md:rounded-2xl lg:rounded-[2rem] border border-white/5 flex-nowrap min-w-max shadow-xl">
                    <TabsTrigger value="overview" className="gap-3 px-6 md:px-10 lg:px-12 rounded-lg md:rounded-xl lg:rounded-[1.5rem] text-[10px] md:text-sm lg:text-base font-bold uppercase tracking-widest"><Info className="w-4 h-4 md:w-5 md:h-5" /> Overview</TabsTrigger>
                    <TabsTrigger value="features" className="gap-3 px-6 md:px-10 lg:px-12 rounded-lg md:rounded-xl lg:rounded-[1.5rem] text-[10px] md:text-sm lg:text-base font-bold uppercase tracking-widest"><Layers className="w-4 h-4 md:w-5 md:h-5" /> Features</TabsTrigger>
                    <TabsTrigger value="changelog" className="gap-3 px-6 md:px-10 lg:px-12 rounded-lg md:rounded-xl lg:rounded-[1.5rem] text-[10px] md:text-sm lg:text-base font-bold uppercase tracking-widest"><History className="w-4 h-4 md:w-5 md:h-5" /> Changelog</TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="overview" className="space-y-8 md:space-y-12 lg:space-y-16 animate-in fade-in-50 duration-500 mt-0">
                  <div className="p-6 md:p-12 lg:p-20 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[3rem] lg:rounded-[4rem] space-y-8 md:space-y-12 lg:space-y-16 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                       <Zap className="w-40 h-40 text-primary" />
                    </div>
                    <div className="flex items-center gap-5 lg:gap-8 text-primary relative z-10">
                      <Zap className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10" />
                      <h2 className="text-2xl md:text-4xl lg:text-5xl font-headline font-bold uppercase tracking-tight">Strategic <span className="text-white">Analysis</span></h2>
                    </div>
                    <div 
                      className="text-muted-foreground text-sm md:text-xl lg:text-2xl leading-relaxed font-light prose prose-invert max-w-none relative z-10"
                      dangerouslySetInnerHTML={{ __html: product.longDescriptionHtml || `<p>${product.description || product.shortDescription || 'This high-performance technical kernel is architected for elite scalability and zero-trust security integration.'}</p>` }}
                    />
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-12 pt-6 md:pt-10 border-t border-white/5 relative z-10">
                      <div className="space-y-4 md:space-y-6">
                         <div className="flex items-center gap-3 lg:gap-4 text-accent">
                            <Activity className="w-5 h-5 lg:w-7 lg:h-7" />
                            <h4 className="text-xs lg:text-sm font-bold uppercase tracking-[0.3em]">Performance Matrix</h4>
                         </div>
                         <ul className="space-y-4 md:space-y-6">
                            {["Ultra-low latency hydration", "Tree-shaken bytecode optimization", "Edge-optimized state mesh", "V8 isolate compatibility"].map((item, i) => (
                              <li key={i} className="flex items-center gap-3 lg:gap-4 text-[11px] md:text-base lg:text-lg text-muted-foreground font-light">
                                 <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-accent" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                      <div className="space-y-4 md:space-y-6">
                         <div className="flex items-center gap-3 lg:gap-4 text-primary">
                            <ShieldCheck className="w-5 h-5 lg:w-7 lg:h-7" />
                            <h4 className="text-xs lg:text-sm font-bold uppercase tracking-[0.3em]">Security Protocol</h4>
                         </div>
                         <ul className="space-y-4 md:space-y-6">
                            {["Zero-trust access kernels", "256-bit mesh encryption", "Verified dependency audits", "Secure auth handshake"].map((item, i) => (
                              <li key={i} className="flex items-center gap-3 lg:gap-4 text-[11px] md:text-base lg:text-lg text-muted-foreground font-light">
                                 <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-primary" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-10 animate-in fade-in-50 duration-500 mt-0">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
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
                        <div key={i} className="flex items-center gap-4 lg:gap-6 p-5 lg:p-8 bg-background border border-white/5 rounded-xl md:rounded-[2rem] lg:rounded-[2.5rem] group hover:border-primary/30 hover:bg-primary/[0.02] transition-all duration-500 shadow-xl">
                           <CheckCircle2 className="w-5 h-5 lg:w-7 lg:h-7 text-green-500 shrink-0" />
                           <span className="text-[11px] md:text-base lg:text-xl font-medium text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-tight">{feature}</span>
                        </div>
                      ))}
                   </div>
                </TabsContent>

                <TabsContent value="changelog" className="animate-in fade-in-50 duration-500 mt-0">
                  <div className="p-8 lg:p-16 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[3rem] lg:rounded-[4rem] shadow-2xl">
                    <h3 className="text-xl lg:text-3xl font-headline font-bold mb-6 lg:mb-10 flex items-center gap-4 uppercase tracking-tighter">
                      <Terminal className="w-5 h-5 lg:w-8 lg:h-8 text-primary" /> Propagation_History
                    </h3>
                    <pre className="text-[10px] md:text-sm lg:text-base text-muted-foreground font-mono leading-relaxed bg-black/40 p-6 lg:p-10 rounded-xl md:rounded-2xl border border-white/5 whitespace-pre-wrap shadow-inner">
                      {product.changelog || `v${product.version || '1.0.0'} - Initial node deployment in the V8 mesh.\n- Established zero-trust auth tunnel.\n- Initialized high-speed hydration path.\n- Unified technical kernel across all planetary regions.`}
                    </pre>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Tech DNA Grid */}
              <div className="pt-12 md:pt-20 border-t border-white/5">
                <h3 className="text-xl lg:text-3xl font-headline font-bold mb-10 lg:mb-14 uppercase tracking-[0.2em] text-center lg:text-left">Technical DNA</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-8">
                  {[
                    { label: "Architecture", value: "Next.js 15 / V8", icon: Code },
                    { label: "Registry", value: "Firebase Mesh", icon: Database },
                    { label: "Protocol", value: "gRPC / HTTPS", icon: Globe },
                    { label: "Optimization", value: "Tree-Shaken", icon: Zap }
                  ].map((spec, i) => (
                    <div key={i} className="p-6 lg:p-10 bg-secondary/10 border border-white/5 rounded-2xl lg:rounded-[2.5rem] flex flex-col items-center text-center gap-5 lg:gap-8 group hover:bg-primary/5 hover:border-primary/40 transition-all duration-500 shadow-xl">
                       <div className="p-3 lg:p-5 bg-background border border-white/10 rounded-xl lg:rounded-[1.5rem] group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                         <spec.icon className="w-6 h-6 lg:w-10 lg:h-10 text-primary" />
                       </div>
                       <div>
                         <p className="text-[7px] lg:text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-2 lg:mb-3">Node_{spec.label}</p>
                         <p className="text-[10px] lg:text-sm font-mono font-bold text-white uppercase">{spec.value}</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Node */}
            <div className="lg:col-span-4 space-y-8 md:space-y-12 sticky top-24 lg:top-32 pb-12 lg:pb-0">
              
              {/* Pricing Card */}
              <div className="bg-[#050608] border border-primary/20 rounded-[1.5rem] md:rounded-[3rem] p-8 md:p-10 lg:p-12 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 lg:p-10 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                  <ShoppingBag className="w-16 h-16 lg:w-24 lg:h-24 text-primary" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8 lg:mb-10">
                    <Badge variant="outline" className="border-accent/30 text-accent font-bold text-[7px] lg:text-[10px] uppercase px-3 py-1.5 lg:px-4 lg:py-2 rounded-full tracking-[0.2em]">
                      Protocol: STANDARD_LICENSE
                    </Badge>
                  </div>

                  <div className="flex items-baseline gap-3 mb-10 lg:mb-14 justify-center lg:justify-start">
                     <span className="text-5xl lg:text-8xl font-editorial text-white leading-none">{product.price}</span>
                     <span className="text-[9px] lg:text-sm font-bold text-muted-foreground uppercase tracking-widest">CAD_NODE</span>
                  </div>

                  <div className="space-y-4 lg:space-y-6 mb-10 md:mb-14">
                     <div className="space-y-3 lg:space-y-5">
                        {[
                          "Lifetime Mesh Updates",
                          "V8 Runtime Compatibility",
                          "6 Months Neural Support",
                          "Quality Verified by Core Team"
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3 lg:gap-4 text-[11px] lg:text-base text-foreground/80">
                            <CheckCircle2 className="w-4 h-4 lg:w-6 lg:h-6 text-green-500" />
                            {item}
                          </div>
                        ))}
                     </div>
                  </div>

                  <Button 
                    onClick={handleAcquireNode}
                    className="w-full h-16 lg:h-24 bg-primary hover:bg-accent text-white font-bold rounded-xl lg:rounded-[2rem] text-base lg:text-2xl gap-4 shadow-[0_0_50px_rgba(20, 102, 204, 0.3)] transition-all active:scale-95 uppercase tracking-[0.2em]"
                  >
                    <Download className="w-6 h-6 lg:w-8 lg:h-8" />
                    Acquire Node
                  </Button>
                  
                  <p className="text-[7px] lg:text-[11px] text-center text-muted-foreground uppercase tracking-[0.15em] mt-6 lg:mt-8 leading-relaxed opacity-50 font-bold">
                    *Acquisition includes a verified Standard Mesh License for individual production use.
                  </p>
                </div>
              </div>

              {/* Registry Telemetry */}
              <div className="p-8 lg:p-12 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[3rem] space-y-8 lg:space-y-10 shadow-xl">
                 <h4 className="text-[10px] lg:text-base font-bold uppercase tracking-[0.3em] text-primary flex items-center gap-3">
                    <Box className="w-4 h-4 lg:w-6 lg:h-6" /> Registry Telemetry
                 </h4>
                 
                 <div className="space-y-5 lg:space-y-8">
                    {[
                      { label: "Latest Version", value: `v${product.version || "1.0.0"}`, icon: RefreshCcw },
                      { label: "Deployment Node", value: "PLANETARY_EDGE", icon: Globe },
                      { label: "Creator Node", value: product.developer || "TEQBASKET_CORE", icon: User },
                      { label: "Published Date", value: "MAY_2024", icon: Calendar },
                      { label: "Category", value: product.category || "UNIFIED_UI", icon: Layers },
                      { label: "License Path", value: "STANDARD_V8", icon: ShieldCheck }
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between items-center text-[9px] lg:text-sm">
                         <div className="flex items-center gap-3 text-muted-foreground">
                            <row.icon className="w-3.5 h-3.5 lg:w-5 lg:h-5" />
                            <span className="uppercase font-bold tracking-[0.15em]">{row.label}</span>
                         </div>
                         <span className="font-mono font-bold text-white uppercase text-right ml-4">{row.value}</span>
                      </div>
                    ))}
                 </div>

                 <Separator className="bg-white/5" />

                 {product.documentationUrl && (
                   <Link href={product.documentationUrl} target="_blank" className="block w-full">
                     <Button variant="outline" className="w-full h-12 lg:h-16 rounded-xl lg:rounded-2xl border-white/10 gap-3 text-[9px] lg:text-xs font-bold uppercase tracking-[0.2em] hover:bg-white/5 shadow-lg">
                        <BookOpen className="w-4 h-4 lg:w-6 lg:h-6 text-accent" /> Setup Documentation
                     </Button>
                   </Link>
                 )}

                 <div className="space-y-4 lg:space-y-6">
                    <h4 className="text-[9px] lg:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Mesh Compatibility</h4>
                    <div className="flex flex-wrap gap-2 lg:gap-3">
                       {(product.compatibility || product.tags || ["Next.js", "V8", "Firebase", "Stripe"]).map((tag: string) => (
                         <Badge key={tag} variant="outline" className="bg-white/5 border-white/10 text-[7px] lg:text-xs px-3 py-1 hover:bg-primary/20 transition-colors cursor-default">
                           {tag}
                         </Badge>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="flex gap-4 lg:gap-6 pb-8 md:pb-0">
                 <Button 
                   onClick={handleShareNode}
                   variant="outline" 
                   className="flex-1 rounded-xl lg:rounded-2xl border-white/5 bg-secondary/10 text-[8px] lg:text-xs uppercase font-bold tracking-[0.2em] gap-3 h-12 lg:h-16 shadow-xl"
                 >
                    <Share2 className="w-4 h-4 lg:w-6 lg:h-6" /> Share Node
                 </Button>
                 <Button 
                   onClick={handleFlagPath}
                   variant="outline" 
                   className="flex-1 rounded-xl lg:rounded-2xl border-white/5 bg-secondary/10 text-[8px] lg:text-xs uppercase font-bold tracking-[0.2em] gap-3 h-12 lg:h-16 text-destructive/60 hover:text-destructive transition-colors shadow-xl"
                 >
                    <AlertCircle className="w-4 h-4 lg:w-6 lg:h-6" /> Flag Path
                 </Button>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Acquisition Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-3xl border-white/10 max-w-[90vw] md:max-w-xl lg:max-w-2xl rounded-2xl md:rounded-[3rem] lg:rounded-[4rem] p-8 lg:p-16">
          <DialogHeader className="mb-8 lg:mb-12">
            <DialogTitle className="text-2xl lg:text-5xl font-headline font-bold uppercase tracking-tight text-center">Acquisition Handshake</DialogTitle>
            <DialogDescription className="text-[10px] lg:text-sm uppercase tracking-[0.3em] font-bold text-muted-foreground text-center mt-2">Initializing Secure Transaction Tunnel</DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-6 lg:space-y-10">
             <div className="p-6 lg:p-12 bg-secondary/30 rounded-[2rem] lg:rounded-[3rem] border border-white/10 space-y-6 lg:space-y-8 shadow-2xl">
                <div className="flex justify-between items-center text-sm lg:text-xl">
                   <span className="text-muted-foreground font-light uppercase tracking-widest">Asset_Node</span>
                   <span className="font-bold truncate ml-8 text-white">{product.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm lg:text-xl">
                   <span className="text-muted-foreground font-light uppercase tracking-widest">Mesh_Protocol</span>
                   <span className="text-accent font-bold">Standard_Node_v4</span>
                </div>
                <div className="pt-6 lg:pt-10 border-t border-white/10 flex justify-between items-end">
                   <span className="text-[10px] lg:text-sm uppercase font-bold text-muted-foreground tracking-[0.3em]">Total Liability</span>
                   <span className="text-4xl lg:text-7xl font-editorial text-white leading-none">{product.price}</span>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                <div className="flex items-center gap-4 lg:gap-6 p-5 lg:p-8 bg-primary/5 border border-primary/20 rounded-2xl lg:rounded-[2.5rem]">
                   <ShieldCheck className="w-6 h-6 lg:w-10 lg:h-10 text-primary" />
                   <div className="text-[9px] lg:text-xs leading-tight">
                      <p className="font-bold text-foreground uppercase tracking-widest mb-1">Zero-Trust Verified</p>
                      <p className="text-muted-foreground">Planetary edge encryption active.</p>
                   </div>
                </div>
                <div className="flex items-center gap-4 lg:gap-6 p-5 lg:p-8 bg-background border border-white/10 rounded-2xl lg:rounded-[2.5rem]">
                   <CreditCard className="w-6 h-6 lg:w-10 lg:h-10 text-muted-foreground" />
                   <div className="text-[9px] lg:text-xs leading-tight">
                      <p className="font-bold text-foreground uppercase tracking-widest mb-1">Payment Mesh</p>
                      <p className="text-muted-foreground">Stored secure wallet nodes.</p>
                   </div>
                </div>
             </div>
          </div>

          <DialogFooter className="mt-10 lg:mt-16">
            <Button 
              onClick={confirmPurchase} 
              disabled={isPurchasing}
              className="w-full h-16 lg:h-24 bg-primary hover:bg-accent text-white font-bold rounded-[1.5rem] lg:rounded-[2.5rem] gap-4 text-lg lg:text-3xl transition-all shadow-2xl shadow-primary/30 uppercase tracking-[0.2em]"
            >
              {isPurchasing ? <Loader2 className="w-6 h-6 lg:w-10 lg:h-10 animate-spin" /> : <Zap className="w-6 h-6 lg:w-10 lg:h-10" />}
              {isPurchasing ? 'Propagating Node...' : 'Initialize Acquisition'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
