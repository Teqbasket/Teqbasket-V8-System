
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { 
  ChevronRight, 
  Shield, 
  BarChart3, 
  Globe, 
  Zap, 
  Cpu, 
  ArrowRight, 
  Layout, 
  PieChart, 
  Lock, 
  Users,
  Smartphone,
  Code,
  Loader2,
  CheckCircle2,
  CreditCard,
  Target,
  ArrowUpRight,
  Star,
  Quote
} from 'lucide-react';
import { cn } from '@/lib/utils';
import images from './lib/placeholder-images.json';
import { useQueryMesh } from '@/hooks/use-db-client';
import { orderBy, where } from 'firebase/firestore';

const ICON_MAP: Record<string, any> = {
  Zap, Shield, PieChart, Layout, Globe, Smartphone, Code
};

export default function Home() {
  // Synchronize Services from Firestore Mesh
  const { data: services, loading: loadingServices } = useQueryMesh<any>(
    'services',
    [orderBy('displayOrder', 'asc')]
  );

  // Synchronize Packages from Firestore Mesh
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>(
    'packages',
    [
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // Synchronize APPROVED Reviews for Testimonials Mesh
  const { data: reviews, loading: loadingReviews } = useQueryMesh<any>(
    'reviews',
    [
      where('status', '==', 'APPROVED'),
      where('consentToPublish', '==', true)
    ]
  );

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      {/* Liquid Navigation */}
      <nav className="fixed top-0 w-full z-[100] bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-10">
            {['Solutions', 'Infrastructure', 'Team', 'Pricing', 'Reviews'].map((item) => (
              <Link 
                key={item} 
                href={item === 'Team' ? '/team' : item === 'Pricing' ? '/pricing' : `#${item.toLowerCase()}`} 
                className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors tracking-tight"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="hidden sm:inline-flex items-center justify-center rounded-2xl bg-secondary px-6 py-2.5 text-sm font-bold border border-border/50 hover:bg-secondary/80 transition-all"
            >
              Client Login
            </Link>
            <Link 
              href="/dashboard" 
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/20 hover:scale-[1.05] active:scale-[0.95] transition-all gap-2"
            >
              Launch Command Center
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Mesh */}
      <section className="relative pt-48 pb-32 px-6 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,var(--tw-gradient-from),transparent_50%)] from-primary/10 to-transparent"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-20 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto text-center space-y-10">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.2em] text-primary animate-fade-in-up">
            <span className="relative flex h-2.5 w-2.5 mr-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
            </span>
            Neural ERP V2.0 Synchronized
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter max-w-6xl mx-auto leading-[0.85] text-gradient">
            Operational Intelligence.<br/>Accelerated Scale.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-medium">
            APN WebWorks Business OS is a high-fidelity integrated ecosystem merging CRM, Project Mesh, Finance Engine, and Executive Intelligence into one clinical interface.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <Link href="/dashboard" className="w-full sm:w-auto px-10 py-5 bg-primary text-primary-foreground rounded-2xl font-black shadow-2xl shadow-primary/30 hover:scale-[1.05] active:scale-[0.95] transition-all text-lg tracking-tight">
              Start Transformation
            </Link>
            <Link href="/team" className="w-full sm:w-auto px-10 py-5 bg-secondary/50 backdrop-blur-md border border-border/50 rounded-2xl font-black hover:bg-secondary/80 transition-all text-lg tracking-tight flex items-center justify-center gap-2">
              Meet the Neural Mesh <Users className="w-5 h-5" />
            </Link>
          </div>

          <div className="pt-24 max-w-6xl mx-auto px-4 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-[2rem] blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
            <div className="relative rounded-[2rem] border border-border/50 shadow-2xl overflow-hidden glass-card">
              <Image 
                src={images["dashboard-preview"].url} 
                alt="APN OS Hub Preview" 
                width={1200} 
                height={800}
                className="w-full h-auto object-cover scale-[1.01] group-hover:scale-[1.02] transition-transform duration-1000"
                data-ai-hint="high tech business dashboard"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Mesh Grid */}
      <section className="py-32 bg-secondary/10 relative" id="solutions">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8 text-left">
            <div className="space-y-4">
              <h2 className="text-sm font-black uppercase tracking-[0.4em] text-primary">Core Infrastructure</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">The Liquid Ecosystem</p>
            </div>
            <p className="text-muted-foreground font-medium max-w-md text-lg">
              Every module is a synchronized node in your corporate digital nervous system.
            </p>
          </div>

          {loadingServices ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-24 border-2 border-dashed border-border/30 rounded-[3rem]">
              <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No services propagated to the mesh.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service: any) => (
                <div key={service.id} className="group p-10 rounded-[2rem] glass-card border border-border/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-inner bg-primary/10">
                    {(() => {
                      const IconComp = ICON_MAP[service.icon] || Zap;
                      return <IconComp className="w-8 h-8 text-primary" />;
                    })()}
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight">{service.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium line-clamp-3">{service.description}</p>
                  <ul className="mt-6 space-y-2">
                    {service.features?.slice(0, 3).map((feature: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                        <div className="w-1 h-1 bg-primary rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 pt-8 border-t border-border/20 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-all">
                    Deep Dive Node <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Reputation Mesh */}
      {reviews.length > 0 && (
        <section className="py-32 bg-background relative overflow-hidden" id="reviews">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center space-y-4 mb-20">
              <h2 className="text-sm font-black uppercase tracking-[0.4em] text-primary">Reputation Ledger</h2>
              <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Clinical Feedback</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.map((review: any) => (
                <div key={review.id} className="p-10 rounded-[2.5rem] glass-card border border-border/50 relative group hover:bg-primary/5 transition-all duration-500">
                  <Quote className="absolute top-8 right-10 w-12 h-12 text-primary/10 group-hover:text-primary/20 transition-colors" />
                  
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("w-4 h-4", i < review.rating ? "fill-primary text-primary" : "text-muted-foreground/30")} />
                    ))}
                  </div>

                  <p className="text-lg font-medium leading-relaxed italic text-muted-foreground mb-8 line-clamp-4">
                    "{review.content}"
                  </p>

                  <div className="flex items-center gap-4 pt-6 border-t border-border/20">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary border border-primary/20">
                      {review.displayName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-black text-sm">{review.displayName}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{review.companyName || 'Corporate Partner'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing Mesh */}
      <section className="py-32 relative overflow-hidden" id="pricing">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-sm font-black uppercase tracking-[0.4em] text-primary">Strategic Investment</h2>
            <p className="text-5xl md:text-6xl font-black tracking-tighter leading-none">Subscription Mesh</p>
            <p className="text-muted-foreground font-medium max-w-2xl mx-auto text-lg mt-6">
              Clinical pricing tiers designed for planetary scale and operational precision.
            </p>
          </div>

          {loadingPackages ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-24 border-2 border-dashed border-border/30 rounded-[3rem]">
              <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No pricing nodes stabilized.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {packages.map((pkg: any) => (
                <div key={pkg.id} className={cn(
                  "relative p-10 rounded-[2.5rem] glass-card border transition-all duration-500 hover:-translate-y-2 flex flex-col",
                  pkg.isPopular ? "border-primary shadow-2xl shadow-primary/10 scale-[1.02]" : "border-border/50"
                )}>
                  {pkg.isPopular && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg">
                      Recommended Node
                    </div>
                  )}

                  <div className="mb-10">
                    <h3 className="text-3xl font-black tracking-tight mb-2">{pkg.name}</h3>
                    <p className="text-muted-foreground text-sm font-medium line-clamp-2">{pkg.description}</p>
                  </div>

                  <div className="mb-10 flex items-baseline">
                    <span className="text-5xl font-black tracking-tighter text-gradient">{pkg.price}</span>
                    <span className="text-muted-foreground font-bold text-sm uppercase tracking-widest ml-2">{pkg.period}</span>
                  </div>

                  <div className="space-y-4 flex-1 mb-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Registry Features</p>
                    <ul className="space-y-3">
                      {pkg.features?.map((feat: string, i: number) => (
                        <li key={i} className="flex items-center gap-3 text-sm font-bold">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {pkg.addOns?.length > 0 && (
                    <div className="mb-10 p-6 bg-secondary/10 rounded-2xl border border-border/50 space-y-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3">Available Add-ons</p>
                      <ul className="space-y-2">
                        {pkg.addOns.map((addon: any, i: number) => (
                          <li key={i} className="flex justify-between text-[11px] font-bold">
                            <span>{addon.name}</span>
                            <span className="text-primary">{addon.price}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Link 
                    href="/dashboard"
                    className={cn(
                      "w-full py-5 rounded-2xl text-center font-black uppercase tracking-widest text-xs transition-all shadow-xl",
                      pkg.isPopular 
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20" 
                        : "bg-secondary/50 hover:bg-secondary/80 text-foreground"
                    )}
                  >
                    {pkg.ctaText}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer Mesh */}
      <footer className="py-20 border-t border-border/50 bg-background relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-black tracking-tighter leading-none text-lg">APN WebWorks</span>
              <span className="text-[8px] font-black text-primary uppercase tracking-[0.4em] mt-1">Ecosystem</span>
            </div>
          </div>
          
          <p className="text-sm font-bold text-muted-foreground/60 uppercase tracking-[0.2em]">&copy; {new Date().getFullYear()} APN WebWorks Global. All rights reserved.</p>
          
          <div className="flex gap-8 text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
            {['Privacy', 'Terms', 'Security', 'Compliance'].map(link => (
              <Link key={link} href={`/${link.toLowerCase()}`} className="hover:text-primary transition-colors">{link}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
