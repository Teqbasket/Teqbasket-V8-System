import { ArrowRight, CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/shared/glass';
import { Figma, Code, Bot, Database, BarChart, Shield } from 'lucide-react';

const solutions = [
    {
        icon: Package,
        title: 'Enterprise Software',
        description: 'Bespoke software solutions designed for large-scale operations, focusing on efficiency, scalability, and integration with existing enterprise systems.',
        tech: [Code, Database, Shield]
    },
    {
        icon: Bot,
        title: 'AI & Automation',
        description: 'Implementing intelligent automation and AI-driven systems to streamline complex workflows, reduce manual intervention, and unlock data-driven insights.',
        tech: [Bot, BarChart, Code]
    },
    {
        icon: Figma,
        title: 'Digital Product Design',
        description: 'Crafting intuitive and engaging user experiences (UX/UI) for web and mobile applications, ensuring high user adoption and satisfaction.',
        tech: [Figma, Code]
    },
    {
        icon: Code,
        title: 'Web & Mobile Apps',
        description: 'Developing high-performance, cross-platform applications with a focus on modern architecture, responsive design, and seamless user journeys.',
        tech: [Code, Figma, Database]
    },
    {
        icon: Database,
        title: 'Data Engineering',
        description: 'Building robust data pipelines and infrastructure to manage, process, and analyze large volumes of data for business intelligence and analytics.',
        tech: [Database, BarChart, Shield]
    },
    {
        icon: Shield,
        title: 'Cybersecurity',
        description: 'Providing comprehensive security audits, threat modeling, and implementation of security protocols to protect digital assets and ensure compliance.',
        tech: [Shield, Code, Database]
    }
];

export function SystemsShowcase() {
    return (
        <section className="py-24 sm:py-32">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-16">
                    <div className="max-w-2xl">
                        <Badge variant="outline" className="mb-4">Our Solutions</Badge>
                        <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[1.1]">
                            What We Do
                        </h2>
                    </div>
                    <div className="max-w-xl text-lg text-muted-foreground pt-2">
                        <p>We deliver bespoke, high-performance software systems engineered for scalability and strategic impact. Our solutions are crafted to evolve with your business, ensuring long-term competitive advantage.</p>
                        <Button asChild variant="outline" className="mt-6 gap-2">
                            <Link href="/solutions">
                                Explore All Solutions <ArrowRight className="w-4 h-4" />
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="flex overflow-x-auto custom-scrollbar gap-8 pb-6 -mx-4 px-4">
                    {solutions.map((solution) => (
                      <div key={solution.title} className="w-[90vw] md:w-[400px] flex-shrink-0">
                        <GlassCard className="p-8 flex flex-col h-full group">
                            <div className="flex-1">
                                <div className="p-3 bg-primary/10 rounded-xl inline-block mb-6 border border-primary/20">
                                    <solution.icon className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="text-2xl font-black tracking-tight uppercase mb-3">{solution.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">{solution.description}</p>
                            </div>
                            <div className="mt-8 flex items-center justify-between">
                                <div className="flex -space-x-2">
                                    {solution.tech.map((TechIcon, index) => (
                                        <div key={index} className="h-8 w-8 bg-background rounded-full flex items-center justify-center border-2 border-primary/10">
                                            <TechIcon className="w-4 h-4 text-primary/80" />
                                        </div>
                                    ))}
                                </div>
                                <ArrowRight className="w-6 h-6 text-primary/30 group-hover:text-primary group-hover:translate-x-1 transition-transform" />
                            </div>
                        </GlassCard>
                      </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
