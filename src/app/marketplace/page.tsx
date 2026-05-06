'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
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
      const isSearchMatch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.category?.toLowerCase().includes(searchTerm.toLowerCase());
      return p.isActive !== false && isSearchMatch;
    });
  }, [products, searchTerm]);

  // Expanded limit for 3-column layout (multiples of 3)
  const gridProducts = filteredProducts.slice(0, 12);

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
                      className="h-12 md:h-14 lg:h-12 xl:h-16 pl-12 bg-secondary/20 border-white/5 rounded-xl md:rounded-2xl focus:ring-primary focus:border-primary transition-all text-xs md:text-sm" 
                    />
                  </div>
                </div>
             </div>
          </div>

          {isLoading && gridProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 md:py-40 gap-6">
              <Loader2 className="w-8 h-8 md:w-10 md:h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-mono tracking-widest uppercase text-[8px] md:text-[10px]">Syncing Registry_Data...</p>
            </div>
          ) : gridProducts.length === 0 ? (
            <div className="text-center py-20 md:py-32 lg:py-40 bg-secondary/5 rounded-[2rem] md:rounded-[3rem] border border-dashed border-white/10">
              <Terminal className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground/20 mx-auto mb-6" />
              <p className="text-xl md:text-2xl lg:text-3xl font-headline font-bold mb-2">Registry_Node_Empty</p>
              <p className="text-xs md:text-sm lg:text-base text-muted-foreground max-w-xs md:max-w-sm lg:max-w-md mx-auto font-light">The requested node pattern could not be found in the current mesh layer.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 xl:gap-12">
              {gridProducts.map((product) => (
                <Link 
                  href={`/marketplace/${product.id}`} 
                  key={product.id}
                  className="group relative flex flex-col rounded-[1.5rem] md:rounded-[2rem] xl:rounded-[3.5rem] border border-white/5 bg-secondary/10 overflow-hidden hover:border-primary/40 transition-all duration-700 tech-card-glow shadow-2xl"
                >
                  <div className="aspect-video relative overflow-hidden bg-[#0A0C10]">
                    <Image 
                      src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/800/600"} 
                      alt={product.name}
                      fill
                      className="object-cover opacity-30 group-hover:scale-110 group-hover:opacity-50 transition-all duration-1000"
                    />
                    
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-2xl lg:blur-3xl rounded-full animate-pulse" />
                        <div className="relative p-4 md:p-6 lg:p-5 xl:p-8 bg-background/80 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-white/10 shadow-2xl scale-75 md:scale-90 group-hover:scale-100 transition-transform duration-500">
                          <Code className="w-6 h-6 md:w-8 md:h-8 lg:w-7 xl:w-10 text-primary" />
                        </div>
                      </div>
                    </div>

                    {product.isFeatured && (
                       <div className="absolute top-4 right-4 md:top-6 md:right-6">
                         <Badge className="bg-accent text-accent-foreground font-bold text-[7px] md:text-[8px] xl:text-[9px] uppercase px-2 py-1 md:px-3 md:py-1.5 border-none shadow-lg shadow-accent/20 tracking-widest">Featured_Node</Badge>
                       </div>
                    )}
                    
                    <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6">
                      <Badge className="bg-background/80 backdrop-blur-md text-foreground border-white/10 px-2 md:px-3 py-1 font-mono text-[7px] md:text-[9px] xl:text-[10px] uppercase tracking-widest">
                        {product.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-6 md:p-8 xl:p-10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4 md:mb-5">
                      <h3 className="text-lg md:text-xl xl:text-3xl font-headline font-bold tracking-tight truncate mr-4 uppercase">{product.name}</h3>
                      <div className="flex items-center gap-1 px-1.5 py-0.5 md:py-1 bg-yellow-500/10 rounded-lg border border-yellow-500/20 shrink-0">
                        <Star className="w-2.5 h-2.5 md:w-3.5 h-3.5 text-yellow-500 fill-current" />
                        <span className="text-[8px] md:text-[10px] xl:text-xs font-bold text-yellow-500">{product.rating || "5.0"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-4 text-[7px] md:text-[9px] xl:text-[10px] text-muted-foreground uppercase tracking-[0.1em] xl:tracking-[0.15em] font-bold mb-5 xl:mb-8">
                      <span className="flex items-center gap-1 md:gap-1.5"><Box className="w-3 h-3 md:w-4 h-4" /> v{product.version || "1.0.0"}</span>
                      <span className="flex items-center gap-1 md:gap-1.5 truncate"><User className="w-3 h-3 md:w-4 h-4" /> {product.developer || "Teqbasket_Core"}</span>
                    </div>

                    <p className="text-muted-foreground text-[10px] md:text-sm leading-relaxed mb-6 md:mb-8 xl:mb-10 line-clamp-3 font-light lg:pr-2">
                      {product.description || `High-performance ${product.category} logic engine built with zero-trust security patterns for enterprise scalability.`}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4 md:pt-6 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[7px] md:text-[8px] xl:text-[9px] text-muted-foreground uppercase tracking-widest font-bold mb-1 opacity-60">Acquisition Node</span>
                        <span className="text-lg md:text-2xl xl:text-4xl font-editorial text-accent leading-none">{product.price}</span>
                      </div>
                      <Button size="icon" variant="ghost" className="w-10 h-10 md:w-12 md:h-12 xl:w-14 xl:h-14 rounded-xl bg-white/5 hover:bg-primary transition-all text-primary hover:text-white group-hover:scale-110 shadow-lg">
                        <ArrowRight className="w-4 h-4 md:w-6 md:h-6" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-10 transition-opacity duration-700" />
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-20 md:mt-32 xl:mt-40 relative overflow-hidden rounded-[2rem] md:rounded-[3rem] xl:rounded-[4rem] bg-secondary/10 border border-white/5 p-8 md:p-16 xl:p-24 group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[80px] md:blur-[100px] xl:blur-[150px] rounded-full group-hover:bg-primary/10 transition-colors pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
              <div className="w-16 h-16 md:w-20 xl:w-24 md:h-20 xl:h-24 bg-background border border-primary/20 rounded-2xl md:rounded-[1.5rem] xl:rounded-[2.5rem] flex items-center justify-center mb-8 md:mb-10 xl:mb-12 group-hover:scale-110 transition-transform duration-700 shadow-[0_0_50px_rgba(20, 102, 204, 0.15)]">
                <Cpu className="w-8 h-8 md:w-10 xl:w-12 md:h-10 xl:h-12 text-primary" />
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
