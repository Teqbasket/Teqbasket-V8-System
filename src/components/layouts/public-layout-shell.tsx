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

      {/* Primary Navigation Ribbon */}
      <GlassNav className={cn(
        "px-6 h-20 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/80 backdrop-blur-2xl py-4 shadow-xl" : "bg-transparent border-transparent py-6"
      )}>
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-8">
          {/* Logo Node */}
          <Link href="/" className="flex items-center gap-3 group cursor-pointer shrink-0" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          {/* Desktop Navigation Mesh */}
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                className={cn(
                  "text-[10px] font-black uppercase tracking-widest transition-all duration-300 relative group/link",
                  pathname === link.href ? "text-primary" : "text-muted-foreground hover:text-primary"
                )}
              >
                {link.label}
                <span className={cn(
                  "absolute -bottom-1 left-0 h-0.5 bg-primary transition-all duration-500",
                  pathname === link.href ? "w-full" : "w-0 group-hover/link:w-full"
                )} />
              </Link>
            ))}
          </div>

          {/* Action Mesh */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            
            <div className="h-8 w-[1px] bg-border/50 mx-2 hidden lg:block" />

            <Link href="/dashboard" className="hidden sm:block">
              <button className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors px-4">
                Portal Entry
              </button>
            </Link>

            <Link href="/bookings/new">
              <GlassButton className="px-6 sm:px-8 h-10 sm:h-12 bg-primary text-primary-foreground border-primary shadow-primary/20 text-[10px] gap-2">
                <span className="hidden xs:inline">Request Deployment</span>
                <span className="xs:hidden">Quote</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </GlassButton>
            </Link>

            <button 
              className="lg:hidden p-2 text-muted-foreground hover:bg-secondary/20 rounded-xl transition-all"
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
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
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

      {/* Registry Footer */}
      <footer className="py-24 border-t border-border/30 bg-background/50 backdrop-blur-3xl relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer shrink-0">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black tracking-tighter leading-none text-xl">APN WebWorks</span>
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.4em] mt-1">Ecosystem Hub</span>
            </div>
          </Link>
          
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">&copy; {new Date().getFullYear()} APN GLOBAL • FORENSIC BUSINESS OS</p>
          
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <Link href="/legal/privacy-policy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/legal/terms-and-conditions" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="/legal/cookie-policy" className="hover:text-primary transition-colors">Cookies</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
