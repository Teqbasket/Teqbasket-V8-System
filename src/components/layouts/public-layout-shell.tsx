'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Cpu, 
  ChevronRight, 
  Menu,
  X,
  Zap,
  ShieldCheck,
  Globe,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassNav, GlassButton, GlassPanel } from '@/components/shared/glass';
import { ThemeToggle } from '@/components/theme-toggle';
import { PublicFooter } from './public-footer';

/**
 * APN Public Layout Shell
 * 
 * Orchestrates the high-fidelity visual foundation for all origin nodes.
 * Synchronized with the Business OS Design System and identity mesh.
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

  // Menu configuration - Structurally ready for CMS ingestion
  const navLinks = [
    { label: 'Industries', href: '/industries' },
    { label: 'Systems', href: '/systems' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'The Team', href: '/team' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      {/* Global Atmospheric Mesh */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* Primary Navigation Ribbon - THIN NODE (h-16) */}
      <GlassNav className={cn(
        "px-6 h-16 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/80 backdrop-blur-2xl py-2 shadow-xl" : "bg-transparent border-transparent py-4"
      )}>
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-8">
          {/* Logo Node */}
          <Link href="/" className="flex items-center gap-3 group cursor-pointer shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl" aria-label="APN WebWorks Home">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-lg tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em] mt-0.5">Business OS</span>
            </div>
          </Link>
          
          {/* Desktop Navigation Mesh */}
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                className={cn(
                  "text-[10px] font-black uppercase tracking-widest transition-all duration-300 relative group/link outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2 py-1",
                  pathname === link.href ? "text-primary" : "text-muted-foreground hover:text-primary"
                )}
              >
                {link.label}
                <span className={cn(
                  "absolute -bottom-1 left-2 right-2 h-0.5 bg-primary transition-all duration-500",
                  pathname === link.href ? "w-[calc(100%-1rem)]" : "w-0 group-hover/link:w-[calc(100%-1rem)]"
                )} />
              </Link>
            ))}
          </div>

          {/* Action Mesh */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            
            <div className="h-6 w-[1px] bg-border/50 mx-2 hidden lg:block" aria-hidden="true" />

            <Link href="/auth/login" className="hidden sm:block group outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl overflow-hidden">
              <span className="inline-block text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-all px-4 py-2">
                Portal Entry
              </span>
            </Link>

            <Link href="/bookings/new" className="outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl transition-transform hover:scale-105 active:scale-95">
              <GlassButton className="px-6 h-10 bg-primary text-primary-foreground border-primary shadow-primary/20 text-[10px] gap-2 rounded-xl">
                <span className="hidden xs:inline">Get a Quote</span>
                <span className="xs:hidden">Quote</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </GlassButton>
            </Link>

            <button 
              className="lg:hidden p-2 text-muted-foreground hover:bg-secondary/20 rounded-xl transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </GlassNav>

      {/* Mobile Navigation Mesh Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[110] bg-background lg:hidden animate-fade-in-up flex flex-col p-6 overflow-hidden">
          <div className="absolute inset-0 -z-10 liquid-mesh opacity-40" />
          
          <div className="flex justify-between items-center mb-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
                <Cpu className="text-primary-foreground w-6 h-6" />
              </div>
              <span className="font-black text-xl tracking-tighter">APN OS</span>
            </div>
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-xl bg-secondary/10"
            >
              <X className="w-8 h-8" />
            </button>
          </div>

          <nav className="flex flex-col gap-10 flex-1">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "text-5xl font-black tracking-tighter transition-all",
                  pathname === link.href ? "text-primary" : "text-muted-foreground/40 hover:text-primary"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-12 border-t border-border/10 space-y-8">
            <div className="flex justify-between items-center">
              <ThemeToggle />
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                <span className="text-sm font-black uppercase tracking-widest text-primary">Portal Entry</span>
              </Link>
            </div>
            <Link href="/bookings/new" onClick={() => setMobileMenuOpen(false)} className="block w-full">
              <GlassButton className="w-full bg-primary text-primary-foreground py-6 text-sm">
                Initialize Discovery Mesh
              </GlassButton>
            </Link>
          </div>
        </div>
      )}

      {/* Main Mission Mesh */}
      <main className="flex-1">
        {children}
      </main>

      <PublicFooter />
    </div>
  );
}
