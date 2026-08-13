'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  ChevronRight, 
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassNav, GlassButton } from '@/components/shared/glass';
import { ThemeToggle } from '@/components/theme-toggle';
import { useState, useEffect } from 'react';

/**
 * APN Public Layout Shell
 * 
 * Orchestrates the visual foundation for all public-facing origin nodes.
 * Synchronized with the Business OS design system and identity mesh.
 */
export function PublicLayoutShell({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Industries', href: '/industries' },
    { label: 'Systems', href: '/systems' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Team', href: '/team' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-primary selection:text-primary-foreground">
      {/* Global Atmospheric Mesh */}
      <div className="fixed inset-0 -z-10 liquid-mesh opacity-30" />

      {/* Primary Navigation Ribbon */}
      <GlassNav className={cn(
        "px-6 h-20 flex items-center justify-between border-t-0 border-x-0 transition-all duration-500",
        isScrolled ? "bg-background/80 backdrop-blur-2xl" : "bg-transparent border-transparent"
      )}>
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer" aria-label="APN WebWorks Home">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Link href="/dashboard">
              <GlassButton className="px-8 h-12 bg-primary text-primary-foreground border-primary shadow-primary/20 text-xs">
                Initialize Protocol
                <ChevronRight className="w-4 h-4 ml-2" />
              </GlassButton>
            </Link>
            <button 
              className="lg:hidden p-2 text-muted-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </GlassNav>

      {/* Mobile Navigation Mesh */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[110] bg-background lg:hidden animate-fade-in-up p-6 flex flex-col">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
                <Cpu className="text-primary-foreground w-6 h-6" />
              </div>
              <span className="font-black text-xl tracking-tighter">APN OS</span>
            </div>
            <button onClick={() => setMobileMenuOpen(false)}>
              <X className="w-8 h-8" />
            </button>
          </div>
          <nav className="flex flex-col gap-8 flex-1">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                onClick={() => setMobileMenuOpen(false)}
                className="text-4xl font-black tracking-tighter text-gradient"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-8 border-t border-border/10 flex justify-between items-center">
            <ThemeToggle />
            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              <GlassButton className="bg-primary text-primary-foreground px-10">Command Center</GlassButton>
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
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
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
