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

/**
 * APN Public Layout Shell
 * Includes the clinical Dark/Light mode toggle and global currency mesh.
 */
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
    { label: 'Industries', href: '/industries' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Portfolio', href: '/#projects-mesh' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* NAVIGATION RIBBON */}
      <GlassNav className={cn(
        "px-6 h-16 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/80 backdrop-blur-2xl shadow-xl border-border/20" : "bg-transparent border-transparent"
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
                  pathname === link.href ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <ThemeToggle />
              <div className="h-6 w-[1px] bg-border/40 mx-2" />
              <CurrencySelector />
              
              <Link href="/auth/login">
                <GlassButton className="px-5 h-10 bg-secondary/50 text-foreground border-border/40 text-[9px] gap-2 rounded-xl">
                  <User className="w-3.5 h-3.5" />
                  Portal
                </GlassButton>
              </Link>

              <Link href="/bookings/new">
                <GlassButton className="px-6 h-10 bg-primary text-primary-foreground border-primary shadow-2xl text-[9px] gap-2 rounded-xl">
                  Get a Quote
                  <Zap className="w-3.5 h-3.5 fill-current" />
                </GlassButton>
              </Link>
            </div>
            
            <button className="xl:hidden p-2" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="text-foreground" />
            </button>
          </div>
        </div>
      </GlassNav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[150] bg-background p-8 flex flex-col gap-8 animate-fade-in-up">
          <div className="flex justify-between items-center">
            <span className="font-black text-2xl tracking-tighter text-gradient">APN OS</span>
            <button onClick={() => setMobileMenuOpen(false)}><X className="w-8 h-8" /></button>
          </div>
          <nav className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="text-4xl font-black tracking-tighter hover:text-primary transition-colors">{link.label}</Link>
            ))}
          </nav>
          <div className="mt-auto pt-8 border-t border-border/20 flex flex-col gap-6">
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Theme Protocol</span>
                <ThemeToggle />
             </div>
             <Link href="/bookings/new" className="w-full">
                <Button className="w-full h-14 rounded-2xl">Get a Quote</Button>
             </Link>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
