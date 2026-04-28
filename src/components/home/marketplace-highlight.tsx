import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Star, Download, Code } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const products = [
  {
    name: "Enterprise ERP Engine",
    price: "$299",
    category: "Full Stack",
    rating: 4.9,
    image: "marketplace-code",
  },
  {
    name: "SaaS Starter Kit",
    price: "$89",
    category: "React/Node",
    rating: 4.8,
    image: "marketplace-code",
  },
  {
    name: "AI Chat Interface",
    price: "$149",
    category: "UI Components",
    rating: 5.0,
    image: "marketplace-code",
  },
];

export function MarketplaceHighlight() {
  const marketplaceImg = PlaceHolderImages.find(img => img.id === "marketplace-code");

  return (
    <section className="py-24 bg-secondary/10 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row items-center justify-between mb-16 gap-8">
          <div>
            <div className="flex items-center gap-2 text-primary mb-2">
              <ShoppingBag className="w-5 h-5" />
              <span className="font-semibold uppercase tracking-widest text-sm">Marketplace</span>
            </div>
            <h2 className="text-4xl font-bold">Premium Digital Assets</h2>
          </div>
          <Link href="/marketplace">
            <Button className="bg-primary text-white hover:bg-primary/90 rounded-full px-8">
              Browse All Assets
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <div key={index} className="group glass-morphism rounded-2xl overflow-hidden border-border hover:border-accent/50 transition-all">
              <div className="aspect-video relative overflow-hidden bg-background p-4">
                <Image 
                  src={marketplaceImg?.imageUrl || "https://picsum.photos/seed/teq7/400/300"} 
                  alt={product.name}
                  fill
                  className="object-cover opacity-60 group-hover:scale-110 transition-transform duration-700"
                  data-ai-hint="code programming"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Code className="w-12 h-12 text-primary opacity-50" />
                </div>
                <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-md text-foreground">{product.category}</Badge>
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-headline font-bold text-xl">{product.name}</h3>
                  <div className="flex items-center text-yellow-500 text-xs">
                    <Star className="w-3 h-3 fill-current mr-1" />
                    {product.rating}
                  </div>
                </div>
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                  Production-ready codebase with comprehensive documentation and modular architecture.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-accent">{product.price}</span>
                  <Button size="sm" variant="secondary" className="gap-2 group-hover:bg-primary group-hover:text-white transition-colors">
                    <Download className="w-4 h-4" />
                    Buy Now
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}