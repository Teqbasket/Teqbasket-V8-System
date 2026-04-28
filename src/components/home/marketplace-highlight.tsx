
"use client";

import { useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function MarketplaceHighlight() {
  const db = useFirestore();
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");
  
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const productsQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'marketplace'),
      where('status', '==', 'Live'),
      limit(3)
    );
  }, [db]);

  const { data: products, loading } = useCollection(productsQuery);

  const displayTitle = settings?.marketplaceTitle || "Premium";
  const displayAccent = settings?.marketplaceAccent || "Digital Assets";
  const displaySubtitle = settings?.marketplaceSubtitle || "Production-hardened codebases, modular UI kernels, and pre-integrated AI pipelines ready for deployment.";

  return (
    <section className="py-20 lg:py-32 bg-background relative overflow-hidden border-t border-white/5">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/4 w-64 h-64 lg:w-96 lg:h-96 bg-primary/10 blur-[100px] lg:blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between mb-12 lg:mb-20 gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-accent mb-4">
              <ShoppingBag className="w-4 h-4 lg:w-5 lg:h-5" />
              <span className="font-bold uppercase tracking-[0.2em] text-[10px] lg:text-xs">V8 Asset Store</span>
            </div>
            <h2 className="text-4xl lg:text-6xl font-editorial tracking-tight uppercase leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-muted-foreground text-base lg:text-lg mt-6 leading-relaxed">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/marketplace" className="w-full lg:w-auto">
            <Button variant="outline" className="w-full lg:w-auto h-14 px-8 rounded-full border-white/10 bg-white/5 hover:bg-primary hover:text-white transition-all group text-sm">
              Explore Full Catalog
              <ArrowRight className="ml-2 w-4 h-4 lg:w-5 lg:h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !products || products.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-[1.5rem] lg:rounded-[2rem]">
             <p className="text-muted-foreground text-sm">The asset registry is currently initializing. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {products.map((product: any, index) => (
              <div 
                key={index} 
                className="group relative flex flex-col rounded-[1.5rem] lg:rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/50 transition-all duration-500 tech-card-glow"
              >
                <div className="aspect-[16/10] relative overflow-hidden bg-background">
                  <Image 
                    src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                    alt={product.name}
                    fill
                    className="object-cover opacity-40 group-hover:scale-110 transition-transform duration-700"
                    data-ai-hint="code programming technology"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-transparent" />
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="p-4 lg:p-5 bg-background/50 backdrop-blur-md rounded-full border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-75 group-hover:scale-100">
                      <Code className="w-8 h-8 lg:w-10 lg:h-10 text-primary" />
                    </div>
                  </div>

                  <div className="absolute top-4 left-4 flex gap-2">
                    <Badge className="bg-background/80 backdrop-blur-md text-[9px] lg:text-[10px] font-bold uppercase tracking-wider border-white/5">
                      {product.category}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-6 lg:p-8 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-headline font-bold text-xl lg:text-2xl tracking-tight">{product.name}</h3>
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-yellow-500/10 rounded-md">
                      <Star className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-yellow-500 fill-current" />
                      <span className="text-[10px] lg:text-xs font-bold text-yellow-500">{product.rating || "5.0"}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {product.tags?.slice(0, 3).map((t: string) => (
                      <span key={t} className="text-[9px] lg:text-[10px] font-mono text-muted-foreground bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        {t}
                      </span>
                    ))}
                  </div>

                  <p className="text-muted-foreground text-xs lg:text-sm mb-8 leading-relaxed line-clamp-2">
                    {product.description || "Atomic component architecture with zero-dependency logic and comprehensive TypeScript definitions."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Price</span>
                      <span className="text-2xl lg:text-3xl font-editorial text-accent">{product.price}</span>
                    </div>
                    <Button size="icon" className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-primary hover:bg-accent transition-colors shadow-lg shadow-primary/20">
                      <Download className="w-5 h-5 lg:w-6 lg:h-6" />
                    </Button>
                  </div>
                </div>

                <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
