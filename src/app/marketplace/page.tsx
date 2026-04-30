'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Filter, Download, Star, Code, Cpu, Loader2, Box, User, Zap, Terminal } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useMemo } from 'react';

export default function MarketplacePage() {
  const db = useFirestore();
  
  const marketplaceQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'marketplace'), where('status', '==', 'Live'));
  }, [db]);

  const { data: products, loading } = useCollection(marketplaceQuery);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-40 pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Header Section */}
          <div className="relative mb-24 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-96 h-96 bg-accent/10 blur-[150px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 relative z-10">
                <div className="max-w-3xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-6">
                    <Zap className="w-5 h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.3em] text-xs">Infrastructure Marketplace</span>
                  </div>
                  <h1 className="text-7xl lg:text-[8rem] font-editorial leading-[0.85] tracking-tighter uppercase mb-8">
                    Build <br />
                    <span className="text-primary">Faster.</span>
                  </h1>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                    A curated repository of production-grade kernels, UI systems, and backend engines designed for the next generation of engineers.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                  <div className="relative flex-1 sm:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search kernels..." 
                      className="h-14 pl-12 bg-secondary/20 border-white/5 rounded-2xl focus:ring-primary focus:border-primary transition-all" 
                    />
                  </div>
                  <Button variant="outline" className="h-14 px-6 rounded-2xl border-white/5 bg-white/5 gap-2">
                    <Filter className="w-4 h-4" /> Filter Mesh
                  </Button>
                </div>
             </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-xs">Syncing Registry...</p>
            </div>
          ) : !products || products.length === 0 ? (
            <div className="text-center py-32 bg-secondary/5 rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-16 h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-2xl font-headline font-bold mb-2">Registry Empty</p>
              <p className="text-muted-foreground max-w-sm mx-auto">Our engineers are currently publishing new assets to the main registry. Check back in T-minus 24h.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {products.map((product) => (
                <div key={product.id} className="group relative flex flex-col rounded-[2.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-accent/40 transition-all duration-500 tech-card-glow">
                  {/* Visual Preview */}
                  <div className="aspect-video relative overflow-hidden bg-[#0A0C10]">
                    <Image 
                      src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                      alt={product.name}
                      fill
                      className="object-cover opacity-30 group-hover:scale-105 group-hover:opacity-50 transition-all duration-700"
                    />
                    
                    {/* Interactive Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                        <div className="relative p-6 bg-background/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl scale-90 group-hover:scale-100 transition-transform">
                          <Cpu className="w-10 h-10 text-primary" />
                        </div>
                      </div>
                    </div>

                    {product.isFeatured && (
                       <div className="absolute top-6 right-6">
                         <Badge className="bg-accent text-accent-foreground font-bold text-[10px] uppercase px-3 py-1 border-none shadow-lg shadow-accent/20">Featured Kernel</Badge>
                       </div>
                    )}
                    
                    <div className="absolute bottom-6 left-6">
                      <Badge className="bg-background/80 backdrop-blur-md text-foreground border-white/10 px-3 py-1 font-mono text-[10px] uppercase">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-3xl font-headline font-bold tracking-tight">{product.name}</h3>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-bold text-yellow-500">{product.rating || "5.0"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-[11px] text-muted-foreground uppercase tracking-[0.15em] font-bold mb-6">
                      <span className="flex items-center gap-2"><Box className="w-4 h-4" /> v{product.version || "1.0.0"}</span>
                      <span className="flex items-center gap-2"><User className="w-4 h-4" /> {product.developer || "Teqbasket"}</span>
                    </div>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-8 line-clamp-3">
                      {product.description || `High-performance ${product.category} logic engine built with zero-trust security and scalable architecture patterns.`}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-10">
                      {product.tags?.map((tag: string, i: number) => (
                        <span key={i} className="text-[10px] font-mono text-primary bg-primary/5 px-2.5 py-1 rounded-lg border border-primary/10">#{tag}</span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-8 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Standard License</span>
                        <span className="text-4xl font-editorial text-accent">{product.price}</span>
                      </div>
                      <Button className="h-14 px-8 bg-primary hover:bg-accent text-white font-bold rounded-2xl gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95">
                        <Download className="w-5 h-5" />
                        Acquire Asset
                      </Button>
                    </div>
                  </div>
                  
                  {/* Card Glow Effect */}
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          )}
          
          {/* Contributor CTA Section */}
          <div className="mt-32 relative overflow-hidden rounded-[4rem] bg-secondary/10 border border-white/5 p-16 lg:p-24 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[120px] rounded-full group-hover:bg-primary/10 transition-colors" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
              <div className="w-24 h-24 bg-background border border-primary/20 rounded-[2rem] flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 shadow-2xl">
                <Cpu className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-5xl lg:text-7xl font-editorial uppercase leading-none tracking-tight mb-8">
                Publish to the <br />
                <span className="text-primary">Global Mesh</span>
              </h2>
              <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
                Join our elite network of engineers. List your kernels, UI systems, and backend engines for the world's leading tech teams.
              </p>
              <Button size="lg" variant="secondary" className="h-16 px-12 rounded-full font-bold text-lg bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl">
                Become a Contributor
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
