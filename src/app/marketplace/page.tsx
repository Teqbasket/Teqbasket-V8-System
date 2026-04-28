
'use client';

import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Filter, Download, Star, Code, Cpu, Loader2, Box, User } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useMemo } from 'react';

export default function MarketplacePage() {
  const db = useFirestore();
  
  // Only show "Live" products on the public page
  const marketplaceQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'marketplace'), where('status', '==', 'Live'));
  }, [db]);

  const { data: products, loading } = useCollection(marketplaceQuery);
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 text-primary mb-2">
                <ShoppingBag className="w-5 h-5" />
                <span className="font-semibold uppercase tracking-widest text-sm">Marketplace</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold">Premium Code Assets</h1>
              <p className="text-muted-foreground mt-4 text-lg max-w-2xl">
                Ready-to-deploy digital products, web code, and enterprise-grade system files crafted by our expert developers.
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search assets..." className="pl-10 bg-secondary/20 border-border" />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" /> Filter
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading marketplace...</p>
            </div>
          ) : !products || products.length === 0 ? (
            <div className="text-center py-20 bg-secondary/10 rounded-3xl border border-dashed border-border">
              <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-xl font-bold">No assets found</p>
              <p className="text-muted-foreground">Our marketplace is currently being updated. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <Card key={product.id} className="group glass-morphism border-border hover:border-primary/50 transition-all flex flex-col h-full">
                  <div className="aspect-video relative overflow-hidden bg-background">
                    <Image 
                      src={product.imageUrl || marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                      alt={product.name}
                      fill
                      className="object-cover opacity-60 group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="p-4 bg-background/50 backdrop-blur-md rounded-full border border-white/10 group-hover:scale-110 transition-transform">
                        <Code className="w-8 h-8 text-primary" />
                      </div>
                    </div>
                    {product.isFeatured && (
                       <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground">Featured</Badge>
                    )}
                    <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-md text-foreground">{product.category}</Badge>
                  </div>
                  
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <CardTitle className="text-xl">{product.name}</CardTitle>
                      <div className="flex items-center text-yellow-500 text-xs font-bold">
                        <Star className="w-3 h-3 fill-current mr-1" />
                        {product.rating || "5.0"}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase tracking-widest mb-4">
                      <span className="flex items-center gap-1"><Box className="w-3 h-3" /> v{product.version || "1.0.0"}</span>
                      <span className="flex items-center gap-1"><User className="w-3 h-3" /> {product.developer || "Teqbasket"}</span>
                    </div>
                    <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                      {product.description || `A professional ${product.category} solution designed with modern architecture and seamless integration capabilities.`}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-4">
                      {product.tags?.map((tag: string, i: number) => (
                        <span key={i} className="text-[9px] bg-secondary px-2 py-0.5 rounded border border-border">#{tag}</span>
                      ))}
                    </div>
                  </CardHeader>
                  
                  <CardFooter className="flex flex-col gap-4 border-t border-border mt-auto pt-6">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex flex-col">
                        <span className="text-2xl font-bold text-accent">{product.price}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{product.sales} sales</span>
                      </div>
                      <Button className="bg-primary text-white hover:bg-primary/90 rounded-full px-6 gap-2">
                        <Download className="w-4 h-4" /> Buy Asset
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
          
          <div className="mt-20 p-12 bg-primary rounded-3xl text-white flex flex-col items-center text-center">
            <Cpu className="w-16 h-16 mb-6 opacity-80" />
            <h2 className="text-3xl font-bold mb-4">Want to list your digital assets?</h2>
            <p className="text-primary-foreground/80 max-w-2xl text-lg mb-8">
              Join our marketplace and start selling your code to a global network of businesses and developers.
            </p>
            <Button size="lg" variant="secondary" className="rounded-full px-10">
              Apply as a Contributor
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
