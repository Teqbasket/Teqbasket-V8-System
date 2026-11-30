
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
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
  Settings2,
  Cpu,
  Layers,
  Search,
  MessageSquare,
  Star,
  CheckCircle2,
  Clock,
  Layout,
  FileCheck,
  LayoutDashboard,
  Box,
  MonitorCheck,
  MousePointer2,
  Download,
  Info,
  Phone,
  BarChart3,
  Terminal,
  Database,
  SearchCode,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Mail,
  Linkedin,
  Play,
  Send,
  Building2,
  Headset,
  UserCheck2,
  Edit3,
  Palette,
  History,
  FileText,
  ArrowRight,
  LayoutGrid,
  RotateCcw,
  Copy,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PublicLayoutShell } from '@/components/layouts/public-layout-shell';
import { GlassCard, GlassButton } from '@/components/shared/glass';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCurrency } from '@/components/currency-context';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';
import { BookingModal } from '@/components/modals/booking-modal';
import { usePermissions } from '@/hooks/use-permissions';
import { useToast } from '@/hooks/use-toast';
import images from '@/app/lib/placeholder-images.json';
import { PageBackground } from '@/components/shared/page-background';

/**
 * APN Pricing Hub - DYNAMIC REGISTRY SYNC v16.2
 * 
 * Clinical viewport for strategic investment nodes.
 * Synchronized with 'PACKAGE_CATEGORY' and 'PACKAGES' registries.
 * Hardened with diagnostic reporting for Administrators.
 * UPDATED: Integrated Yearly Feature Mesh resolution and redesigned category selector.
 */

const ICON_MAP: Record<string, any> = {
  Send, BarChart3, Star, Building2, Globe, ShoppingCart, Database, 
  Smartphone, Target, Settings, ShieldCheck, Headset, Clock, FileText, 
  Edit3, Palette, History, Zap, Monitor, LayoutGrid, Cpu, Layers, Box
};

