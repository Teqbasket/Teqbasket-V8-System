"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CanvasServiceIcon } from "./canvas-icons";

const services = [
  {
    title: "Web Development",
    description: "High-performance, scalable web applications built with modern frameworks like Next.js and React.",
    type: "web" as const,
    color: "hsl(216, 82%, 44%)", // primary
  },
  {
    title: "Cloud Solutions",
    description: "Expert cloud migration, management, and architecture optimization for AWS, Azure, and Google Cloud.",
    type: "cloud" as const,
    color: "hsl(190, 90%, 50%)", // accent
  },
  {
    title: "AI & Data Science",
    description: "Leverage the power of artificial intelligence to transform your business data into actionable insights.",
    type: "ai" as const,
    color: "hsl(216, 82%, 44%)",
  },
  {
    title: "CMS & CRM Solutions",
    description: "Custom management systems designed to streamline workflows and enhance customer relationship management.",
    type: "cms" as const,
    color: "hsl(190, 90%, 50%)",
  },
  {
    title: "ERP Solutions",
    description: "Comprehensive enterprise resource planning software to integrate core business processes in real-time.",
    type: "erp" as const,
    color: "hsl(216, 82%, 44%)",
  },
  {
    title: "SEO Optimization",
    description: "Advanced data-driven SEO strategies to boost search visibility and drive organic growth.",
    type: "seo" as const,
    color: "hsl(190, 90%, 50%)",
  },
  {
    title: "Cybersecurity",
    description: "Comprehensive security audits and implementation to protect your digital assets and user data.",
    type: "security" as const,
    color: "hsl(0, 84%, 60%)", // destructive/red
  },
  {
    title: "UI/UX Design",
    description: "User-centric design systems that bridge the gap between aesthetics and functionality.",
    type: "design" as const,
    color: "hsl(216, 82%, 44%)",
  },
  {
    title: "Mobile Apps",
    description: "Native and cross-platform mobile solutions designed for maximum engagement and performance.",
    type: "mobile" as const,
    color: "hsl(142, 71%, 45%)", // green
  },
];

export function ServicesOverview() {
  return (
    <section className="py-24 bg-background border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-4">Capabilities</p>
            <h2 className="text-5xl lg:text-7xl font-editorial tracking-tight uppercase mb-6">Expert <span className="text-primary">Ecosystems</span></h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.
            </p>
          </div>
          <Link href="/services" className="group flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors">
            View All Services
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="bg-secondary/10 border-white/5 hover:border-primary/50 transition-all duration-500 group tech-card-glow rounded-[2rem] overflow-hidden">
              <CardHeader className="p-8">
                <div className="mb-6 flex justify-center lg:justify-start">
                  <CanvasServiceIcon type={service.type} color={service.color} />
                </div>
                <CardTitle className="text-2xl font-headline font-bold mb-3">{service.title}</CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed pt-2 text-sm">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <Link href={`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  <button className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                    Initialize Protocol <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
