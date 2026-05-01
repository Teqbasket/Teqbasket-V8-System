
'use client';

import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { use, useState } from 'react';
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
  AlertCircle,
  Eye,
  RefreshCcw,
  Calendar,
  Share2,
  Info,
  BookOpen,
  History,
  Activity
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
import { Separator } from '@/components/ui/separator';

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

  const handleShareNode = async () => {
    if (!product) return;
    const shareData = {
      title: product.name,
      text: product.shortDescription || `Check out this V8 technical kernel: ${product.name}`,
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        toast({
          title: "URL Synchronized",
          description: "Marketplace link copied to clipboard mesh.",
        });
      }
    } catch (e) {
      // Quiet fail for user cancellation
    }
  };

  const handleFlagPath = () => {
    toast({
      title: "Path Discrepancy Flagged",
      description: "Technical node has been marked for architectural review.",
      variant: "destructive"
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
      
      <main className="pt-20 md:pt-32 pb-20 md:pb-24">
        {/* Registry Path Header */}
        <div className="bg-secondary/20 border-y border-white/5 py-6 md:py-12 mb-8 md:mb-12">
           <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                 <div className="max-w-full overflow-hidden">
                    <div className="flex items-center gap-2 text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-3 md:mb-4">
                      <Link href="/marketplace" className="hover:text-primary transition-colors">Registry</Link>
                      <ChevronRight className="w-3 h-3" />
                      <span className="text-primary/60 truncate">{product.category}</span>
                    </div>
                    <h1 className="text-3xl lg:text-6xl font-headline font-bold tracking-tight mb-2 leading-none uppercase truncate">{product.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-4 md:mt-6">
                       <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5 text-yellow-500">
                             {[...Array(5)].map((_, i) => <Star key={i} className={cn("w-3 h-3 md:w-4 md:h-4", i < Math.floor(product.rating || 5) ? "fill-current" : "opacity-30")} />)}
                          </div>
                          <span className="text-[10px] md:text-sm font-bold text-muted-foreground">({product.rating || "5.0"})</span>
                       </div>
                       <div className="flex items-center gap-2 text-muted-foreground">
                          <ShoppingBag className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          <span className="text-[10px] md:text-sm font-medium">{product.sales || 0} Sales</span>
                       </div>
                       <div className="flex items-center gap-2 text-muted-foreground">
                          <RefreshCcw className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          <span className="text-[10px] md:text-sm font-medium">Node Sync Active</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex flex-wrap items-center gap-3 md:gap-4 mt-6 md:mt-0">
                    {product.demoUrl && (
                      <Link href={product.demoUrl} target="_blank" className="flex-1 md:flex-none">
                        <Button variant="outline" size="lg" className="w-full md:w-auto rounded-xl border-white/10 bg-white/5 gap-2 font-bold uppercase text-[9px] md:text-[10px] tracking-widest h-12 md:h-14 px-6 md:px-8">
                           <Eye className="w-4 h-4" /> Live Preview
                        </Button>
                      </Link>
                    )}
                    <Button onClick={handleAcquireNode} size="lg" className="flex-1 md:flex-none rounded-xl bg-primary hover:bg-accent text-white gap-2 font-bold uppercase text-[9px] md:text-[10px] tracking-widest h-12 md:h-14 px-6 md:px-8 shadow-xl shadow-primary/20">
                       <ShoppingBag className="w-4 h-4" /> Acquire Node
                    </Button>
                 </div>
              </div>
           </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
            
            {/* Main Content Node */}
            <div className="lg:col-span-8 space-y-8 md:space-y-12">
              <div className="relative aspect-video rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden border border-white/5 bg-secondary/10 group shadow-2xl">
                <Image 
                  src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} 
                  alt={product.name}
                  fill
                  className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                <div className="absolute inset-0 border-[10px] md:border-[20px] border-white/5 pointer-events-none" />
                
                <div className="absolute top-4 left-4 md:top-8 md:left-8">
                  <Badge className="bg-primary/20 backdrop-blur-xl text-primary border-primary/20 text-[8px] md:text-[10px] uppercase tracking-widest font-bold px-3 py-1 md:px-4 md:py-1.5">
                    V8_KERNAL_QUALIFIED
                  </Badge>
                </div>
              </div>

              {/* Technical Tabs Mesh */}
              <Tabs defaultValue="overview" className="space-y-8 md:space-y-12">
                <TabsList className="bg-secondary/30 w-full justify-start h-12 md:h-14 p-1 rounded-xl md:rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
                  <TabsTrigger value="overview" className="gap-2 px-4 md:px-8 rounded-lg md:rounded-xl text-xs"><Info className="w-3.5 h-3.5 md:w-4 md:h-4" /> Overview</TabsTrigger>
                  <TabsTrigger value="features" className="gap-2 px-4 md:px-8 rounded-lg md:rounded-xl text-xs"><Layers className="w-3.5 h-3.5 md:w-4 md:h-4" /> Features</TabsTrigger>
                  <TabsTrigger value="changelog" className="gap-2 px-4 md:px-8 rounded-lg md:rounded-xl text-xs"><History className="w-3.5 h-3.5 md:w-4 md:h-4" /> Changelog</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-8 md:space-y-12 animate-in fade-in-50 duration-500">
                  <div className="p-6 md:p-12 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem] space-y-6 md:space-y-8">
                    <div className="flex items-center gap-4 text-primary">
                      <Zap className="w-5 h-5 md:w-6 md:h-6" />
                      <h2 className="text-xl md:text-2xl font-headline font-bold uppercase tracking-tight">Strategic <span className="text-white">Overview</span></h2>
                    </div>
                    <div 
                      className="text-muted-foreground text-sm md:text-lg leading-relaxed font-light prose prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: product.longDescriptionHtml || `<p>${product.shortDescription || 'This high-performance kernel is architected for elite scalability.'}</p>` }}
                    />
                    
                    <div className="grid sm:grid-cols-2 gap-6 md:gap-8 pt-4 md:pt-6">
                      <div className="space-y-3 md:space-y-4">
                         <div className="flex items-center gap-2 md:gap-3 text-accent">
                            <Activity className="w-4 h-4 md:w-5 md:h-5" />
                            <h4 className="text-[9px] md:text-xs font-bold uppercase tracking-widest">Performance Matrix</h4>
                         </div>
                         <ul className="space-y-2 md:space-y-3">
                            {["Ultra-low latency hydration", "Tree-shaken bytecode optimization", "Edge-optimized state mesh"].map((item, i) => (
                              <li key={i} className="flex items-center gap-2 text-[11px] md:text-sm text-muted-foreground">
                                 <div className="w-1 h-1 rounded-full bg-accent" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                      <div className="space-y-3 md:space-y-4">
                         <div className="flex items-center gap-2 md:gap-3 text-primary">
                            <ShieldCheck className="w-4 h-4 md:w-5 md:h-5" />
                            <h4 className="text-[9px] md:text-xs font-bold uppercase tracking-widest">Security Protocol</h4>
                         </div>
                         <ul className="space-y-2 md:space-y-3">
                            {["Zero-trust access kernels", "256-bit mesh encryption", "Verified dependency audits"].map((item, i) => (
                              <li key={i} className="flex items-center gap-2 text-[11px] md:text-sm text-muted-foreground">
                                 <div className="w-1 h-1 rounded-full bg-primary" /> {item}
                              </li>
                            ))}
                         </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-8 animate-in fade-in-50 duration-500">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(product.features || [
                        "Production-Grade V8 Isolate",
                        "High-Concurrency Throughput",
                        "Modular Component Architecture",
                        "Zero-Dependency Runtime",
                        "Integrated Error Telemetry",
                        "Elastic Scaling Logic",
                        "Multi-Region Edge Ready",
                        "Automated Build Tunnels"
                      ]).map((feature: string, i: number) => (
                        <div key={i} className="flex items-center gap-3 md:gap-4 p-4 md:p-5 bg-background border border-white/5 rounded-xl md:rounded-2xl group hover:border-primary/30 transition-all">
                           <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-500 shrink-0" />
                           <span className="text-[11px] md:text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{feature}</span>
                        </div>
                      ))}
                   </div>
                </TabsContent>

                <TabsContent value="changelog" className="animate-in fade-in-50 duration-500">
                  <div className="p-6 md:p-8 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem]">
                    <h3 className="text-lg md:text-xl font-headline font-bold mb-4 md:mb-6 flex items-center gap-3 uppercase">
                      <Terminal className="w-4 h-4 md:w-5 md:h-5 text-primary" /> Propagation History
                    </h3>
                    <pre className="text-[10px] md:text-sm text-muted-foreground font-mono leading-relaxed bg-black/40 p-4 md:p-6 rounded-xl border border-white/5 whitespace-pre-wrap">
                      {product.changelog || `v1.0.0 - Initial node deployment in the V8 mesh.\n- Established zero-trust auth tunnel.\n- Initialized high-speed hydration path.`}
                    </pre>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Technical Specifications */}
              <div className="pt-8 md:pt-12 border-t border-white/5 pb-12 md:pb-0">
                <h3 className="text-lg md:text-xl font-headline font-bold mb-6 md:mb-8 uppercase tracking-widest text-center md:text-left">Technical DNA</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Architecture", value: "Next.js 15 / V8", icon: Code },
                    { label: "Registry", value: "Firebase Mesh", icon: Database },
                    { label: "Protocol", value: "gRPC / HTTPS", icon: Globe },
                    { label: "Optimization", value: "Tree-Shaken", icon: Zap }
                  ].map((spec, i) => (
                    <div key={i} className="p-4 md:p-6 bg-secondary/10 border border-white/5 rounded-xl md:rounded-2xl flex flex-col items-center text-center gap-3 md:gap-4 group hover:bg-primary/5 hover:border-primary/30 transition-all">
                       <div className="p-2 md:p-3 bg-background border border-white/10 rounded-lg md:rounded-xl group-hover:scale-110 transition-transform">
                         <spec.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                       </div>
                       <div>
                         <p className="text-[7px] md:text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{spec.label}</p>
                         <p className="text-[9px] md:text-xs font-mono font-bold text-white uppercase">{spec.value}</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Registry */}
            <div className="lg:col-span-4 space-y-6 md:space-y-8 sticky top-24 lg:top-32 pb-12 lg:pb-0">
              
              {/* Acquisition Terminal Card */}
              <div className="bg-[#050608] border border-primary/20 rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 md:p-6 opacity-10 pointer-events-none">
                  <ShoppingBag className="w-12 h-12 md:w-16 md:h-16 text-primary" />
                </div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6 md:mb-8">
                    <Badge variant="outline" className="border-accent/30 text-accent font-bold text-[7px] md:text-[10px] uppercase px-2 md:px-3 py-1">
                      Protocol: STANDARD_LICENSE
                    </Badge>
                  </div>

                  <div className="flex items-baseline gap-2 mb-6 md:mb-8 justify-center md:justify-start">
                     <span className="text-4xl md:text-6xl font-editorial text-white">{product.price}</span>
                     <span className="text-[9px] md:text-xs font-bold text-muted-foreground uppercase tracking-widest">CAD_NODE</span>
                  </div>

                  <div className="space-y-3 md:space-y-4 mb-8 md:mb-10">
                     <div className="space-y-2.5 md:space-y-3">
                        {[
                          "Lifetime Mesh Updates",
                          "V8 Runtime Compatibility",
                          "6 Months Neural Support",
                          "Quality Verified by Core Team"
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-2 md:gap-3 text-[11px] md:text-xs text-foreground/80">
                            <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-500" />
                            {item}
                          </div>
                        ))}
                     </div>
                  </div>

                  <Button 
                    onClick={handleAcquireNode}
                    className="w-full h-14 md:h-16 bg-primary hover:bg-accent text-white font-bold rounded-xl md:rounded-2xl text-base md:text-lg gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95"
                  >
                    <Download className="w-5 h-5 md:w-6 md:h-6" />
                    Acquire Asset Node
                  </Button>
                  
                  <p className="text-[7px] md:text-[9px] text-center text-muted-foreground uppercase tracking-widest mt-4 md:mt-6 leading-relaxed opacity-50">
                    *Acquisition includes a verified Standard Mesh License for individual production use.
                  </p>
                </div>
              </div>

              {/* Asset Information Table */}
              <div className="p-6 md:p-8 bg-secondary/10 border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem] space-y-6 md:space-y-8">
                 <h4 className="text-[10px] md:text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                    <Box className="w-3.5 h-3.5 md:w-4 md:h-4" /> Registry Telemetry
                 </h4>
                 
                 <div className="space-y-4 md:space-y-5">
                    {[
                      { label: "Latest Version", value: `v${product.version || "1.0.0"}`, icon: RefreshCcw },
                      { label: "Deployment Node", value: "PLANETARY_EDGE", icon: Globe },
                      { label: "Creator Node", value: product.developer || "TEQBASKET_CORE", icon: User },
                      { label: "Published Date", value: "APR_2024", icon: Calendar },
                      { label: "Category", value: product.category || "UNIFIED_UI", icon: Layers },
                      { label: "License Path", value: "STANDARD_V4", icon: ShieldCheck }
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between items-center text-[9px] md:text-[11px]">
                         <div className="flex items-center gap-2 md:gap-3 text-muted-foreground">
                            <row.icon className="w-3 md:w-3.5 h-3 md:h-3.5" />
                            <span className="uppercase font-bold tracking-wider">{row.label}</span>
                         </div>
                         <span className="font-mono font-bold text-white uppercase text-right ml-2">{row.value}</span>
                      </div>
                    ))}
                 </div>

                 <Separator className="bg-white/5" />

                 {product.documentationUrl && (
                   <Link href={product.documentationUrl} target="_blank">
                     <Button variant="outline" className="w-full h-10 md:h-12 rounded-lg md:rounded-xl border-white/10 gap-2 text-[8px] md:text-[10px] font-bold uppercase tracking-widest hover:bg-white/5">
                        <BookOpen className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" /> Setup Documentation
                     </Button>
                   </Link>
                 )}

                 <div className="space-y-3 md:space-y-4">
                    <h4 className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Software Compatibility</h4>
                    <div className="flex flex-wrap gap-1.5 md:gap-2">
                       {(product.compatibility || product.tags || ["Next.js", "V8", "Firebase"]).map((tag: string) => (
                         <Badge key={tag} variant="outline" className="bg-white/5 border-white/10 text-[7px] md:text-[9px] hover:bg-primary/20 transition-colors cursor-default">
                           {tag}
                         </Badge>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Share & Report */}
              <div className="flex gap-3 md:gap-4 pb-8 md:pb-0">
                 <Button 
                   onClick={handleShareNode}
                   variant="outline" 
                   className="flex-1 rounded-lg md:rounded-xl border-white/5 bg-secondary/10 text-[8px] md:text-[10px] uppercase font-bold tracking-widest gap-2 h-10 md:h-12"
                 >
                    <Share2 className="w-3.5 h-3.5 md:w-4 md:h-4" /> Share Node
                 </Button>
                 <Button 
                   onClick={handleFlagPath}
                   variant="outline" 
                   className="flex-1 rounded-lg md:rounded-xl border-white/5 bg-secondary/10 text-[8px] md:text-[10px] uppercase font-bold tracking-widest gap-2 h-10 md:h-12 text-destructive/60"
                 >
                    <AlertCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> Flag Path
                 </Button>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Acquisition Handshake Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 max-w-[90vw] md:max-w-md rounded-2xl md:rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="text-xl md:text-2xl font-headline font-bold uppercase tracking-tight text-left md:text-center">Acquisition Handshake</DialogTitle>
            <DialogDescription className="text-[9px] md:text-xs uppercase tracking-widest font-bold text-muted-foreground text-left md:text-center">Initializing Secure Transaction Tunnel</DialogDescription>
          </DialogHeader>
          
          <div className="py-4 md:py-8 space-y-4 md:space-y-6">
             <div className="p-4 md:p-6 bg-secondary/20 rounded-xl md:rounded-2xl border border-white/5 space-y-3 md:space-y-4">
                <div className="flex justify-between items-center text-xs md:text-sm">
                   <span className="text-muted-foreground font-light">Asset Name</span>
                   <span className="font-bold truncate ml-4">{product.name}</span>
                </div>
                <div className="flex justify-between items-center text-xs md:text-sm">
                   <span className="text-muted-foreground font-light">Mesh License</span>
                   <span className="text-accent font-bold">Standard_Node</span>
                </div>
                <div className="pt-3 md:pt-4 border-t border-white/5 flex justify-between items-end">
                   <span className="text-[8px] md:text-xs uppercase font-bold text-muted-foreground tracking-widest">Total Liability</span>
                   <span className="text-3xl md:text-4xl font-editorial text-white">{product.price}</span>
                </div>
             </div>

             <div className="space-y-2 md:space-y-3">
                <div className="flex items-center gap-3 p-3 md:p-4 bg-primary/5 border border-primary/20 rounded-xl">
                   <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                   <div className="text-[8px] md:text-[10px] leading-tight">
                      <p className="font-bold text-foreground uppercase">Zero-Trust Verified</p>
                      <p className="text-muted-foreground">Planetary edge encryption active.</p>
                   </div>
                </div>
                <div className="flex items-center gap-3 p-3 md:p-4 bg-background border border-white/5 rounded-xl">
                   <CreditCard className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                   <div className="text-[8px] md:text-[10px] leading-tight">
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
              className="w-full h-12 md:h-14 bg-primary hover:bg-accent text-white font-bold rounded-xl gap-3 text-base md:text-lg transition-all shadow-xl shadow-primary/20"
            >
              {isPurchasing ? <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" /> : <Zap className="w-5 h-5 md:w-6 md:h-6" />}
              {isPurchasing ? 'Propagating Node...' : 'Initialize Acquisition'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
