
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Filter, Download, Star, Code, Cpu, Loader2, Box, User, Zap, Terminal, ArrowRight, MousePointer2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useState, useMemo } from 'react';

export default function MarketplacePage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");
  
  const marketplaceQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'marketplace'), where('status', '==', 'Live'));
  }, [db]);

  const { data: products, loading } = useCollection(marketplaceQuery);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter(p => 
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-40 pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-24 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-96 h-96 bg-accent/10 blur-[150px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 relative z-10">
                <div className="max-w-3xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-6">
                    <Zap className="w-5 h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.4em] text-xs">Infrastructure Marketplace</span>
                  </div>
                  <h1 className="text-6xl lg:text-[8rem] font-editorial leading-[0.85] tracking-tighter uppercase mb-8">
                    Premium <br />
                    <span className="text-primary">Digital Assets</span>
                  </h1>
                  <p className="text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-xl font-light">
                    A curated repository of production-grade kernels, UI systems, and backend engines designed for the next generation of enterprise scale.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                  <div className="relative flex-1 sm:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search kernels..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-14 pl-12 bg-secondary/20 border-white/5 rounded-2xl focus:ring-primary focus:border-primary transition-all text-sm" 
                    />
                  </div>
                  <Button variant="outline" className="h-14 px-6 rounded-2xl border-white/5 bg-white/5 gap-2 text-xs font-bold uppercase tracking-widest">
                    <Filter className="w-4 h-4" /> Filter Mesh
                  </Button>
                </div>
             </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 gap-6">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[10px]">Syncing Registry...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-32 bg-secondary/5 rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-16 h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-2xl font-headline font-bold mb-2">Registry Empty</p>
              <p className="text-muted-foreground max-w-sm mx-auto font-light">The requested node pattern could not be found in the current mesh layer. Try a different query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
              {filteredProducts.map((product) => (
                <Link 
                  href={`/marketplace/${product.id}`} 
                  key={product.id}
                  className="group relative flex flex-col rounded-[2rem] lg:rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow"
                >
                  <div className="aspect-video relative overflow-hidden bg-[#0A0C10]">
                    <Image 
                      src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                      alt={product.name}
                      fill
                      className="object-cover opacity-30 group-hover:scale-110 group-hover:opacity-50 transition-all duration-1000"
                    />
                    
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                        <div className="relative p-6 bg-background/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-500">
                          <Code className="w-8 h-8 text-primary" />
                        </div>
                      </div>
                    </div>

                    {product.isFeatured && (
                       <div className="absolute top-6 right-6">
                         <Badge className="bg-accent text-accent-foreground font-bold text-[8px] uppercase px-3 py-1 border-none shadow-lg shadow-accent/20">Featured</Badge>
                       </div>
                    )}
                    
                    <div className="absolute bottom-6 left-6">
                      <Badge className="bg-background/80 backdrop-blur-md text-foreground border-white/10 px-3 py-1 font-mono text-[8px] uppercase tracking-widest">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-8 lg:p-10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl lg:text-3xl font-headline font-bold tracking-tight truncate mr-2">{product.name}</h3>
                      <div className="flex items-center gap-1 px-2 py-1 bg-yellow-500/10 rounded-lg border border-yellow-500/20 shrink-0">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-[10px] font-bold text-yellow-500">{product.rating || "5.0"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-[9px] text-muted-foreground uppercase tracking-[0.15em] font-bold mb-6">
                      <span className="flex items-center gap-1.5"><Box className="w-3.5 h-3.5" /> v{product.version || "1.0.0"}</span>
                      <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {product.developer || "Teqbasket"}</span>
                    </div>

                    <p className="text-muted-foreground text-xs lg:text-sm leading-relaxed mb-8 line-clamp-2 font-light">
                      {product.description || `High-performance ${product.category} logic engine built with zero-trust security patterns.`}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-6 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Standard Node</span>
                        <span className="text-2xl lg:text-4xl font-editorial text-accent">{product.price}</span>
                      </div>
                      <Button size="icon" variant="ghost" className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-primary transition-all text-primary hover:text-white group-hover:scale-110">
                        <ArrowRight className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-32 relative overflow-hidden rounded-[3rem] lg:rounded-[5rem] bg-secondary/10 border border-white/5 p-12 lg:p-24 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[120px] rounded-full group-hover:bg-primary/10 transition-colors" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
              <div className="w-20 h-20 lg:w-24 lg:h-24 bg-background border border-primary/20 rounded-[2rem] flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-700 shadow-2xl">
                <Cpu className="w-10 h-10 lg:w-12 lg:h-12 text-primary" />
              </div>
              <h2 className="text-4xl lg:text-7xl font-editorial uppercase leading-none tracking-tight mb-8">
                Publish to the <br />
                <span className="text-primary">Global Mesh</span>
              </h2>
              <p className="text-base lg:text-xl text-muted-foreground mb-12 leading-relaxed font-light">
                Join our elite network of engineers. List your kernels, UI systems, and backend engines for the world's leading tech teams.
              </p>
              <Button size="lg" className="h-16 px-12 rounded-full font-bold text-sm lg:text-lg bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl uppercase tracking-widest">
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