const COMPARISON_FEATURES = [
  { label: 'Technical Page Count', key: 'pageCount', type: 'text' },
  { label: 'Responsive Engineering', key: 'isResponsive', type: 'boolean' },
  { label: 'Technical SEO Mesh', key: 'seoMesh', type: 'text' },
  { label: 'CRM / ERP Integration', key: 'crmIntegration', type: 'text' },
  { label: 'E-Commerce Protocol', key: 'ecommerceProtocol', type: 'text' },
  { label: 'Security Certification', key: 'securityCert', type: 'text' },
  { label: 'Registry Access', key: 'hasRegistryAccess', type: 'boolean' },
  { label: 'Support Handshake', key: 'supportHandshake', type: 'text' },
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { selectedCurrency } = useCurrency();
  const { profile, isLoaded: permissionsLoaded } = usePermissions();
  const { toast } = useToast();
  const isStaffMember = permissionsLoaded && profile?.roles?.some((r: string) => r !== 'CLIENT');

  const { data: config, loading: loadingConfig } = useDocMesh<any>('managed_content', 'pricing-configuration');

  // 1. Registry Handshake: Categories
  const { data: categories, loading: loadingCategories, error: errorCategories } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'PACKAGE_CATEGORY'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  // 2. Registry Handshake: Packages (PUBLISHED ONLY)
  const { data: packages, loading: loadingPackages, error: errorPackages } = useQueryMesh<any>(
    'managed_content',
    [
      where('category', '==', 'PACKAGES'),
      where('isDeleted', '==', false),
      where('status', '==', 'published'),
      orderBy('displayOrder', 'asc')
    ]
  );

  const hero = config?.pricingHero || {
    badge: "PRICING PLANS",
    title: "Flexible Plans for \nEvery Business",
    subtitle: "Professional digital solutions tailored to your goals, industry and budget. No hidden fees. Just real value.",
    handwritten: "Ideas Solutions Growth",
    bgImage: images['services-hero'].url
  };

  const assurance = config?.pricingAssurance || [
    { label: 'Transparent Pricing', icon: 'ShieldCheck' },
    { label: 'Customizable Solutions', icon: 'Settings' },
    { label: 'Dedicated Support', icon: 'Headset' }
  ];

  const addOns = config?.pricingAddOns || [
    { label: 'Extra Pages', price: '$20 /page', icon: 'FileText' },
    { label: 'Content Writing', price: '$50 /page', icon: 'Edit3' },
    { label: 'SEO Optimization', price: '$199 /project', icon: 'Target' },
    { label: 'Logo Design', price: '$299', icon: 'Palette' },
    { label: 'Maintenance Plan', price: '$49 /month', icon: 'History' },
    { label: 'Speed Optimization', price: '$149', icon: 'Zap' }
  ];

  const filteredPackages = useMemo(() => {
    if (activeCategory === 'all') return packages;
    return packages.filter((pkg: any) => 
      pkg.metadata?.packageCategoryIds?.includes(activeCategory)
    );
  }, [packages, activeCategory]);

  const comparePackages = useMemo(() => {
    return packages.filter((pkg: any) => pkg.metadata?.showInComparison === true).slice(0, 4);
  }, [packages]);

  const handleSelect = (id: string) => {
    setSelectedPackageId(id);
    setIsModalOpen(true);
  };

  const renderDiagnosticPanel = (err: any) => {
    if (!err || !isStaffMember) return null;
    const msg = err.message || '';
    const indexUrl = msg.match(/https?:\/\/console\.firebase\.google\.com[^\s]+/)?.[0];

    return (
      <div className="mt-8 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/20 space-y-6 text-left max-w-2xl mx-auto">
        <div className="flex items-center gap-4 border-b border-destructive/10 pb-4">
           <Terminal className="w-6 h-6 text-destructive" />
           <h4 className="text-sm font-black uppercase tracking-widest text-destructive">Admin Diagnostic Node</h4>
        </div>
        <div className="p-4 bg-background/5 rounded-xl border border-destructive/10">
           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Technical Narrative</p>
           <p className="text-xs font-mono text-destructive leading-relaxed whitespace-pre-wrap">{msg}</p>
        </div>
        <div className="flex flex-wrap gap-4">
           {indexUrl && (
             <Button onClick={() => window.open(indexUrl, '_blank')} className="bg-destructive hover:bg-destructive/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl h-11 px-6 gap-2">
                <ExternalLink className="w-4 h-4" /> Create Required Index
             </Button>
           )}
           <Button variant="outline" onClick={() => { navigator.clipboard.writeText(msg); toast({ title: "Diagnostics Copied" }); }} className="rounded-xl border-destructive/20 text-destructive h-11 px-6 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Copy className="w-4 h-4" /> Copy Error Details
           </Button>
        </div>
      </div>
    );
  };

  const isLoading = loadingConfig || loadingPackages || loadingCategories;
  const anyError = errorPackages || errorCategories;

  if (isLoading && packages.length === 0) {
    return (
      <PublicLayoutShell>
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
           <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Syncing Capital Mesh...</p>
        </div>
      </PublicLayoutShell>
    );
  }

  return (
    <PublicLayoutShell>
      <main className="flex flex-col bg-background">
        
        {/* PHASE 1: HIGH-FIDELITY HERO - DYNAMIC BACKGROUND */}
        <section className="relative h-[380px] md:h-[450px] flex items-center overflow-hidden">
          <PageBackground config={config?.backgroundConfig} />
          
          <div className="max-w-7xl mx-auto w-full px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-16">
            <div className="lg:col-span-7 space-y-4 animate-fade-in-up text-center lg:text-left">
              <p className="text-apn-cyan text-[9px] font-black uppercase tracking-[0.4em]">{hero.badge}</p>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-[0.95] font-headline">
                {hero.title?.split('\n').map((line: string, i: number, arr: any[]) => (
                   <React.Fragment key={i}>
                      <span className={cn(i === arr.length - 1 ? "text-gradient" : "")}>{line}</span>
                      {i < arr.length - 1 && <br />}
                   </React.Fragment>
                ))}
              </h1>
              <p className="text-sm font-medium text-muted-foreground max-xl leading-relaxed opacity-90">
                {hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-6 border-t border-border/10">
                 {assurance.map((item: any, i: number) => {
                   const Icon = ICON_MAP[item.icon] || ShieldCheck;
                   return (
                    <div key={i} className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-4 h-4 text-primary" />
                       </div>
                       <span className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">{item.label}</span>
                    </div>
                   );
                 })}
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden lg:flex flex-col items-center justify-center h-full">
               <div className="absolute -left-12 top-0 transform rotate-[-12deg] z-20">
                  <p className="font-headline italic text-4xl text-foreground/20 leading-none whitespace-nowrap" style={{ fontFamily: "'Brush Script MT', cursive" }}>
                    {hero.handwritten}
                  </p>
               </div>

               <div className="relative w-full aspect-video bg-gray-900 rounded-xl border-4 border-gray-800 shadow-3xl overflow-hidden group">
                  <Image src={images['dashboard-preview'].url} alt="" fill className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center gap-2">
                     <p className="text-xl font-headline italic text-white/90">Your Success</p>
                     <p className="text-2xl font-black text-white uppercase tracking-tighter border-t border-white/20 pt-2">Our Priority</p>
                  </div>
                  <div className="absolute bottom-4 right-4"><Cpu className="w-6 h-6 text-apn-cyan" /></div>
               </div>
            </div>
          </div>
        </section>

        {/* PHASE 2: REDESIGNED CATEGORY SELECTION MESH */}
        <section className="py-10 bg-background border-b border-border/30">
           <div className="max-w-7xl mx-auto px-6 space-y-8">
              <div className="text-center md:text-left space-y-1">
                 <h2 className="text-2xl font-black tracking-tight uppercase">Plan Discovery</h2>
                 <p className="text-sm font-medium text-muted-foreground">Select a service category to view specialized technical tiers.</p>
              </div>

              {/* TECHNICAL REGISTRY RIBBON */}
              <div className="flex overflow-x-auto no-scrollbar gap-3 p-2 bg-secondary/30 rounded-[2.5rem] border border-border/40 backdrop-blur-sm w-fit max-w-full mx-auto lg:mx-0" role="tablist">
                 <button 
                    onClick={() => { setActiveCategory('all'); setSelectedPackageId(null); }}
                    className={cn(
                      "px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center gap-2 shrink-0 border-2",
                      activeCategory === 'all' 
                        ? "bg-primary text-white border-primary shadow-[0_10px_25px_rgba(var(--primary),0.2)] scale-105" 
                        : "bg-transparent border-transparent text-muted-foreground hover:bg-primary/5 hover:text-primary"
                    )}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    All Solutions
                  </button>
                 {categories.map((cat: any) => (
                    <button 
                      key={cat.id}
                      onClick={() => { setActiveCategory(cat.id); setSelectedPackageId(null); }}
                      className={cn(
                        "px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center gap-2 shrink-0 border-2",
                        activeCategory === cat.id 
                          ? "bg-primary text-white border-primary shadow-[0_10px_25px_rgba(var(--primary),0.2)] scale-105" 
                          : "bg-transparent border-transparent text-muted-foreground hover:bg-primary/5 hover:text-primary"
                      )}
                    >
                       {React.createElement(ICON_MAP[cat.icon] || Target, { className: "w-4 h-4" })}
                       {cat.title}
                    </button>
                 ))}
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6">
                 <div className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 flex items-center gap-1.5 shadow-inner">
                    <button onClick={() => setBillingCycle('monthly')} className={cn("px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", billingCycle === 'monthly' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Monthly</button>
                    <button onClick={() => setBillingCycle('yearly')} className={cn("px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", billingCycle === 'yearly' ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-secondary/50")}>Yearly</button>
                    <Badge variant="success" className="ml-4 text-[7px] font-black py-1 px-3">Save up to 20%</Badge>
                 </div>

                 <div className="flex items-center gap-4 group cursor-pointer p-4 hover:bg-secondary/5 rounded-2xl transition-all border border-transparent hover:border-border/50">
                    <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center border border-primary/20">
                       <HelpCircle className="w-5 h-5 text-primary" />
                    </div>
                    <div className="text-left">
                       <p className="text-xs font-black uppercase leading-tight">Need a custom plan?</p>
                       <p className="text-[10px] font-medium text-primary hover:underline uppercase tracking-tighter">Talk to our experts <ArrowRight className="inline w-3 h-3 ml-1" /></p>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* PHASE 3: DYNAMIC PRICING GRID */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto">
              {anyError ? (
                <div className="py-24 text-center space-y-6">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                  <div className="space-y-2">
                    <p className="text-sm font-black uppercase tracking-widest text-destructive">Registry Synchronization Failure</p>
                    <p className="text-xs font-medium text-muted-foreground">The capital mesh for packages could not be established.</p>
                  </div>
                  {renderDiagnosticPanel(anyError)}
                  <Button variant="outline" className="mt-6 rounded-2xl h-12 px-10 gap-2 font-black uppercase text-xs border-destructive/20 text-destructive" onClick={() => window.location.reload()}>
                    <RotateCcw className="w-4 h-4" /> Retry Handshake
                  </Button>
                </div>
              ) : filteredPackages.length === 0 ? (
                <div className="py-24 text-center border-2 border-dashed border-border/30 rounded-[3rem] opacity-40">
                  <Box className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-sm font-black uppercase tracking-widest">No plans found in this category.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                  {filteredPackages.map((pkg: any, i: number) => {
                    const meta = pkg.metadata || {};
                    const isPopular = meta.isPopular;
                    
                    // Capital Resolution
                    const price = billingCycle === 'monthly' ? (meta.monthlyPrice || meta.basePrice) : (meta.yearlyPrice || 'Custom');
                    const discount = billingCycle === 'monthly' ? meta.monthlyDiscount : meta.yearlyDiscount;
                    
                    const Icon = ICON_MAP[pkg.icon] || Briefcase;

                    // Feature Resolution Mesh: Select Yearly features if available and active
                    const activeFeatures = billingCycle === 'yearly' && meta.yearlyFeatures && meta.yearlyFeatures.length > 0
                      ? meta.yearlyFeatures
                      : (meta.features || []);

                    return (
                      <Card key={pkg.id} className={cn(
                        "group p-0 overflow-hidden flex flex-col border-border/40 hover:border-primary/40 transition-all duration-700 rounded-[2.5rem] bg-card/60 shadow-xl",
                        isPopular ? "border-primary scale-[1.03] z-10 shadow-primary/10 bg-[#082A52] text-white" : ""
                      )}>
                        <CardHeader className="p-8 md:p-10 pb-4 space-y-6">
                            <div className="flex justify-between items-start">
                              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner border", isPopular ? "bg-white/10 border-white/20" : "bg-primary/5 border-primary/10 text-primary")}>
                                  <Icon className={cn("w-6 h-6", isPopular ? "text-white" : "text-primary")} />
                              </div>
                              {isPopular && <Badge variant="info" className="bg-apn-cyan text-white border-none font-black text-[7px] px-3 uppercase tracking-tighter h-6">Most Popular</Badge>}
                            </div>
                            <div className="space-y-1">
                              <h3 className={cn("text-2xl font-black uppercase tracking-tight", isPopular ? "text-white" : "text-foreground")}>{pkg.title}</h3>
                              <p className={cn("text-[10px] font-medium leading-relaxed", isPopular ? "text-white/60" : "text-muted-foreground")}>{pkg.description}</p>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 md:p-10 pt-0 flex-1 flex flex-col">
                            <div className="mb-8">
                              <div className="flex items-baseline gap-1">
                                  <span className={cn("text-3xl font-black", isPopular ? "text-apn-lime" : "text-primary")}>$</span>
                                  <span className="text-5xl font-black tracking-tighter font-headline leading-none">{price}</span>
                                  {price !== 'Custom' && (
                                    <span className={cn("text-[10px] font-black uppercase opacity-60 ml-2", isPopular ? "text-white" : "text-muted-foreground")}>
                                      /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                                    </span>
                                  )}
                              </div>
                              {discount > 0 && (
                                <p className={cn("text-[9px] font-black uppercase mt-1", isPopular ? "text-apn-lime" : "text-green-600")}>
                                  Incl. {discount}% Seasonal Saver
                                </p>
                              )}
                            </div>

                            <div className="space-y-4 flex-1">
                              {activeFeatures.map((feat: string, j: number) => (
                                <div key={j} className="flex items-start gap-3">
                                  <CheckCircle2 className={cn("w-4 h-4 shrink-0 mt-0.5", isPopular ? "text-apn-lime" : "text-primary")} />
                                  <span className={cn("text-[10px] font-bold uppercase tracking-widest", isPopular ? "text-white/90" : "text-foreground/80")}>{feat}</span>
                                </div>
                              ))}
                            </div>

                            <div className="pt-10">
                              <Button 
                                onClick={() => handleSelect(pkg.id)}
                                className={cn(
                                  "w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 transition-all shadow-xl",
                                  isPopular ? "bg-apn-cyan hover:bg-white hover:text-primary" : ""
                                )}
                              >
                                  {meta.ctaText || 'Initialize Discovery'} <ArrowRight className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
           </div>
        </section>

        {/* PHASE 4: TRUST NODES */}
        <section className="py-6 px-6">
           <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Free Consultation', desc: "Let's discuss your needs", icon: UserCheck2 },
                { label: 'On-Time Delivery', desc: "We value your time", icon: Clock },
                { label: 'Ongoing Support', desc: "We're always here", icon: Headset },
                { label: 'Scalable Solutions', desc: "Grow without limits", icon: Settings2 }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-secondary/5 rounded-[2rem] border border-border/50 group hover:border-primary/20 transition-all">
                   <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/20 shrink-0 group-hover:scale-110 transition-transform">
                      <item.icon className="w-5 h-5 text-primary" />
                   </div>
                   <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase leading-tight truncate">{item.label}</p>
                      <p className="text-[8px] font-bold text-muted-foreground uppercase mt-0.5 truncate">{item.desc}</p>
                   </div>
                </div>
              ))}
           </div>
        </section>

        {/* PHASE 5: COMPARISON & ADD-ONS MESH */}
        <section className="py-12 px-6">
           <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                 <Card className="border-none glass-card overflow-hidden h-full flex flex-col rounded-[2.5rem]">
                    <div className="p-8 md:p-12 flex flex-col md:flex-row gap-10 items-center border-b border-border/10 bg-secondary/5">
                       <div className="relative aspect-video w-full md:w-56 rounded-2xl overflow-hidden border border-border/50 shadow-2xl">
                          <Image src={images['about-office'].url} alt="" fill className="object-cover" unoptimized />
                          <div className="absolute inset-0 bg-primary/20" />
                          <div className="absolute inset-0 flex items-center justify-center p-4">
                             <p className="text-xl font-black text-white italic text-center leading-none">Built for <br />What's Next</p>
                       </div>
                       </div>
                       <div className="space-y-1 text-center md:text-left">
                          <h3 className="text-3xl font-black uppercase tracking-tight">Compare Plans</h3>
                          <p className="text-sm font-medium text-muted-foreground">Select the best technical engineering tier for your operational goals.</p>
                       </div>
                    </div>
                    <div className="flex-1 overflow-x-auto custom-scrollbar">
                       {comparePackages.length === 0 ? (
                         <div className="p-24 text-center opacity-40 uppercase font-black text-xs">Comparison registry node quiescent</div>
                       ) : (
                        <Table>
                          <TableHeader>
                             <TableRow className="hover:bg-transparent bg-background/40">
                                <TableHead className="w-[240px] pl-10">Features</TableHead>
                                {comparePackages.map((pkg: any) => (
                                   <TableHead key={pkg.id} className="text-center uppercase font-black text-[9px] text-primary">{pkg.title}</TableHead>
                                ))}
                             </TableRow>
                          </TableHeader>
                          <TableBody>
                             {COMPARISON_FEATURES.map((feat, i) => (
                               <TableRow key={i} className="group transition-all">
                                  <TableCell className="pl-10 text-[10px] font-bold uppercase tracking-widest text-foreground/80">{feat.label}</TableCell>
                                  {comparePackages.map((pkg: any, j: number) => {
                                    const val = pkg.metadata?.comparisonMetrics?.[feat.key];
                                    return (
                                      <TableCell key={`${i}-${j}`} className="text-center">
                                        {feat.type === 'boolean' ? (
                                          val === true ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                                          ) : (
                                            <span className="text-muted-foreground/30 font-black">—</span>
                                          )
                                        ) : (
                                          <span className="text-[10px] font-black uppercase text-primary">{val || '—'}</span>
                                        )}
                                      </TableCell>
                                    );
                                  })}
                                </TableRow>
                             ))}
                          </TableBody>
                        </Table>
                       )}
                    </div>
                 </Card>
              </div>

              <div className="lg:col-span-4">
                 <Card className="border-none glass-card p-10 h-full flex flex-col rounded-[2.5rem] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="w-16 h-16" /></div>
                    <div className="space-y-2 mb-10">
                       <h3 className="text-2xl font-black uppercase tracking-tight">Add-On Services</h3>
                       <p className="text-xs font-medium text-muted-foreground">Enhance your plan with additional technical services.</p>
                    </div>

                    <div className="space-y-3 flex-1">
                       {addOns.map((add: any, i: number) => {
                         const Icon = ICON_MAP[add.icon] || Zap;
                         return (
                          <div key={i} className="flex items-center justify-between p-4 bg-secondary/5 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                              <div className="flex items-center gap-4">
                                <div className="w-9 h-9 rounded-xl bg-background flex items-center justify-center border border-border/50 group-hover:border-primary/20 shadow-sm">
                                    <Icon className="w-4 h-4 text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest">{add.label}</span>
                              </div>
                              <span className="text-xs font-black text-primary/80">{add.price}</span>
                          </div>
                         );
                       })}
                    </div>

                    <div className="pt-10">
                       <Link href="/bookings/new" className="w-full">
                          <Button variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest gap-2 border-border/50 group">
                             Get a Custom Quote <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                          </Button>
                       </Link>
                    </div>
                 </Card>
              </div>
           </div>
        </section>

        {/* PHASE 6: PARTNER MESH */}
        <div className="py-12 border-t border-border/20">
           <div className="max-w-7xl mx-auto px-6 space-y-10">
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-center text-muted-foreground opacity-60">Trusted by Businesses Across Industries</p>
              <div className="flex flex-wrap justify-center gap-12 md:gap-20 opacity-40 grayscale group hover:grayscale-0 hover:opacity-100 transition-all duration-700 items-center">
                 {['maddela', 'sunsea', 'princess', 'ganesha', 'jj'].map(p => (
                   <div key={p} className="relative w-24 h-12">
                      <Image src={images[`partner-${p}` as keyof typeof images].url} alt="" fill className="object-contain" unoptimized />
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="py-12 text-center opacity-30 select-none border-t border-border/20">
           <ShieldCheck className="w-6 h-6 text-primary mx-auto mb-4" />
           <p className="text-[10px] font-black uppercase tracking-[0.6em] text-foreground">APN-CAPITAL-REGISTRY • GLOBAL INVESTMENT MESH</p>
        </div>
      </main>

      <BookingModal 
        isOpen={isModalOpen} 
        onOpenChange={setIsModalOpen} 
        packageId={selectedPackageId || undefined} 
      />

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </PublicLayoutShell>
  );
}
