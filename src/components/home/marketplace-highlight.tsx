
"use client";

import { useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code, Cpu, ArrowRight, Loader2 } from "lucide-react";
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
    <section className="py-32 bg-background relative overflow-hidden border-t border-white/5">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-end justify-between mb-20 gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-accent mb-4">
              <ShoppingBag className="w-5 h-5" />
              <span className="font-bold uppercase tracking-[0.2em] text-xs">V8 Asset Store</span>
            </div>
            <h2 className="text-6xl font-editorial tracking-tight uppercase leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-muted-foreground text-lg mt-6 leading-relaxed">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/marketplace">
            <Button variant="outline" className="h-14 px-8 rounded-full border-white/10 bg-white/5 hover:bg-primary hover:text-white transition-all group">
              Explore Full Catalog
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !products || products.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-[2rem]">
             <p className="text-muted-foreground">The asset registry is currently initializing. Check back soon.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {products.map((product: any, index) => (
              <div 
                key={index} 
                className="group relative flex flex-col rounded-[2rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/50 transition-all duration-500 tech-card-glow"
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
                    <div className="p-5 bg-background/50 backdrop-blur-md rounded-full border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-75 group-hover:scale-100">
                      <Code className="w-10 h-10 text-primary" />
                    </div>
                  </div>

                  <div className="absolute top-4 left-4 flex gap-2">
                    <Badge className="bg-background/80 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider border-white/5">
                      {product.category}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-8 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-headline font-bold text-2xl tracking-tight">{product.name}</h3>
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-yellow-500/10 rounded-md">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                      <span className="text-xs font-bold text-yellow-500">{product.rating || "5.0"}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mb-6">
                    {product.tags?.slice(0, 3).map((t: string) => (
                      <span key={t} className="text-[10px] font-mono text-muted-foreground bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        {t}
                      </span>
                    ))}
                  </div>

                  <p className="text-muted-foreground text-sm mb-8 leading-relaxed line-clamp-2">
                    {product.description || "Atomic component architecture with zero-dependency logic and comprehensive TypeScript definitions."}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Price</span>
                      <span className="text-3xl font-editorial text-accent">{product.price}</span>
                    </div>
                    <Button size="icon" className="w-14 h-14 rounded-2xl bg-primary hover:bg-accent transition-colors shadow-lg shadow-primary/20">
                      <Download className="w-6 h-6" />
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
