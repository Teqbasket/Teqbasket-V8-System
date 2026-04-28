import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Code, Cloud, Database, Layout, Shield, Smartphone, ArrowRight, Brain } from "lucide-react";
import Link from "next/link";

const services = [
  {
    title: "Web Development",
    description: "High-performance, scalable web applications built with modern frameworks like Next.js and React.",
    icon: <Code className="w-8 h-8 animate-pulse" />,
    color: "text-blue-500",
  },
  {
    title: "Cloud Solutions",
    description: "Expert cloud migration, management, and architecture optimization for AWS, Azure, and Google Cloud.",
    icon: <Cloud className="w-8 h-8" />,
    color: "text-cyan-400",
  },
  {
    title: "AI & Data Science",
    description: "Leverage the power of artificial intelligence to transform your business data into actionable insights.",
    icon: <Brain className="w-8 h-8 animate-pulse" />,
    color: "text-indigo-500",
  },
  {
    title: "UI/UX Design",
    description: "User-centric design systems that bridge the gap between aesthetics and functionality.",
    icon: <Layout className="w-8 h-8" />,
    color: "text-accent",
  },
  {
    title: "Cybersecurity",
    description: "Comprehensive security audits and implementation to protect your digital assets and user data.",
    icon: <Shield className="w-8 h-8" />,
    color: "text-red-400",
  },
  {
    title: "Mobile Apps",
    description: "Native and cross-platform mobile solutions designed for maximum engagement and performance.",
    icon: <Smartphone className="w-8 h-8" />,
    color: "text-green-400",
  },
];

export function ServicesOverview() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-4">What we do</p>
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Expert Solutions for Your <span className="text-primary">Tech Ecosystem</span></h2>
            <p className="text-muted-foreground text-lg">
              We provide a full spectrum of IT services tailored to modern enterprises, ensuring your technology stacks are robust, scalable, and secure.
            </p>
          </div>
          <Link href="/services" className="group flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors">
            View All Services
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card key={index} className="bg-secondary/20 border-border hover:border-primary/50 transition-all duration-300 group hover:-translate-y-2">
              <CardHeader>
                <div className={`p-4 bg-background rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform ${service.color}`}>
                  {service.icon}
                </div>
                <CardTitle className="text-2xl">{service.title}</CardTitle>
                <CardDescription className="text-muted-foreground leading-relaxed pt-2">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  <button className="text-sm font-semibold text-primary flex items-center gap-2 hover:gap-3 transition-all">
                    Learn more <ArrowRight className="w-4 h-4" />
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
