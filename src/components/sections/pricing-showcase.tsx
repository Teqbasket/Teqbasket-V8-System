'use client';

import React, { useState } from 'react';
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
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BookingModal } from '@/components/modals/booking-modal';
import { Badge } from '@/components/ui/badge';

const PACKAGES = [
  {
    id: '1',
    number: '1',
    title: 'LANDING PAGE WEBSITE',
    price: '200',
    color: 'bg-blue-600',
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
    color: 'bg-lime-500',
    textColor: 'text-lime-600',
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
    color: 'bg-slate-500',
    textColor: 'text-slate-600',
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
  },
  {
    id: '5',
    number: '5',
    title: 'MOBILE APP DEVELOPMENT',
    price: '1900',
    color: 'bg-blue-600',
    textColor: 'text-blue-600',
    icon: Smartphone,
    features: [
      'ANDROID APP',
      'iOS APP',
      'ADMIN PANEL',
      'PUSH NOTIFICATIONS',
      'USER AUTHENTICATION',
      'API INTEGRATION',
      'FIREBASE INTEGRATION',
      'GOOGLE PLAY SUPPORT',
      'APP STORE SUPPORT'
    ]
  },
  {
    id: '6',
    number: '6',
    title: 'DIGITAL MARKETING & SEO',
    price: '250',
    color: 'bg-teal-500',
    textColor: 'text-teal-600',
    icon: Monitor,
    features: [
      'TECHNICAL SEO',
      'LOCAL SEO',
      'GOOGLE BUSINESS PROFILE OPTIMIZATION',
      'KEYWORD RESEARCH',
      'MONTHLY REPORTS',
      'SPEED OPTIMIZATION',
      'CONTENT OPTIMIZATION',
      'ANALYTICS MONITORING'
    ]
  },
  {
    id: '7',
    number: '7',
    title: 'HOSTING & MAINTENANCE',
    price: '99',
    color: 'bg-rose-500',
    textColor: 'text-rose-600',
    icon: Settings,
    features: [
      'PREMIUM CLOUD HOSTING',
      'DAILY BACKUPS',
      'SSL CERTIFICATE',
      'SECURITY MONITORING',
      'MALWARE PROTECTION',
      'PERFORMANCE OPTIMIZATION',
      'MONTHLY UPDATES',
      'PRIORITY TECHNICAL SUPPORT'
    ]
  },
  {
    id: '8',
    number: '8',
    title: 'ENTERPRISE ERP / CRM SOLUTIONS',
    price: 'Contact',
    color: 'bg-purple-600',
    textColor: 'text-purple-600',
    icon: Cpu,
    features: [
      'ERP SYSTEM',
      'CRM SYSTEM',
      'HR MANAGEMENT',
      'PAYROLL',
      'INVENTORY MANAGEMENT',
      'ACCOUNTING MODULE',
      'PROJECT MANAGEMENT',
      'FINANCE DASHBOARD',
      'OTHER'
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
    <section className="py-24 relative overflow-hidden bg-background/50" id="pricing-mesh">
      <div className="max-w-[1440px] mx-auto px-6 space-y-20">
        
        {/* Header Node */}
        <div className="text-center space-y-4 animate-fade-in-up">
           <h2 className="text-3xl sm:text-4xl md:text-5xl font-black italic tracking-tighter text-foreground uppercase leading-none font-headline">
              WEBSITE PACKAGES
           </h2>
           <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
              SELECT THE ENGINEERING TIER FOR YOUR OPERATIONAL OBJECTIVES.
           </p>
        </div>

        {/* Pricing Grid Mesh */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
          {PACKAGES.map((pkg) => (
            <div 
              key={pkg.id}
              onClick={() => handleSelect(pkg.id)}
              className="group flex flex-col bg-card rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-border/40 hover:shadow-2xl hover:-translate-y-2 transition-all duration-700 cursor-pointer overflow-hidden"
            >
              {/* Colored Header Node */}
              <div className={cn("p-6 flex items-center gap-4 text-white", pkg.color)}>
                 <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-xs shadow-lg">
                    {pkg.number}
                 </div>
                 <h3 className="font-black text-xs uppercase tracking-widest truncate leading-none">{pkg.title}</h3>
              </div>

              {/* Price Content Node */}
              <div className="p-8 md:p-10 flex flex-col flex-1 bg-card">
                 <div className="text-center mb-8">
                    <p className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-1">STARTING FROM</p>
                    <div className="flex items-center justify-center gap-1">
                       {pkg.price !== 'Contact' && <span className="text-3xl font-black text-primary">$</span>}
                       <span className="text-5xl font-black tracking-tighter text-foreground font-headline">{pkg.price}</span>
                       <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mt-4 ml-1">CAD</span>
                    </div>
                 </div>

                 {/* Feature Ledger */}
                 <div className="space-y-3.5 flex-1">
                    {pkg.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-3">
                         <div className={cn("mt-0.5 rounded-sm p-0.5 shrink-0", pkg.textColor, "bg-current bg-opacity-10")}>
                            <Check className="w-2.5 h-2.5" strokeWidth={5} />
                         </div>
                         <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-tight">{feat}</span>
                      </div>
                    ))}
                 </div>

                 {/* Bottom Handshake Node */}
                 <div className="pt-10 flex justify-center">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-500 group-hover:scale-110",
                      pkg.color, "text-white shadow-current/20"
                    )}>
                       <pkg.icon className="w-5 h-5" />
                    </div>
                 </div>
              </div>
            </div>
          ))}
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
