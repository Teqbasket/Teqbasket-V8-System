"use client";

import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code, ArrowRight, Loader2, User, Box, ShieldCheck, Zap, Terminal } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

const FALLBACK_PRODUCTS = [
  {
    id: 'v8-core-engine',
    name: "V8 Core Engine",
    price: "$499",
    category: "Web Templates",
    description: "Ultra-fast Next.js 15 starter optimized for V8 isolates. Features zero-latency hydration.",
    rating: 5.0,
    sales: 42,
    isActive: true,
    tags: ["Next.js", "V8", "TypeScript"],
    version: "1.0.0",
    developer: "Teqbasket Core"
  },
  {
    id: 'quantum-analytics',
    name: "Quantum Analytics",
    price: "$299",
    category: "Data Visualization",
    description: "Real-time telemetry dashboard with 3D projection. High-fidelity mesh visualization.",
    rating: 4.8,
    sales: 128,
    isActive: true,
    tags: ["Three.js", "Analytics"],
    version: "2.1.4",
    developer: "Teqbasket Core"
  }
];

export function MarketplaceHighlight() {
  const db = useFirestore();
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");
  
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'marketplace'),
      where('isActive', '==', true),
      limit(3)
    );
  }, [db]);

  const { data: remoteProducts, isLoading } = useCollection(productsQuery);

  const products = useMemo(() => {
    if (remoteProducts && remoteProducts.length > 0) return remoteProducts;
    return FALLBACK_PRODUCTS;
  }, [remoteProducts]);

  const displayTitle = settings?.marketplaceTitle || "Premium";
  const displayAccent = settings?.marketplaceAccent || "Digital Assets";
  const displaySubtitle = settings?.marketplaceSubtitle || "Production-hardened codebases, modular UI kernels, and pre-integrated AI pipelines ready for deployment.";

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-background relative overflow-hidden border-t border-white/5">
      <div className="absolute top-0 left-1/4 w-48 h-48 lg:w-96 lg:h-96 bg-primary/10 blur-[80px] lg:blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-12 lg:mb-20 gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-accent mb-6">
              <ShoppingBag className="w-4 h-4 lg:w-5 lg:h-5" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px] sm:text-xs">V8 Asset Registry</span>
            </div>
            <h2 className="text-3xl sm:text-5xl lg:text-7xl font-editorial tracking-tighter uppercase mb-4 sm:mb-6 leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-xl text-muted-foreground leading-relaxed font-light">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/marketplace" className="w-full lg:w-auto">
            <Button variant="outline" className="w-full lg:w-auto h-12 sm:h-14 px-8 sm:px-10 rounded-full border-white/10 bg-white/5 hover:bg-primary hover:text-white transition-all group text-[10px] sm:text-sm font-bold uppercase tracking-[0.2em]">
              Scan Full Registry
              <ArrowRight className="ml-2 w-4 h-4 lg:w-5 lg:h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {isLoading && (!remoteProducts || remoteProducts.length === 0) ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {products.map((product: any, index) => (
              <Link 
                href={`/marketplace/${product.id}`}
                key={product.id || index} 
                className="group relative flex flex-col rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl"
              >
                {/* Holographic Header Telemetry */}
                <div className="absolute top-0 left-0 right-0 h-12 px-8 flex items-center justify-between z-30 bg-background/40 backdrop-blur-xl border-b border-white/5">
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Node_AST_{String(index+1).padStart(2, '0')}: ONLINE</span>
                   </div>
                   <span className="text-[7px] font-mono font-bold text-primary uppercase tracking-widest opacity-60">V8_KERNEL_QUALIFIED</span>
                </div>

                <div className="aspect-[16/10] relative overflow-hidden bg-[#0A0C10] mt-12">
                  <Image 
                    src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} 
                    alt={product.name || "Marketplace Asset"}
                    fill
                    className="object-cover opacity-30 group-hover:scale-110 group-hover:opacity-50 transition-all duration-1000"
                    data-ai-hint="code programming technology"
                  />
                  
                  {/* Scanning Laser Effect */}
                  <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                     <div className="w-full h-[2px] bg-primary/40 shadow-[0_0_20px_rgba(20,102,204,0.6)] absolute top-0 animate-scan-laser" />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="relative">
                      <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                      <div className="relative p-5 bg-background/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-500">
                        <Code className="w-8 h-8 text-primary" />
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 left-4 z-20">
                    <Badge className="bg-primary/20 backdrop-blur-md text-primary border-primary/20 text-[7px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-lg">
                      {product.category || "General"}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-8 lg:p-10 flex-1 flex flex-col relative z-20">
                  <div className="flex flex-col gap-4 mb-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="p-1.5 bg-primary/10 rounded-lg border border-primary/20">
                          <Terminal className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-[8px] font-bold uppercase tracking-[0.2em] truncate">{product.developer || "TEQBASKET_CORE"}</span>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-[9px] font-bold text-yellow-500">{product.rating || "5.0"}</span>
                      </div>
                    </div>
                    <h3 className="text-2xl lg:text-4xl font-headline font-bold uppercase tracking-tight group-hover:text-primary transition-colors leading-none">{product.name}</h3>
                  </div>

                  <div className="flex items-center gap-4 text-[7px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-8">
                    <span className="flex items-center gap-1.5"><Box className="w-3 h-3" /> v{product.version || "1.0.0"}</span>
                    <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-accent" /> Zero-Latency</span>
                  </div>

                  <p className="text-muted-foreground text-[10px] md:text-sm leading-relaxed font-light mb-10 line-clamp-3 border-l border-white/5 pl-4">
                    {product.description || "Atomic component architecture with zero-dependency logic and high-speed V8 hydration."}
                  </p>

                  <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[7px] text-muted-foreground uppercase tracking-widest font-bold mb-1 opacity-60">Acquisition Node</span>
                      <span className="text-3xl font-editorial text-accent leading-none">{product.price || "Contact Sales"}</span>
                    </div>
                    <Button size="icon" className="w-14 h-14 rounded-2xl bg-primary hover:bg-accent transition-all shadow-xl shadow-primary/20 group-hover:scale-110 active:scale-95">
                      <Download className="w-6 h-6" />
                    </Button>
                  </div>
                </div>

                {/* Shimmer Overlay */}
                <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-5 transition-opacity duration-1000" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
