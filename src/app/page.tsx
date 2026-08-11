
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Shield, BarChart3, Globe, Zap } from 'lucide-react';
import images from './lib/placeholder-images.json';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen selection:bg-primary selection:text-primary-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">A</span>
            </div>
            <span className="font-bold text-xl tracking-tight">APN WebWorks</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#solutions" className="text-sm font-medium hover:text-primary transition-colors">Solutions</Link>
            <Link href="#portfolio" className="text-sm font-medium hover:text-primary transition-colors">Portfolio</Link>
            <Link href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</Link>
            <Link href="/dashboard" className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-lg hover:opacity-90 transition-all">
              Launch OS
              <ChevronRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center rounded-full border bg-background/50 px-4 py-1.5 text-sm font-medium">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            V2.0 Business OS Live
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter max-w-5xl mx-auto leading-[1.1]">
            One Integrated Platform.<br/>Infinite Business Potential.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            APN WebWorks Business OS is more than an ERP. It's your corporate digital nervous system, merging CRM, Project Management, and Executive Intelligence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/dashboard" className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all">
              Get Started
            </Link>
            <Link href="#demo" className="w-full sm:w-auto px-8 py-4 bg-secondary text-secondary-foreground border rounded-xl font-semibold hover:bg-secondary/80 transition-all">
              View Demo
            </Link>
          </div>
        </div>
        
        <div className="mt-20 max-w-6xl mx-auto px-4">
          <div className="relative rounded-2xl border shadow-2xl overflow-hidden bg-card">
            <Image 
              src={images["dashboard-preview"].url} 
              alt="APN OS Preview" 
              width={1200} 
              height={800}
              className="w-full h-auto object-cover"
              data-ai-hint="business analytics dashboard"
            />
          </div>
        </div>
      </section>

      {/* Core Ecosystem Pillars */}
      <section className="py-24 bg-secondary/30" id="solutions">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-bold">The Business OS Ecosystem</h2>
            <p className="text-muted-foreground">Every module synchronized. Every insight connected.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: "Executive Command", desc: "Role-based views for CEO, CTO, and CFO with real-time intelligence." },
              { icon: BarChart3, title: "Financial Engine", desc: "Profitability tracking, automated invoicing, and expense audit logs." },
              { icon: Globe, title: "Public CMS", desc: "Manage your corporate website, blog, and portfolio from one dashboard." },
              { icon: Zap, title: "DevOps Monitoring", desc: "Real-time site health, renewal management, and uptime tracking." }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-2xl bg-background border hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-12 border-t mt-auto bg-background">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">A</span>
            </div>
            <span className="font-bold tracking-tight">APN WebWorks</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} APN WebWorks Business OS. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-primary">Privacy</Link>
            <Link href="/terms" className="hover:text-primary">Terms</Link>
            <Link href="/support" className="hover:text-primary">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
