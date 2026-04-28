import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingBag, Search, Filter, Download, Star, Code, Cpu } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const products = [
  { id: 1, name: "Enterprise ERP Engine", price: "$299", category: "Full Stack", rating: 4.9, sales: 124 },
  { id: 2, name: "SaaS Starter Kit", price: "$89", category: "React/Node", rating: 4.8, sales: 542 },
  { id: 3, name: "AI Chat Interface", price: "$149", category: "UI Components", rating: 5.0, sales: 89 },
  { id: 4, name: "Cloud Dashboard Template", price: "$59", category: "Design", rating: 4.7, sales: 215 },
  { id: 5, name: "Security Audit Tool", price: "$199", category: "Cybersecurity", rating: 4.9, sales: 45 },
  { id: 6, name: "Mobile App Template", price: "$129", category: "Mobile", rating: 4.6, sales: 132 },
];

export default function MarketplacePage() {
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

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <Card key={product.id} className="group glass-morphism border-border hover:border-primary/50 transition-all">
                <div className="aspect-video relative overflow-hidden bg-background">
                  <Image 
                    src={marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                    alt={product.name}
                    fill
                    className="object-cover opacity-60 group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="p-4 bg-background/50 backdrop-blur-md rounded-full border border-white/10 group-hover:scale-110 transition-transform">
                      <Code className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                  <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-md text-foreground">{product.category}</Badge>
                </div>
                
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-xl">{product.name}</CardTitle>
                    <div className="flex items-center text-yellow-500 text-xs font-bold">
                      <Star className="w-3 h-3 fill-current mr-1" />
                      {product.rating}
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                    A professional {product.category} solution designed with modern architecture and seamless integration capabilities.
                  </p>
                </CardHeader>
                
                <CardFooter className="flex flex-col gap-4 border-t border-border mt-2 pt-6">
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