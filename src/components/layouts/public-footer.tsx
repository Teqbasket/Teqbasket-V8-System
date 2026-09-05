'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  Mail, 
  Phone, 
  MapPin, 
  Linkedin, 
  Twitter, 
  Github, 
  ChevronRight,
  Globe,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDocMesh } from '@/hooks/use-db-client';
import { GlassSurface } from '@/components/shared/glass';

/**
 * APN Global Public Footer - COMPACT RECALIBRATION v10.0
 * 
 * Recalibrated for absolute vertical density. 
 * Reduced padding and section spacing to ensure a minimal footprint.
 */
export function PublicFooter() {
  const { data: config } = useDocMesh<any>('managed_content', 'footer-configuration');

  const FOOTER_LINKS = {
    ecosystem: [
      { label: 'About', href: '/about' },
      { label: 'Industries', href: '/industries' },
      { label: 'Systems', href: '/systems' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Showcase', href: '/#projects-mesh' },
    ],
    intelligence: [
      { label: 'Onboarding', href: '/#onboarding-mesh' },
      { label: 'The Team', href: '/team' },
      { label: 'Contact', href: 'mailto:hello@apnwebworks.ca' },
      { label: 'Portal', href: '/auth/login' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/legal/privacy-policy' },
      { label: 'Terms of Service', href: '/legal/terms-and-conditions' },
      { label: 'Cookie Protocol', href: '/legal/cookie-policy' },
    ]
  };

  return (
    <footer className="relative pt-16 pb-8 border-t border-border/30 bg-background/80 dark:bg-black/40 backdrop-blur-3xl overflow-hidden">
      {/* Subtle Atmospheric Watermark */}
      <div className="absolute inset-0 -z-10 liquid-mesh opacity-5 dark:opacity-10" />
      
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        {/* Main Grid Mesh */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Column 1: Identity & Brand */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
                <Cpu className="text-primary-foreground w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl tracking-tighter leading-none text-foreground font-headline">APN WebWorks</span>
                <span className="text-[9px] font-black text-primary dark:text-apn-cyan uppercase tracking-[0.3em] mt-1">Ecosystem Hub</span>
              </div>
            </Link>
            <p className="text-sm font-medium text-muted-foreground leading-relaxed max-w-sm">
              {config?.description || "High-fidelity integrated ecosystem for global enterprise management and mission-critical production nodes."}
            </p>
            
            <div className="flex gap-3">
               {['linkedin', 'twitter', 'github'].map((social) => {
                 const url = config?.socials?.[social] || '#';
                 const Icon = social === 'linkedin' ? Linkedin : social === 'twitter' ? Twitter : Github;
                 return (
                   <Link 
                    key={social} 
                    href={url} 
                    target="_blank" 
                    className="w-9 h-9 rounded-xl bg-primary/5 dark:bg-white/5 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all shadow-sm"
                   >
                     <Icon className="w-3.5 h-3.5" />
                   </Link>
                 );
               })}
            </div>
          </div>

          {/* Column 2: Ecosystem */}
          <div className="lg:col-span-2 space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary dark:text-apn-cyan">Ecosystem</h4>
            <ul className="space-y-3">
              {FOOTER_LINKS.ecosystem.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-xs font-bold text-muted-foreground hover:text-primary transition-all flex items-center gap-2 group/link">
                     {link.label}
                     <ChevronRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Intelligence */}
          <div className="lg:col-span-2 space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary dark:text-apn-cyan">Intelligence</h4>
            <ul className="space-y-3">
              {FOOTER_LINKS.intelligence.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
                     {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Handshake */}
          <div className="lg:col-span-4 space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary dark:text-apn-cyan">Discovery</h4>
            <div className="space-y-4">
              <a href={`mailto:${config?.email || 'hello@apnwebworks.ca'}`} className="flex items-center gap-3 group cursor-pointer">
                <div className="w-9 h-9 rounded-xl bg-primary/5 dark:bg-white/5 border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                   <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-0.5 opacity-60">Email Node</p>
                   <p className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">{config?.email || 'hello@apnwebworks.ca'}</p>
                </div>
              </a>
              
              <div className="flex items-center gap-3 group cursor-pointer">
                <div className="w-9 h-9 rounded-xl bg-primary/5 dark:bg-white/5 border border-border/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Globe className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                   <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-0.5 opacity-60">HQ Node</p>
                   <p className="text-xs font-bold text-foreground">Toronto, Canada</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Sub-Footer Mesh */}
        <div className="pt-8 border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-8">
           <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.4em] order-2 md:order-1 text-center md:text-left">
             &copy; {new Date().getFullYear()} APN GLOBAL • ALL RIGHTS RESERVED
           </p>
           
           <div className="flex flex-wrap justify-center gap-6 order-1 md:order-2">
             {FOOTER_LINKS.legal.map((link) => (
               <Link 
                key={link.label} 
                href={link.href} 
                className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 hover:text-primary transition-colors"
               >
                 {link.label}
               </Link>
             ))}
           </div>

           <div className="order-3 flex items-center gap-2.5 px-4 py-2 bg-secondary/10 dark:bg-white/5 rounded-full border border-border/50 select-none opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-500">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              <span className="text-[7px] font-black uppercase tracking-[0.3em] text-foreground">Protected Mesh</span>
           </div>
        </div>
      </div>
    </footer>
  );
}
