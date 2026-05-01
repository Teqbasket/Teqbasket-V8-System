"use client";

import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { CanvasServiceIcon } from "./canvas-icons";

export function ServicesOverview() {
  const db = useFirestore();
  
  const settingsRef = useMemoFirebase(() => db ? doc(db, "settings", "homepage") : null, [db]);
  const { data: settings } = useDoc(settingsRef);

  const servicesQuery = useMemoFirebase(() => {
    if (!db) return null;
    // Explicitly filtering for isActive == true to satisfy Query-Aware Permissions (QAPs)
    // in firestore.rules for unauthenticated discovery.
    return query(
      collection(db, 'services'), 
      where('isActive', '==', true),
      orderBy('priority', 'asc'),
      limit(9)
    );
  }, [db]);

  const { data: services, isLoading } = useCollection(servicesQuery);

  const displayTitle = settings?.servicesTitle || "Expert";
  const displayAccent = settings?.servicesAccent || "Ecosystems";
  const displaySubtitle = settings?.servicesSubtitle || "We provide a full spectrum of IT services tailored to modern enterprises, powered by our custom high-performance V8 runtime architecture.";

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-background border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 md:mb-16">
          <div className="max-w-2xl">
            <p className="text-accent font-semibold uppercase tracking-widest text-[8px] sm:text-[10px] lg:text-sm mb-4">Capabilities</p>
            <h2 className="text-3xl sm:text-5xl lg:text-7xl font-editorial tracking-tighter uppercase mb-4 sm:mb-6 leading-[0.9] lg:leading-none">
              {displayTitle} <span className="text-primary">{displayAccent}</span>
            </h2>
            <p className="text-xs sm:text-sm lg:text-lg text-muted-foreground leading-relaxed font-light">
              {displaySubtitle}
            </p>
          </div>
          <Link href="/services" className="group flex items-center gap-2 text-primary font-bold hover:text-accent transition-colors text-[10px] sm:text-sm uppercase tracking-widest">
            Registry Catalog
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !services || services.length === 0 ? (
          <div className="text-center py-16 sm:py-20 border border-dashed border-white/10 rounded-[1.5rem] lg:rounded-[2rem]">
            <p className="text-muted-foreground text-xs italic">Catalog is currently offline or empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {services.map((service: any, index) => (
              <Card key={service.id || index} className="bg-secondary/10 border-white/5 hover:border-primary/50 transition-all duration-500 group tech-card-glow rounded-[1.2rem] lg:rounded-[2rem] overflow-hidden">
                <CardHeader className="p-6 sm:p-8">
                  <div className="mb-6 flex justify-center lg:justify-start scale-75 sm:scale-100 origin-center lg:origin-left">
                    <CanvasServiceIcon 
                      type={(service.icon?.toLowerCase() as any) || "web"} 
                      color={service.color || "hsl(var(--primary))"} 
                    />
                  </div>
                  <CardTitle className="text-lg sm:text-xl lg:text-2xl font-headline font-bold mb-2 sm:mb-3 truncate">{service.title}</CardTitle>
                  <CardDescription className="text-muted-foreground leading-relaxed text-[11px] sm:text-xs lg:text-sm line-clamp-3">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
                  <Link href={`/services/${service.id}`}>
                    <button className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all">
                      Initialize Protocol <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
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