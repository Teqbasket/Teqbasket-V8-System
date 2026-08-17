'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Cpu, 
  ChevronRight, 
  Menu,
  X,
  User,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassNav, GlassButton } from '@/components/shared/glass';
import { ThemeToggle } from '@/components/theme-toggle';
import { PublicFooter } from './public-footer';
import { CurrencySelector } from '@/components/pricing/currency-selector';

export function PublicLayoutShell({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/#about' },
    { label: 'Team', href: '/team' },
    { label: 'Services', href: '/#solutions' },
    { label: 'Solutions', href: '/#solutions' },
    { label: 'Industries', href: '/industries' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Portfolio', href: '/#projects-mesh' },
    { label: 'Blog', href: '/#blogs' },
    { label: 'Contact', href: '/#footer' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* THINNER NAVIGATION RIBBON (h-16) */}
      <GlassNav className={cn(
        "px-6 h-16 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/80 backdrop-blur-2xl shadow-xl" : "bg-transparent border-transparent"
      )}>
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-all">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <span className="font-black text-xl tracking-tighter leading-none hidden md:block">APN</span>
          </Link>
          
          <div className="hidden xl:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.label} 
                href={link.href} 
                className={cn(
                  "text-[9px] font-black uppercase tracking-widest transition-all",
                  pathname === link.href ? "text-apn-lime" : "text-white/60 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <CurrencySelector />
              
              <Link href="/auth/login">
                <GlassButton className="px-5 h-10 bg-white/5 text-white border-white/10 text-[9px] gap-2 rounded-xl">
                  <User className="w-3.5 h-3.5" />
                  Portal
                </GlassButton>
              </Link>

              <Link href="/bookings/new">
                <GlassButton className="px-6 h-10 bg-apn-lime text-black border-apn-lime shadow-[0_0_20px_rgba(166,212,32,0.3)] text-[9px] gap-2 rounded-xl">
                  Get a Quote
                  <Zap className="w-3.5 h-3.5 fill-current" />
                </GlassButton>
              </Link>
            </div>
            
            <button className="xl:hidden p-2 text-white" onClick={() => setMobileMenuOpen(true)}>
              <Menu />
            </button>
          </div>
        </div>
      </GlassNav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[150] bg-background p-8 flex flex-col gap-8 animate-fade-in-up">
          <div className="flex justify-between items-center">
            <span className="font-black text-2xl tracking-tighter">APN OS</span>
            <button onClick={() => setMobileMenuOpen(false)}><X className="w-8 h-8" /></button>
          </div>
          <nav className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="text-4xl font-black tracking-tighter hover:text-primary transition-colors">{link.label}</Link>
            ))}
          </nav>
        </div>
      )}

      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
