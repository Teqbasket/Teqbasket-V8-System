'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Check, 
  ChevronRight, 
  Zap, 
  ShieldCheck, 
  Loader2, 
  CreditCard,
  Target,
  ShoppingCart,
  Briefcase,
  Monitor,
  Smartphone,
  Globe,
  Settings,
  Cpu,
  Layers,
  Search,
  MessageSquare,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingModal } from '@/components/modals/booking-modal';
import { Badge } from '@/components/ui/badge';

/**
 * APN Pricing & Investment Mesh
 * Refined card layouts and vertical hierarchy for enterprise engagement.
 */

const PACKAGES = [
  {
    id: '1',
    number: '1',
    title: 'LANDING PAGE WEBSITE',
    price: '200',
    color: 'bg-blue-600',
    borderColor: 'border-blue-600/30',
    textColor: 'text-blue-600',
    icon: Zap,
    features: [
      'MODERN PREMIUM DESIGN',
      'MOBILE RESPONSIVE',
      'CONTACT FORM',
      'SOCIAL MEDIA LINKS',
      'WHATSAPP INTEGRATION',
      'BASIC SEO SETUP',
      'SSL CONFIGURATION',
      'FREE DOMAIN (1 YEAR)',
      'FREE HOSTING (1 YEAR)'
    ]
  },
  {
    id: '2',
    number: '2',
    title: 'WOOCOMMERCE WEBSITE',
    price: '350',
    color: 'bg-apn-cyan',
    borderColor: 'border-apn-cyan/30',
    textColor: 'text-apn-cyan',
    icon: ShoppingCart,
    features: [
      'CUSTOM STORE DESIGN',
      'ADMIN DASHBOARD',
      '+20 PRODUCTS',
      'SHOPPING CART',
      'SECURE CHECKOUT',
      'BASIC PAYMENT INTEGRATION',
      'PRODUCT CATEGORIES',
      'CUSTOMER ACCOUNTS',
      'ORDER MANAGEMENT',
      'BASIC SEO'
    ]
  },
  {
    id: '3',
    number: '3',
    title: 'BUSINESS WEBSITE',
    price: '550',
    color: 'bg-primary',
    borderColor: 'border-primary/30',
    textColor: 'text-primary',
    isPopular: true,
    icon: Briefcase,
    features: [
      'UP TO 15 PAGES',
      'CMS DASHBOARD',
      'BLOG SYSTEM',
      'BOOKING FORM',
      'GALLERY',
      'TEAM PAGE',
      'PORTFOLIO',
      'GOOGLE ANALYTICS',
      'ADVANCED SEO',
      'PERFORMANCE OPTIMIZATION'
    ]
  },
  {
    id: '4',
    number: '4',
    title: 'CUSTOM WEB APPLICATION',
    price: '800',
    color: 'bg-indigo-600',
    borderColor: 'border-indigo-600/30',
    textColor: 'text-indigo-600',
    icon: Globe,
    features: [
      'CUSTOM DASHBOARD',
      'CLIENT PORTAL',
      'ADMIN PORTAL',
      'USER ROLES',
      'DATABASE DESIGN',
      'API INTEGRATION',
      'STRIPE PAYMENTS',
      'REPORTS & ANALYTICS',
      'SECURE LOGIN',
      'ONGOING SUPPORT'
    ]
  }
];

export function PricingShowcase() {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSelect = (id: string) => {
    setSelectedPackageId(id);
    setIsModalOpen(true);
  };

  return (
    <section className="py-32 relative overflow-hidden bg-secondary/5" id="pricing-mesh">
      <div className="max-w-[1440px] mx-auto px-6 space-y-24">
        
        {/* Header Node */}
        <div className="text-center space-y-6 animate-fade-in-up">
           <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/5 rounded-full border border-primary/10 text-[9px] font-black text-primary uppercase tracking-[0.35em] mb-4">
              <CreditCard className="w-4 h-4 text-primary" /> Capital Mesh Protocol
           </div>
           <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-none font-headline">
              WEBSITE PACKAGES
           </h2>
           <p className="text-[10px] md:text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground max-w-xl mx-auto opacity-70">
              Select the technical engineering tier for your specific operational objectives.
           </p>
        </div>

        {/* Pricing Grid Mesh */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {PACKAGES.map((pkg) => (
            <div 
              key={pkg.id}
              onClick={() => handleSelect(pkg.id)}
              className={cn(
                "group flex flex-col bg-card rounded-[3.5rem] border transition-all duration-700 cursor-pointer overflow-hidden",
                pkg.isPopular 
                  ? "border-primary shadow-[0_40px_100px_-20px_rgba(var(--primary),0.2)] scale-[1.05] z-10" 
                  : "border-border/40 shadow-xl hover:shadow-2xl hover:-translate-y-2 hover:border-primary/20"
              )}
            >
              {/* Colored Header Node */}
              <div className={cn("p-8 flex items-center justify-between text-white", pkg.color)}>
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-sm shadow-lg">
                      {pkg.number}
                   </div>
                   <h3 className="font-black text-[11px] uppercase tracking-widest truncate leading-none">{pkg.title}</h3>
                 </div>
                 {pkg.isPopular && <Star className="w-5 h-5 fill-white animate-pulse" />}
              </div>

              {/* Price Content Node */}
              <div className="p-10 md:p-12 flex flex-col flex-1 bg-card">
                 <div className="text-center mb-12">
                    <p className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground mb-3 opacity-60">STARTING FROM</p>
                    <div className="flex items-center justify-center gap-1.5">
                       <span className="text-4xl font-black text-primary">$</span>
                       <span className="text-7xl font-black tracking-tighter text-foreground font-headline leading-none">{pkg.price}</span>
                       <span className="text-xs font-black text-muted-foreground uppercase tracking-widest mt-6 ml-1 opacity-80">CAD</span>
                    </div>
                 </div>

                 {/* Feature Ledger */}
                 <div className="space-y-5 flex-1">
                    {pkg.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-4">
                         <div className={cn("mt-1.5 rounded-sm p-0.5 shrink-0", pkg.textColor, "bg-current bg-opacity-10")}>
                            <Check className="w-3 h-3" strokeWidth={5} />
                         </div>
                         <span className="text-[11px] font-bold text-foreground/90 uppercase tracking-widest leading-snug">{feat}</span>
                      </div>
                    ))}
                 </div>

                 {/* Action Node */}
                 <div className="pt-16 flex flex-col items-center gap-8">
                    <div className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-xl transition-all duration-700 group-hover:scale-110",
                      pkg.color, "text-white shadow-current/20"
                    )}>
                       <pkg.icon className="w-7 h-7" />
                    </div>
                    <button className={cn(
                      "text-[11px] font-black uppercase tracking-[0.4em] py-2 border-b-2 transition-all",
                      pkg.isPopular ? "text-primary border-primary" : "text-muted-foreground border-transparent group-hover:text-primary group-hover:border-primary"
                    )}>
                      Initialize Discovery
                    </button>
                 </div>
              </div>
            </div>
          ))}
        </div>

        {/* Global Catalog Link */}
        <div className="text-center pt-12">
           <Link href="/pricing" className="inline-flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.5em] text-muted-foreground hover:text-primary transition-all group">
              View Detailed Tier Mesh
              <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
           </Link>
        </div>
      </div>

      <BookingModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        packageId={selectedPackageId || undefined} 
      />
    </section>
  );
}
