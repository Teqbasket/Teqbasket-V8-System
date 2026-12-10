'use client';

import { useState } from 'react';
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { GlassCard } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';

export function PricingShowcase() {
    const [selectedPackage, setSelectedPackage] = useState<any>(null);

    const { data: packages, loading: loadingPackages } = useQueryMesh<any>(
        'managed_content',
        [where('category', '==', 'PRICING_PACKAGE'), orderBy('order', 'asc')],
        10
    );

    if (loadingPackages) {
        return (
            <section className="py-24 sm:py-32 bg-background">
                <div className="container mx-auto px-4 text-center">
                    <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
                    <p className="mt-4 text-muted-foreground">Syncing growth engines...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="py-24 sm:py-32 bg-background">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto text-center mb-16">
                    <Badge variant="outline" className="mb-4">Website Packages</Badge>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-gradient leading-[1.1]">
                        Engineered for Growth
                    </h2>
                    <p className="max-w-xl mx-auto mt-4 text-lg text-muted-foreground">
                        Transparent pricing for solutions that scale with you. From initial launch to enterprise-level systems.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                    {packages.map((pkg: any) => (
                        <GlassCard key={pkg.name} className={cn(
                            "p-8 rounded-[2.5rem] flex flex-col h-full relative",
                            pkg.popular && "border-primary/50"
                        )}>
                            {pkg.popular && (
                                <Badge className="absolute -top-3 left-8 bg-primary text-primary-foreground font-black uppercase tracking-widest">Popular</Badge>
                            )}
                            
                            <div className="flex-1">
                                <h3 className="text-3xl font-black tracking-tight uppercase mb-2">{pkg.name}</h3>
                                
                                <div className="flex items-baseline gap-2 mb-8">
                                    <span className="text-4xl font-black text-primary tracking-tighter">{pkg.price}</span>
                                    {pkg.period && <span className="text-sm font-medium text-muted-foreground">{pkg.period}</span>}
                                </div>

                                <ul className="space-y-4">
                                    {pkg.included.slice(0, 4).map((item: string, i: number) => (
                                        <li key={i} className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                            <span className="text-sm font-medium">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-10">
                                <Button asChild size="lg" className="w-full font-black uppercase text-sm tracking-widest gap-2">
                                    <Link href={pkg.href}>Book Now <ArrowRight className="w-4 h-4" /></Link>
                                </Button>
                                <div className="text-center mt-2">
                                    <Button variant="link" size="sm" onClick={() => setSelectedPackage(pkg)}>
                                        Read More
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>
                    ))}
                </div>

                {selectedPackage && (
                    <Dialog open={!!selectedPackage} onOpenChange={(isOpen) => !isOpen && setSelectedPackage(null)}>
                        <DialogContent className="glass-card max-w-lg w-[90vw] rounded-3xl border-primary/20">
                            <DialogHeader>
                                <Badge className={cn("w-fit mb-4", selectedPackage.popular ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                                    {selectedPackage.name}
                                </Badge>
                                <DialogTitle className="text-3xl font-black tracking-tighter uppercase">{selectedPackage.name}</DialogTitle>
                                <DialogDescription className="pt-2 text-base text-muted-foreground">
                                    {selectedPackage.description}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6">
                                <div className="flex items-baseline gap-2 mb-6">
                                    <span className="text-4xl font-black text-primary tracking-tighter">{selectedPackage.price}</span>
                                    {selectedPackage.period && <span className="text-sm font-medium text-muted-foreground">{selectedPackage.period}</span>}
                                </div>
                                <h4 className="font-bold mb-4 uppercase text-sm tracking-wider text-muted-foreground">Full Feature Set:</h4>
                                <ul className="space-y-3">
                                    {selectedPackage.included.map((item: any, i: number) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm font-medium">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <DialogFooter className="sm:justify-start gap-3">
                                <Button asChild size="lg" className="w-full sm:w-auto font-black uppercase text-sm tracking-widest gap-2">
                                    <Link href={selectedPackage.href}>Book Now</Link>
                                </Button>
                                <Button variant="ghost" className="w-full sm:w-auto" onClick={() => setSelectedPackage(null)}>Close</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
        </section>
    );
}
