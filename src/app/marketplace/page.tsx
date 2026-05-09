'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Star, Code, Loader2, Box, User, Zap, Terminal, ArrowRight, Download, ShieldCheck, Activity } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useState, useMemo } from 'react';
import { cn } from "@/lib/utils";

const FALLBACK_PRODUCTS = [
  {
    id: 'v8-core-engine',
    name: "V8 Core Engine",
    price: "$499",
    category: "Web Templates",
    description: "Ultra-fast Next.js 15 starter optimized for V8 isolates. Features zero-latency hydration.",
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
    description: "Real-time telemetry dashboard with 3D projection. High-fidelity mesh visualization.",
    version: "2.1.4",
    developer: "Teqbasket Core",
    rating: 4.8,
    sales: 128,
    isFeatured: false,
    isActive: true
  }
];

export default function MarketplacePage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState("");
  
  const marketplaceQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'marketplace'), orderBy('isActive', 'desc'));
  }, [db]);

  const { data: products, isLoading } = useCollection(marketplaceQuery);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  const filteredProducts = useMemo(() => {
    const source = (products && products.length > 0) ? products : FALLBACK_PRODUCTS;
    return source.filter(p => {
      const isActive = p.isActive !== false;
      const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.category?.toLowerCase().includes(searchTerm.toLowerCase());
      return isActive && matchesSearch;
    });
  }, [products, searchTerm]);

  return (
    <div className="min-h-screen bg-background selection:bg-primary">
      <Navbar />
      
      <main className="pt-28 md:pt-40 lg:pt-36 xl:pt-48 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="relative mb-12 md:mb-20 lg:mb-16 xl:mb-32 text-center lg:text-left">
             <div className="absolute -top-24 -left-24 w-64 md:w-96 lg:w-[30rem] h-64 md:h-96 lg:h-[30rem] bg-accent/10 blur-[100px] md:blur-[150px] lg:blur-[200px] rounded-full pointer-events-none" />
             
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 md:gap-12 relative z-10">
                <div className="max-w-4xl">
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-primary mb-4 md:mb-6">
                    <Zap className="w-4 h-4 md:w-5 md:h-5 fill-current" />
                    <span className="font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-[8px] md:text-xs">Infrastructure Marketplace v8.2</span>
                  </div>
                  <h1 className="text-4xl sm:text-6xl md:text-[6rem] lg:text-[7rem] xl:text-[8rem] 2xl:text-[10rem] font-editorial leading-[1] md:leading-[0.85] tracking-tighter uppercase mb-6 md:mb-8">
                    Premium <br className="hidden sm:block" />
                    <span className="text-primary">Digital Assets</span>
                  </h1>
                  <p className="text-sm md:text-xl lg:text-lg xl:text-2xl text-muted-foreground leading-relaxed max-w-2xl font-light">
                    A curated repository of production-grade kernels, UI systems, and backend engines designed for the next generation of enterprise scale.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:pb-4">
                  <div className="relative flex-1 lg:w-[18rem] xl:w-[24rem]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search kernels..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-12 md:h-14 lg:h-12 xl:h-16 pl-12 bg-secondary/20 border-white/5 rounded-xl md:rounded-2xl focus:ring-primary focus:border-primary transition-all text-xs md:sm" 
                    />
                  </div>
                </div>
             </div>
          </div>

          {isLoading && filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 md:py-40 gap-6">
              <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[8px] md:text-[10px]">Syncing Registry_Data...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 md:py-32 lg:py-40 bg-secondary/5 rounded-[2rem] md:rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-xl md:text-2xl lg:text-3xl font-headline font-bold mb-2 uppercase">Registry_Node_Empty</p>
              <p className="text-xs md:text-sm lg:text-base text-muted-foreground max-w-xs md:max-w-sm lg:max-w-md mx-auto font-light">The requested node pattern could not be found in the current mesh layer.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 xl:gap-12">
              {filteredProducts.map((product, i) => (
                <Link 
                  href={`/marketplace/${product.id}`} 
                  key={product.id || i}
                  className="group relative flex flex-col rounded-[2.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl"
                >
                  {/* Holographic Header Telemetry */}
                  <div className="absolute top-0 left-0 right-0 h-12 px-8 flex items-center justify-between z-30 bg-background/40 backdrop-blur-md border-b border-white/5">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        <span className="text-[7px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Node_AST_{String(i+1).padStart(2, '0')}: ONLINE</span>
                     </div>
                     <span className="text-[7px] font-mono font-bold text-primary uppercase tracking-widest opacity-60">V8_KERNEL_QUALIFIED</span>
                  </div>

                  <div className="aspect-[16/10] relative overflow-hidden bg-[#0A0C10] mt-12">
                    <Image 
                      src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} 
                      alt={product.name}
                      fill
                      className="object-cover opacity-30 group-hover:scale-110 group-hover:opacity-50 transition-all duration-1000"
                    />
                    
                    {/* Scanning Laser Effect */}
                    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-10 transition-opacity duration-500">
                       <div className="w-full h-[2px] bg-primary/40 shadow-[0_0_20px_rgba(20, 102, 204, 0.6)] absolute top-0 animate-scan-laser" />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
                    
                    <div className="absolute top-4 left-4 z-20">
                      <Badge className="bg-primary/20 backdrop-blur-md text-primary border-primary/20 text-[7px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-lg">
                        {product.category}
                      </Badge>
                    </div>

                    {product.isFeatured && (
                       <div className="absolute top-4 right-4 z-20">
                         <Badge className="bg-accent text-accent-foreground font-bold text-[7px] uppercase px-3 py-1.5 border-none shadow-lg shadow-accent/20 tracking-widest">Featured_Node</Badge>
                       </div>
                    )}
                  </div>
                  
                  <div className="p-8 md:p-10 flex-1 flex flex-col relative z-20">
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
                      <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-green-500" /> AES-256</span>
                    </div>

                    <p className="text-muted-foreground text-[10px] md:text-sm leading-relaxed font-light mb-10 line-clamp-3 border-l border-white/5 pl-4">
                      {product.description || `High-performance ${product.category} logic engine built with zero-trust security patterns for enterprise scalability.`}
                    </p>

                    <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[7px] text-muted-foreground uppercase tracking-widest font-bold mb-1 opacity-60">Acquisition Node</span>
                        <span className="text-3xl font-editorial text-accent leading-none">{product.price}</span>
                      </div>
                      <Button size="icon" variant="ghost" className="w-14 h-14 rounded-2xl bg-white/5 hover:bg-primary transition-all text-primary hover:text-white group-hover:scale-110 shadow-lg group-hover:shadow-primary/20">
                        <ArrowRight className="w-6 h-6" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/[0.03] via-transparent to-accent/[0.03] opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
                  <div className="absolute inset-0 pointer-events-none holographic-shimmer opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-20 md:mt-32 xl:mt-48 relative overflow-hidden rounded-[2.5rem] md:rounded-[4rem] bg-[#050608] border border-white/5 p-8 md:p-16 xl:p-24 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[80px] md:blur-[100px] xl:blur-[150px] rounded-full group-hover:bg-primary/10 transition-colors pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
              <div className="w-16 h-16 md:w-20 xl:w-24 md:h-20 xl:h-24 bg-background border border-primary/20 rounded-2xl md:rounded-[1.5rem] xl:rounded-[2.5rem] flex items-center justify-center mb-8 md:mb-10 xl:mb-12 group-hover:scale-110 transition-transform duration-700 shadow-[0_0_50px_rgba(20, 102, 204, 0.15)]">
                <Code className="w-8 h-8 md:w-10 xl:w-12 text-primary" />
              </div>
              <h2 className="text-3xl md:text-6xl xl:text-[6rem] font-editorial uppercase leading-none tracking-tight mb-6 md:mb-8 xl:mb-10">
                Join the <br />
                <span className="text-primary">Global Mesh</span>
              </h2>
              <p className="text-sm md:text-lg xl:text-xl text-muted-foreground mb-10 md:mb-12 xl:mb-14 leading-relaxed font-light px-4 lg:px-12">
                Join our elite network of engineers. List your kernels, UI systems, and backend engines for the world's most powerful enterprise technical teams.
              </p>
              <Button size="lg" className="h-12 md:h-16 xl:h-14 px-8 md:px-12 xl:px-10 rounded-full font-bold text-[10px] md:text-lg xl:text-base bg-white text-black hover:bg-primary hover:text-white transition-all shadow-2xl uppercase tracking-[0.2em]">
                Initialize Contributor Handshake
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
