'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/shared/glass';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { db } from '@/core/firebase/client';
import { BookingModal } from '@/components/modals/booking-modal';

function getPackageFeatures(pkg: any): string[] {
  return Array.isArray(pkg?.metadata?.features)
    ? pkg.metadata.features
    : [];
}

function getPackagePrice(pkg: any): string {
  const value = pkg?.metadata?.monthlyPrice ?? pkg?.metadata?.basePrice;

  if (value === undefined || value === null || value === '') {
    return 'Custom';
  }

  if (typeof value === 'number') {
    return `$${value.toLocaleString()}`;
  }

  const price = String(value);

  if (price.startsWith('$') || price.toLowerCase() === 'custom') {
    return price;
  }

  return `$${price}`;
}

function getPackagePeriod(pkg: any): string {
  if (
    pkg?.metadata?.monthlyPrice !== undefined &&
    pkg?.metadata?.monthlyPrice !== null
  ) {
    return '/mo';
  }

  return pkg?.period || '';
}

export function PricingShowcase() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
    null
  );
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [queryError, setQueryError] = useState<any>(null);

  useEffect(() => {
    if (!db) {
      setLoadingPackages(false);
      return;
    }

    const q = query(
      collection(db, 'managed_content'),
      where('category', '==', 'PACKAGES'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const packagesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setPackages(packagesData);
        setQueryError(null);
        setLoadingPackages(false);
      },
      (error) => {
        console.error('Firebase pricing snapshot error:', error);
        setQueryError(error);
        setLoadingPackages(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleBookNow = (packageId: string) => {
    setSelectedPackageId(packageId);
    setIsBookingModalOpen(true);
  };

  const renderPackageCard = (pkg: any, duplicate = false) => {
    const features = getPackageFeatures(pkg).slice(0, 6);
    const isPopular = pkg.metadata?.isPopular === true;

    return (
      <GlassCard
        className={cn(
          'package-card relative flex flex-col rounded-[1.75rem] border p-6',
          isPopular
            ? 'border-amber-400 bg-[#082A52] text-white shadow-[0_18px_45px_rgba(8,42,82,0.35)]'
            : 'border-border/60 bg-card/90'
        )}
      >
        {isPopular && (
          <Badge className="popular-badge absolute left-6 top-3 z-20 bg-amber-400 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-[#082A52]">
            Popular
          </Badge>
        )}

        <div className={cn('package-card-content flex-1', isPopular && 'pt-7')}>
          <h3
            className={cn(
              'mb-2 text-xl font-black uppercase leading-tight tracking-tight sm:text-[22px]',
              isPopular ? 'text-white' : 'text-foreground'
            )}
          >
            {pkg.title || 'Pricing Package'}
          </h3>

          {pkg.description && (
            <p
              className={cn(
                'mb-4 line-clamp-3 text-xs leading-relaxed',
                isPopular ? 'text-white/75' : 'text-muted-foreground'
              )}
            >
              {pkg.description}
            </p>
          )}

          <div className="mb-5 flex items-baseline gap-2">
            <span
              className={cn(
                'text-3xl font-black tracking-tighter',
                isPopular ? 'text-amber-300' : 'text-primary'
              )}
            >
              {getPackagePrice(pkg)}
            </span>

            {getPackagePeriod(pkg) && (
              <span
                className={cn(
                  'text-xs font-medium',
                  isPopular ? 'text-white/60' : 'text-muted-foreground'
                )}
              >
                {getPackagePeriod(pkg)}
              </span>
            )}
          </div>

          <ul className="space-y-2.5">
            {features.map((item, index) => (
              <li
                key={`${pkg.id}-feature-${index}`}
                className="flex items-start gap-2.5"
              >
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                <span
                  className={cn(
                    'text-[11px] leading-snug',
                    isPopular
                      ? 'font-medium text-white/90'
                      : 'font-medium text-foreground'
                  )}
                >
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="package-card-actions mt-auto shrink-0 pt-5">
          <Button
            size="sm"
            tabIndex={duplicate ? -1 : undefined}
            onClick={() => handleBookNow(pkg.id)}
            className={cn(
              'h-9 w-full gap-2 rounded-xl px-4 text-[9px] font-black uppercase tracking-widest',
              isPopular && 'bg-amber-400 text-[#082A52] hover:bg-amber-300'
            )}
          >
            Book Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>

          <div className="mt-1 text-center">
            <Button
              variant="link"
              size="sm"
              tabIndex={duplicate ? -1 : undefined}
              onClick={() => setSelectedPackage(pkg)}
              className={cn(
                'h-7 text-[9px] font-black uppercase tracking-widest',
                isPopular && 'text-amber-300'
              )}
            >
              Read More
            </Button>
          </div>
        </div>
      </GlassCard>
    );
  };

  if (loadingPackages) {
    return (
      <section className="bg-background py-20">
        <div className="container mx-auto px-4 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading pricing packages...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden bg-background py-20 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <Badge variant="outline" className="mb-4">
            Website Packages
          </Badge>

          <h2 className="text-gradient text-4xl font-black leading-tight tracking-tighter md:text-5xl">
            Engineered for Growth
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            Transparent pricing for solutions that scale with your business.
          </p>
        </div>

        {queryError && (
          <p className="mb-8 text-center text-sm text-destructive">
            Pricing packages could not be loaded. Check the Firestore query and
            index.
          </p>
        )}

        {!queryError && packages.length === 0 && (
          <p className="mb-8 text-center text-sm text-muted-foreground">
            No published pricing packages are available right now.
          </p>
        )}

        {packages.length > 0 && (
          <>
            <div className="pricing-swipe-hint mb-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground md:hidden">
              <ChevronLeft className="h-4 w-4 animate-swipe-left" />
              <span>Swipe to explore packages</span>
              <ChevronRight className="h-4 w-4 animate-swipe-right" />
            </div>

            <div
              className="pricing-marquee"
              role="region"
              aria-label="Pricing packages"
              tabIndex={0}
            >
              <div className="pricing-marquee-track">
                <div className="pricing-marquee-group">
                  {packages.map((pkg) => (
                    <div
                      key={`original-${pkg.id}`}
                      className="package-slide shrink-0"
                    >
                      {renderPackageCard(pkg)}
                    </div>
                  ))}
                </div>

                <div
                  className="pricing-marquee-group pricing-marquee-duplicate"
                  aria-hidden="true"
                >
                  {packages.map((pkg) => (
                    <div
                      key={`duplicate-${pkg.id}`}
                      className="package-slide shrink-0"
                    >
                      {renderPackageCard(pkg, true)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {selectedPackage && (
          <Dialog
            open={!!selectedPackage}
            onOpenChange={(isOpen) => {
              if (!isOpen) setSelectedPackage(null);
            }}
          >
            <DialogContent className="glass-card w-[90vw] max-w-lg rounded-3xl border-primary/20">
              <DialogHeader>
                <Badge
                  className={cn(
                    'mb-4 w-fit',
                    selectedPackage.metadata?.isPopular
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  )}
                >
                  {selectedPackage.title || 'Pricing Package'}
                </Badge>

                <DialogTitle className="text-3xl font-black uppercase tracking-tighter">
                  {selectedPackage.title || 'Pricing Package'}
                </DialogTitle>

                <DialogDescription className="pt-2 text-base text-muted-foreground">
                  {selectedPackage.description || 'Package details'}
                </DialogDescription>
              </DialogHeader>

              <div className="py-6">
                <div className="mb-6 flex items-baseline gap-2">
                  <span className="text-4xl font-black tracking-tighter text-primary">
                    {getPackagePrice(selectedPackage)}
                  </span>

                  {getPackagePeriod(selectedPackage) && (
                    <span className="text-sm font-medium text-muted-foreground">
                      {getPackagePeriod(selectedPackage)}
                    </span>
                  )}
                </div>

                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Package Features
                </h4>

                <ul className="max-h-72 space-y-3 overflow-y-auto pr-2">
                  {getPackageFeatures(selectedPackage).map((item, index) => (
                    <li
                      key={`${selectedPackage.id}-detail-${index}`}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                      <span className="text-sm font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <DialogFooter className="gap-3 sm:justify-start">
                <Button
                  size="sm"
                  onClick={() => {
                    const packageId = selectedPackage.id;
                    setSelectedPackage(null);
                    handleBookNow(packageId);
                  }}
                  className="h-9 w-full gap-2 rounded-xl px-4 text-[9px] font-black uppercase tracking-widest sm:w-auto"
                >
                  Book Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>

                <Button
                  variant="ghost"
                  className="w-full sm:w-auto"
                  onClick={() => setSelectedPackage(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <BookingModal
        isOpen={isBookingModalOpen}
        onOpenChange={setIsBookingModalOpen}
        packageId={selectedPackageId || undefined}
      />

      <style jsx global>{`
        .pricing-marquee {
          width: 100%;
          overflow: hidden;
        }

        .pricing-marquee-track {
          display: flex;
          width: max-content;
          animation: pricing-marquee-scroll 70s linear infinite;
        }

        .pricing-marquee-group {
          display: flex;
          flex: 0 0 auto;
          gap: 1.25rem;
          padding-right: 1.25rem;
        }

        .package-slide {
          width: 270px;
          height: 590px;
        }

        .package-card {
          width: 100%;
          height: 100%;
        }

        .pricing-marquee:hover .pricing-marquee-track {
          animation-play-state: paused;
        }

        .popular-badge {
          animation: popular-glow 2.5s ease-in-out infinite;
        }

        .animate-swipe-left {
          animation: swipe-left 1.4s ease-in-out infinite;
        }

        .animate-swipe-right {
          animation: swipe-right 1.4s ease-in-out infinite;
        }

        @keyframes pricing-marquee-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes popular-glow {
          0%,
          100% {
            transform: scale(1);
            box-shadow: 0 4px 12px rgba(251, 191, 36, 0.2);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 6px 18px rgba(251, 191, 36, 0.55);
          }
        }

        @keyframes swipe-left {
          0%,
          100% {
            transform: translateX(0);
            opacity: 0.55;
          }
          50% {
            transform: translateX(-4px);
            opacity: 1;
          }
        }

        @keyframes swipe-right {
          0%,
          100% {
            transform: translateX(0);
            opacity: 0.55;
          }
          50% {
            transform: translateX(4px);
            opacity: 1;
          }
        }

        @media (max-width: 767px) {
          .pricing-marquee {
            overflow-x: auto;
            overflow-y: hidden;
            scrollbar-width: none;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
          }

          .pricing-marquee::-webkit-scrollbar {
            display: none;
          }

          .pricing-marquee-track {
            width: max-content;
            animation: none;
          }

          .pricing-marquee-group {
            gap: 0.75rem;
            padding-right: 0.75rem;
          }

          .pricing-marquee-duplicate {
            display: none;
          }

          .package-slide {
            width: 41vw;
            min-width: 140px;
            max-width: 180px;
            height: 570px;
            scroll-snap-align: start;
          }

          .package-slide .package-card {
            height: 100%;
            padding: 0.85rem;
          }

          .package-card-content {
            min-height: 0;
          }

          .package-card-actions {
            padding-top: 0.75rem;
          }

          .pricing-marquee:hover .pricing-marquee-track {
            animation-play-state: running;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pricing-marquee-track,
          .popular-badge,
          .animate-swipe-left,
          .animate-swipe-right {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}