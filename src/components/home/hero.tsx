
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Code, Shield, Zap } from "lucide-react";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden hero-gradient min-h-[90vh] flex items-center">
      {/* Code-Generated Background - Zero External Images */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        {/* Primary Glow Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Tech Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.1]" 
          style={{ 
            backgroundImage: `radial-gradient(circle at 2px 2px, hsl(var(--primary)) 1px, transparent 0)`,
            backgroundSize: '48px 48px' 
          }} 
        />

        {/* Dynamic SVG Geometric Overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="largeGrid" width="200" height="200" patternUnits="userSpaceOnUse">
              <path d="M 200 0 L 0 0 0 200" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#largeGrid)" />
          
          {/* Decorative Lines */}
          <line x1="0" y1="20%" x2="100%" y2="25%" stroke="currentColor" strokeWidth="0.5" strokeDasharray="10,10" />
          <line x1="100%" y1="70%" x2="0" y2="80%" stroke="currentColor" strokeWidth="0.5" strokeDasharray="5,15" />
        </svg>

        {/* Moving Light Streaks */}
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent -rotate-12 transform translate-y-[-50%] animate-pulse" />
        <div className="absolute bottom-1/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent rotate-6 transform translate-y-[50%] animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="flex flex-col items-start gap-6 animate-fade-in-up">
          <Badge variant="outline" className="border-accent/30 text-accent px-4 py-1.5 rounded-full bg-accent/5 backdrop-blur-sm">
            <Zap className="w-3 h-3 mr-2" />
            Next-Generation Software Solutions
          </Badge>
          
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
            We Architect <span className="gradient-text">Digital Excellence</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
            Empowering businesses with custom software development, high-performance cloud infrastructure, and innovative digital product marketplaces.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-4">
            <Link href="/services">
              <Button size="lg" className="bg-primary text-white h-14 px-8 rounded-full shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                Explore Services
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/portfolio">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-full border-border hover:bg-white/5 backdrop-blur-sm">
                View Portfolio
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center gap-8 mt-8 pt-8 border-t border-border w-full">
            <div className="flex flex-col">
              <span className="text-2xl font-headline font-bold">150+</span>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">Projects Done</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-headline font-bold">45+</span>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">Team Experts</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-headline font-bold">98%</span>
              <span className="text-xs text-muted-foreground uppercase tracking-widest">Success Rate</span>
            </div>
          </div>
        </div>
        
        <div className="relative lg:block hidden animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          <div className="relative glass-morphism p-4 rounded-2xl border-white/20 shadow-2xl">
            <div className="bg-secondary p-8 rounded-xl border border-border">
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                </div>
                <div className="text-xs text-muted-foreground font-code">teqbasket-solutions.tsx</div>
              </div>
              <pre className="font-code text-sm text-primary/80 overflow-hidden leading-relaxed">
                <code>{`const Innovate = (vision) => {
  return vision.map(idea => ({
    status: 'OPTIMIZED',
    performance: 1.0,
    impact: 'MASSIVE'
  }));
};

// Start your journey with us
Teqbasket.solutions.create({
  client: 'You',
  strategy: 'Unstoppable'
});`}</code>
              </pre>
            </div>
          </div>
          
          {/* Floating elements */}
          <div className="absolute -bottom-6 -left-6 glass-morphism p-4 rounded-xl flex items-center gap-3 shadow-xl animate-bounce" style={{ animationDuration: '4s' }}>
            <div className="p-2 bg-accent/20 rounded-lg">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Security</p>
              <p className="text-sm font-bold">Enterprise Grade</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
