
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Filter, Star, Code, Cpu, Loader2, Box, User, Zap, Terminal, ArrowRight } from "lucide-react";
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
      
      <main className="pt-28 md:pt-40 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-16 md:mb-24 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 h-64 md:h-96 bg-accent/10 blur-[100px] md:blur-[150px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 relative z-10">
                <div className="max-w-3xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-4 md:mb-6">
                    <Zap className="w-4 h-4 md:w-5 md:h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-[9px] md:text-xs">Infrastructure Marketplace</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl md:text-[8rem] font-editorial leading-[1] md:leading-[0.85] tracking-tighter uppercase mb-6 md:mb-8">
                    Premium <br className="hidden sm:block" />
                    <span className="text-primary">Digital Assets</span>
                  </h1>
                  <p className="text-sm md:text-xl text-muted-foreground leading-relaxed max-w-xl font-light">
                    A curated repository of production-grade kernels, UI systems, and backend engines designed for the next generation of enterprise scale.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                  <div className="relative flex-1 lg:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search kernels..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-12 md:h-14 pl-12 bg-secondary/20 border-white/5 rounded-xl md:rounded-2xl focus:ring-primary focus:border-primary transition-all text-xs md:text-sm" 
                    />
                  </div>
                  <Button variant="outline" className="h-12 md:h-14 px-6 rounded-xl md:rounded-2xl border-white/5 bg-white/5 gap-2 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                    <Filter className="w-4 h-4" /> Filter Mesh
                  </Button>
                </div>
             </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 md:py-40 gap-6">
              <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[8px] md:text-[10px]">Syncing Registry...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 md:py-32 bg-secondary/5 rounded-[2rem] md:rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-xl md:text-2xl font-headline font-bold mb-2">Registry Empty</p>
              <p className="text-xs md:text-sm text-muted-foreground max-w-xs md:max-w-sm mx-auto font-light">The requested node pattern could not be found in the current mesh layer. Try a different query.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
              {filteredProducts.map((product) => (
                <Link 
                  href={`/marketplace/${product.id}`} 
                  key={product.id}
                  className="group relative flex flex-col rounded-[1.5rem] md:rounded-[2rem] lg:rounded-[3rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow"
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
                        <div className="relative p-4 md:p-6 bg-background/80 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-white/10 shadow-2xl scale-75 md:scale-90 group-hover:scale-100 transition-transform duration-500">
                          <Code className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                        </div>
                      </div>
                    </div>

                    {product.isFeatured && (
                       <div className="absolute top-4 right-4 md:top-6 md:right-6">
                         <Badge className="bg-accent text-accent-foreground font-bold text-[7px] md:text-[8px] uppercase px-2 md:px-3 py-1 border-none shadow-lg shadow-accent/20">Featured</Badge>
                       </div>
                    )}
                    
                    <div className="absolute bottom-4 left-4 md:bottom-6 left-6">
                      <Badge className="bg-background/80 backdrop-blur-md text-foreground border-white/10 px-2 md:px-3 py-1 font-mono text-[7px] md:text-[8px] uppercase tracking-widest">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-6 md:p-8 lg:p-10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-3 md:mb-4">
                      <h3 className="text-xl lg:text-3xl font-headline font-bold tracking-tight truncate mr-2">{product.name}</h3>
                      <div className="flex items-center gap-1 px-1.5 py-0.5 md:px-2 md:py-1 bg-yellow-500/10 rounded-lg border border-yellow-500/20 shrink-0">
                        <Star className="w-2.5 h-2.5 md:w-3 md:h-3 text-yellow-500 fill-current" />
                        <span className="text-[8px] md:text-[10px] font-bold text-yellow-500">{product.rating || "5.0"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-4 text-[8px] md:text-[9px] text-muted-foreground uppercase tracking-[0.1em] md:tracking-[0.15em] font-bold mb-4 md:mb-6">
                      <span className="flex items-center gap-1 md:gap-1.5"><Box className="w-3 h-3 md:w-3.5 md:h-3.5" /> v{product.version || "1.0.0"}</span>
                      <span className="flex items-center gap-1 md:gap-1.5"><User className="w-3 h-3 md:w-3.5 md:h-3.5" /> {product.developer || "Teqbasket"}</span>
                    </div>

                    <p className="text-muted-foreground text-[10px] md:text-sm leading-relaxed mb-6 md:mb-8 line-clamp-2 font-light">
                      {product.description || `High-performance ${product.category} logic engine built with zero-trust security patterns.`}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4 md:pt-6 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[7px] md:text-[8px] text-muted-foreground uppercase tracking-widest font-bold mb-0.5 md:mb-1">Standard Node</span>
                        <span className="text-xl md:text-4xl font-editorial text-accent">{product.price}</span>
                      </div>
                      <Button size="icon" variant="ghost" className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/5 hover:bg-primary transition-all text-primary hover:text-white group-hover:scale-110">
                        <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-10 transition-opacity duration-700" />
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-20 md:mt-32 relative overflow-hidden rounded-[2rem] md:rounded-[5rem] bg-secondary/10 border border-white/5 p-8 md:p-24 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[80px] md:blur-[120px] rounded-full group-hover:bg-primary/10 transition-colors" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-background border border-primary/20 rounded-2xl md:rounded-[2rem] flex items-center justify-center mb-6 md:mb-10 group-hover:scale-110 transition-transform duration-700 shadow-2xl">
                <Cpu className="w-8 h-8 md:w-12 md:h-12 text-primary" />
              </div>
              <h2 className="text-3xl md:text-7xl font-editorial uppercase leading-none tracking-tight mb-4 md:mb-8">
                Publish to the <br />
                <span className="text-primary">Global Mesh</span>
              </h2>
              <p className="text-sm md:text-xl text-muted-foreground mb-8 md:mb-12 leading-relaxed font-light px-4">
                Join our elite network of engineers. List your kernels, UI systems, and backend engines for the world's leading tech teams.
              </p>
              <Button size="lg" className="h-12 md:h-16 px-8 md:px-12 rounded-full font-bold text-[10px] md:text-sm lg:text-lg bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl uppercase tracking-widest">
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
