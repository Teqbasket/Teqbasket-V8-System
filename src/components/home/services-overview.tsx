
"use client";

import { useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, where, orderBy, limit, doc } from 'firebase/firestore';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { CanvasServiceIcon } from "./canvas-icons";

export function ServicesOverview() {
  const db = useFirestore();
  
  const settingsRef = useMemo(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const servicesQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'services'), 
      where('status', '==', 'Active'),
      orderBy('priority', 'asc'),
      limit(9)
    );
  }, [db]);

  const { data: services, loading } = useCollection(servicesQuery);

  const displayTitle = settings?.servicesTitle || "Expert";
  const displayAccent = settings?.servicesAccent || "Ecosystems";
  const displaySubtitle = settings?.servicesSubtitle || "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.";

  return (
    <section className="py-20 lg:py-24 bg-background border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-16">
          <div className="max-w-2xl">
            <p className="text-accent font-semibold uppercase tracking-widest text-[10px] lg:text-sm mb-4">Capabilities</p>
            <h2 className="text-4xl lg:text-7xl font-editorial tracking-tight uppercase mb-6">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-muted-foreground text-base lg:text-lg leading-relaxed">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/services" className="group flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors text-sm">
            View All Services
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !services || services.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-[1.5rem] lg:rounded-[2rem]">
            <p className="text-muted-foreground italic text-sm">No active services defined in the catalog.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {services.map((service: any, index) => (
              <Card key={index} className="bg-secondary/10 border-white/5 hover:border-primary/50 transition-all duration-500 group tech-card-glow rounded-[1.5rem] lg:rounded-[2rem] overflow-hidden">
                <CardHeader className="p-6 lg:p-8">
                  <div className="mb-6 flex justify-center lg:justify-start">
                    <CanvasServiceIcon 
                      type={(service.icon?.toLowerCase() as any) || "web"} 
                      color={service.color || "hsl(var(--primary))"} 
                    />
                  </div>
                  <CardTitle className="text-xl lg:text-2xl font-headline font-bold mb-3">{service.title}</CardTitle>
                  <CardDescription className="text-muted-foreground leading-relaxed pt-2 text-sm">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-6 pb-6 lg:px-8 lg:pb-8">
                  <Link href={`/services/${service.id}`}>
                    <button className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                      Initialize Protocol <ArrowRight className="w-4 h-4" />
                    </button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
