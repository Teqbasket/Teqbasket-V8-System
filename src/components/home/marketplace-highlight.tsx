
"use client";

import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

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
    tags: ["Next.js", "V8", "TypeScript"]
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
    tags: ["Three.js", "Analytics"]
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
            <div className="flex items-center gap-2 text-accent mb-4">
              <ShoppingBag className="w-4 h-4 lg:w-5 lg:h-5" />
              <span className="font-bold uppercase tracking-[0.2em] text-[8px] lg:text-xs">V8 Asset Store</span>
            </div>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 sm:mb-6 leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-lg text-muted-foreground leading-relaxed font-light">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/marketplace" className="w-full lg:w-auto">
            <Button variant="outline" className="w-full lg:w-auto h-12 sm:h-14 px-6 sm:px-8 rounded-full border-white/10 bg-white/5 hover:bg-primary hover:text-white transition-all group text-[10px] sm:text-sm">
              Explore Full Catalog
              <ArrowRight className="ml-2 w-4 h-4 lg:w-5 lg:h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {isLoading && (!remoteProducts || remoteProducts.length === 0) ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product: any, index) => (
              <Link 
                href={`/marketplace/${product.id}`}
                key={product.id || index} 
                className="group relative flex flex-col rounded-[1.2rem] lg:rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/50 transition-all duration-500 tech-card-glow"
              >
                <div className="aspect-[16/10] relative overflow-hidden bg-background">
                  <Image 
                    src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                    alt={product.name || "Marketplace Asset"}
                    fill
                    className="object-cover opacity-30 group-hover:scale-110 transition-transform duration-700"
                    data-ai-hint="code programming technology"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-transparent" />
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="p-3 sm:p-5 bg-background/50 backdrop-blur-md rounded-full border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-75 group-hover:scale-100">
                      <Code className="w-6 h-6 lg:w-10 lg:h-10 text-primary" />
                    </div>
                  </div>

                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex gap-2">
                    <Badge className="bg-background/80 backdrop-blur-md text-[7px] sm:text-[9px] font-bold uppercase tracking-wider border-white/5">
                      {product.category || "General"}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-5 sm:p-8 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <h3 className="font-headline font-bold text-lg lg:text-2xl tracking-tight truncate mr-2 uppercase">{product.name || "Unnamed Asset"}</h3>
                    <div className="flex items-center gap-1 px-1.5 py-0.5 sm:px-2 sm:py-1 bg-yellow-500/10 rounded-md shrink-0">
                      <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-yellow-500 fill-current" />
                      <span className="text-[8px] sm:text-[10px] font-bold text-yellow-500">{product.rating || "5.0"}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-6">
                    {product.tags?.slice(0, 3).map((t: string) => (
                      <span key={t} className="text-[7px] sm:text-[9px] font-mono text-muted-foreground bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        {t}
                      </span>
                    ))}
                  </div>

                  <p className="text-muted-foreground text-[10px] sm:text-xs lg:text-sm mb-6 sm:mb-8 leading-relaxed font-light line-clamp-2">
                    {product.description || "Atomic component architecture with zero-dependency logic."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4 sm:pt-6 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[7px] sm:text-[9px] text-muted-foreground uppercase tracking-widest font-bold mb-1 opacity-60">Acquisition Node</span>
                      <span className="text-xl sm:text-3xl font-editorial text-accent leading-none">{product.price || "Contact Sales"}</span>
                    </div>
                    <Button size="icon" className="w-10 h-10 sm:w-14 sm:h-14 rounded-lg sm:rounded-2xl bg-primary hover:bg-accent transition-colors shadow-lg shadow-primary/20">
                      <Download className="w-4 h-4 sm:w-6 sm:h-6" />
                    </Button>
                  </div>
                </div>

                <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
