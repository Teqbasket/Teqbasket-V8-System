'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Cpu, 
  Menu,
  X,
  User,
  Zap,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { GlassNav, GlassButton } from '@/components/shared/glass';
import { ThemeToggle } from '@/components/theme-toggle';
import { PublicFooter } from './public-footer';
import { CurrencySelector } from '@/components/pricing/currency-selector';
import { Button } from '@/components/ui/button';
import { ReadyToInnovate } from '@/components/sections/ready-to-innovate';
import { useDocMesh } from '@/hooks/use-db-client';
import { useTheme } from 'next-themes';
import { normalizeStorageUrl } from '@/lib/media-utils';
import { VisitorChatWidget } from '@/components/chat/visitor-chat-widget';

/**
 * APN Public Layout Shell - BRAND HARDENED v14.0
 * 
 * High-fidelity navigation ribbon with theme-aware synchronization.
 * RE-INTEGRATED: Visitor Intelligence Mesh (AI Chatbot) restored to public view.
 * RESTRICTED: Communication mesh constrained to text-only for visitors.
 */
export function PublicLayoutShell({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme } = useTheme();

  const { data: branding } = useDocMesh<any>('managed_content', 'branding-configuration');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Team', href: '/team' },
    { label: 'Services', href: '/services' },
    { label: 'Industries', href: '/industries' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Portfolio', href: '/portfolio' },
    { label: 'Blog', href: '/blog' },
  ];

  const brandName = branding?.brandName || 'APN WebWorks';
  const logoUrl = normalizeStorageUrl((theme === 'dark' && branding?.logoDark) ? branding.logoDark : (branding?.logoPrimary || null));

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* NAVIGATION RIBBON */}
      <GlassNav className={cn(
        "px-6 h-20 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/90 backdrop-blur-2xl shadow-2xl border-border/20 py-4" : "bg-transparent border-transparent py-6"
      )}>
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label={`${brandName} Home`}>
            {logoUrl ? (
              <div className="relative h-12 w-48 md:w-60 transition-all duration-500 hover:scale-105">
                <Image src={logoUrl} alt={brandName} fill className="object-contain object-left" unoptimized />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500 shadow-primary/20">
                  <Cpu className="text-primary-foreground w-8 h-8" />
                </div>
              </div>
            )}
          </Link>
          
          <div className="hidden xl:flex items-center gap-10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.label} 
                  href={link.href} 
                  className={cn(
                    "relative text-[10px] font-black uppercase tracking-widest transition-all duration-300 py-2",
                    isActive ? "text-primary" : "text-foreground hover:text-primary"
                  )}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full animate-in fade-in zoom-in duration-500" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <div className="hidden sm:flex items-center gap-2 lg:gap-4">
              <ThemeToggle />
              <div className="h-6 w-[1px] bg-border/40 mx-1 lg:mx-2" />
              <CurrencySelector />
              
              <Link href="/auth/login">
                <GlassButton className="px-5 h-11 bg-secondary/30 text-foreground border-border/40 text-[10px] font-black gap-2 rounded-xl hover:bg-secondary/50">
                  <User className="w-3.5 h-3.5 text-primary" />
                  Portal
                </GlassButton>
              </Link>

              <Link href="/bookings/new">
                <GlassButton className="px-6 h-11 bg-primary text-primary-foreground border-primary shadow-2xl shadow-primary/20 text-[10px] font-black gap-2 rounded-xl">
                  Get a Quote
                  <Zap className="w-3.5 h-3.5 fill-current" />
                </GlassButton>
              </Link>
            </div>
            
            <button 
              className="xl:hidden p-2 rounded-xl hover:bg-secondary/50 transition-colors" 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
            >
              <Menu className="w-7 h-7 text-foreground" />
            </button>
          </div>
        </div>
      </GlassNav>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[300] bg-background backdrop-blur-3xl p-8 flex flex-col gap-12 animate-in slide-in-from-right duration-500 ease-out overflow-y-auto custom-scrollbar">
          <div className="absolute inset-0 -z-10 liquid-mesh opacity-20 pointer-events-none" />
          
          <div className="flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <div className="relative h-12 w-48">
                  <Image src={logoUrl} alt={brandName} fill className="object-contain object-left" unoptimized />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-xl shadow-primary/20">
                    <Cpu className="text-primary-foreground w-8 h-8" />
                  </div>
                </div>
              )}
            </div>
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="p-3 bg-secondary/50 rounded-2xl border border-border/40 text-foreground hover:scale-110 active:scale-95 transition-all"
              aria-label="Close menu"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          <nav className="flex flex-col gap-6" aria-label="Mobile Navigation Mesh">
            {navLinks.map((link, idx) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.label} 
                  href={link.href} 
                  onClick={() => setMobileMenuOpen(false)} 
                  className={cn(
                    "text-5xl font-black tracking-tighter transition-all duration-500 font-headline flex items-center gap-4",
                    isActive ? "text-primary translate-x-4" : "text-foreground hover:text-primary",
                    "animate-in fade-in slide-in-from-left duration-500"
                  )}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {isActive && <div className="w-2 h-10 bg-primary rounded-full" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-10 border-t border-border/20 flex flex-col gap-8 pb-10">
             <div className="flex items-center justify-between p-6 bg-secondary/20 rounded-[2rem] border border-border/40">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Ecosystem Protocol</p>
                  <p className="text-xs font-bold text-foreground">Mode Orchestration</p>
                </div>
                <ThemeToggle />
             </div>
             
             <div className="flex flex-col gap-4">
                <Link href="/auth/login" className="w-full">
                  <Button variant="outline" className="w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-widest gap-3 border-border/50">
                    <User className="w-4 h-4 text-primary" />
                    Portal Entry
                  </Button>
                </Link>
                <Link href="/bookings/new" className="w-full">
                  <Button className="w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-2xl gap-3">
                    Initialize Quote
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
             </div>
             
             <div className="flex items-center justify-center gap-3 opacity-100 select-none">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-foreground">Identity Protected Mesh</span>
             </div>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* GLOBAL PRE-FOOTER COMMAND BAR */}
      <div className="relative z-50 -mb-8 md:-mb-12">
        <ReadyToInnovate />
      </div>

      <VisitorChatWidget />

      <PublicFooter />
    </div>
  );
}
