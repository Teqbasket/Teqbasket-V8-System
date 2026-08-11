'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, ArrowRight, Github } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl space-y-8 animate-in fade-in duration-1000">
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl md:text-7xl font-bold tracking-tighter">New Website <span className="text-primary">Starter</span></h1>
          <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed">
            The project has been reset. You now have a clean canvas to build your next high-performance digital experience.
          </p>
        </div>

        <Card className="bg-secondary/10 border-border overflow-hidden">
          <CardContent className="p-8 space-y-6">
            <p className="text-sm text-muted-foreground italic">
              "Legacy V8 Ecosystem files have been decommissioned. The administrative terminal is currently locked."
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/docs/api" className="w-full sm:w-auto">
                <Button size="lg" className="w-full gap-2 font-bold px-8">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto gap-2">
                <Github className="w-4 h-4" /> Source
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
