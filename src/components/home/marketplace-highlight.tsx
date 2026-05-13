"use client";

import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code, ArrowRight, Loader2, Terminal } from "lucide-react";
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
    description: "Ultra-fast Next.js 15 starter optimized for V8 isolates.",
    rating: 5.0,
    sales: 42,
    isActive: true,
    tags: ["Next.js", "V8"],
    version: "1.0.0",
    developer: "Teqbasket Core"
  },
  {
    id: 'quantum-analytics',
    name: "Quantum Analytics",
    price: "$299",
    category: "Data Visualization",
    description: "Real-time telemetry dashboard with 3D projection.",
    rating: 4.8,
    sales: 128,
    isActive: true,
    tags: ["Three.js"],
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
    return query(collection(db, 'marketplace'), where('isActive', '==', true), limit(3));
  }, [db]);

  const { data: remoteProducts, isLoading } = useCollection(productsQuery);
  const products = useMemo(() => (remoteProducts && remoteProducts.length > 0) ? remoteProducts : FALLBACK_PRODUCTS, [remoteProducts]);

  const displayTitle = settings?.marketplaceTitle || "Premium";
  const displayAccent = settings?.marketplaceAccent || "Digital Assets";
  const displaySubtitle = settings?.marketplaceSubtitle || "Production-hardened codebases and UI kernels ready for deployment.";

  return (
    <section className="py-12 md:py-20 lg:py-24 bg-background relative overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-10 md:mb-16 gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-accent mb-4">
              <ShoppingBag className="w-4 h-4" />
              <span className="font-bold uppercase tracking-[0.4em] text-[8px]">V8 Asset Registry</span>
            </div>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-editorial tracking-tighter uppercase mb-4 leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-sm md:text-lg text-muted-foreground font-light">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/marketplace">
            <Button variant="outline" className="h-12 px-8 rounded-full border-white/10 bg-white/5 hover:bg-primary transition-all text-[10px] font-bold uppercase tracking-widest">
              Full Registry <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>

        {isLoading && products.length === 0 ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {products.map((product: any, index) => (
              <Link href={`/marketplace/${product.id}`} key={product.id || index} className="group relative flex flex-col rounded-[1.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 p-6 lg:p-8">
                <div className="aspect-video relative overflow-hidden rounded-xl bg-[#0A0C10] mb-6">
                  <Image src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} alt={product.name} fill className="object-cover opacity-40 group-hover:scale-105 transition-all duration-700" />
                  <div className="absolute top-2 left-2"><Badge className="bg-primary/20 text-primary border-primary/20 text-[7px] uppercase font-bold tracking-widest px-2 py-1">{product.category}</Badge></div>
                </div>
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="text-lg lg:text-xl font-headline font-bold uppercase truncate pr-4">{product.name}</h3>
                     <span className="text-lg font-editorial text-accent">{product.price}</span>
                  </div>
                  <p className="text-[10px] md:text-xs text-muted-foreground leading-relaxed font-light line-clamp-2 mb-6">{product.description}</p>
                  <Button className="mt-auto w-full h-10 rounded-xl bg-primary text-white font-bold uppercase text-[9px] tracking-widest gap-2">
                    <Download className="w-3 h-3" /> Acquire
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
