import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

// Synchronized with technical IDs from the system seeder
const projects = [
  {
    id: "global-ecommerce-hub",
    title: "Global E-commerce Hub",
    category: "E-Commerce",
    image: "project-ecommerce",
    tags: ["Next.js", "Stripe", "V8"],
  },
  {
    id: "ai-support-neural-node",
    title: "AI Support Neural Node",
    category: "Artificial Intelligence",
    image: "project-fintech",
    tags: ["Genkit", "Gemini", "Firebase"],
  },
];

export function PortfolioTeaser() {
  return (
    <section className="py-24 bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-16">
          <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-4">Selected Work</p>
          <h2 className="text-4xl lg:text-5xl font-bold">Showcasing Our <span className="text-primary">Impact</span></h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {projects.map((project, index) => {
            const imgData = PlaceHolderImages.find(img => img.id === project.image);
            return (
              <div key={index} className="group relative overflow-hidden rounded-3xl bg-secondary/50 border border-border">
                <div className="aspect-[4/3] relative overflow-hidden">
                  <Image 
                    src={imgData?.imageUrl || "https://picsum.photos/seed/teq5/800/600"} 
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    data-ai-hint={imgData?.imageHint}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
                </div>
                
                <div className="p-8 absolute bottom-0 left-0 right-0">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="bg-background/80 backdrop-blur-sm border-white/10">{tag}</Badge>
                    ))}
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-accent font-medium text-sm mb-1">{project.category}</p>
                      <h3 className="text-3xl font-bold">{project.title}</h3>
                    </div>
                    <Link href={`/portfolio/${project.id}`}>
                      <Button variant="default" size="icon" className="rounded-full bg-primary hover:bg-accent transition-colors">
                        <ExternalLink className="w-5 h-5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <Link href="/portfolio">
            <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white rounded-full px-10">
              Explore Full Portfolio
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}