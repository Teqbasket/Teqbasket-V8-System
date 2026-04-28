import Link from "next/link";
import { Cpu, Github, Twitter, Linkedin, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-background border-t border-border pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
        <div className="flex flex-col gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-primary rounded-lg">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <span className="font-headline font-bold text-xl tracking-tighter">
              TEQBASKET<span className="text-accent">SOLUTIONS</span>
            </span>
          </Link>
          <p className="text-muted-foreground leading-relaxed">
            Elevating businesses through innovative technology, custom development, and strategic cloud solutions.
          </p>
          <div className="flex gap-4">
            <button className="p-2 rounded-full border border-border hover:bg-primary hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-full border border-border hover:bg-primary hover:text-white transition-colors">
              <Linkedin className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-full border border-border hover:bg-primary hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div>
          <h4 className="font-headline font-bold text-lg mb-6">Explore</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li><Link href="/services" className="hover:text-accent transition-colors">Services Catalog</Link></li>
            <li><Link href="/portfolio" className="hover:text-accent transition-colors">Project Portfolio</Link></li>
            <li><Link href="/marketplace" className="hover:text-accent transition-colors">Digital Marketplace</Link></li>
            <li><Link href="/ai-assistant" className="hover:text-accent transition-colors">AI Service Finder</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-headline font-bold text-lg mb-6">Company</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li><Link href="/about" className="hover:text-accent transition-colors">About Us</Link></li>
            <li><Link href="/careers" className="hover:text-accent transition-colors">Careers</Link></li>
            <li><Link href="/contact" className="hover:text-accent transition-colors">Contact</Link></li>
            <li><Link href="/blog" className="hover:text-accent transition-colors">Tech Blog</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-headline font-bold text-lg mb-6">Get In Touch</h4>
          <ul className="flex flex-col gap-4 text-muted-foreground">
            <li className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary" />
              <span>123 Tech Avenue, Silicon Valley, CA</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary" />
              <span>+1 (555) 000-1234</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary" />
              <span>hello@teqbasket.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-10 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Teqbasket Solutions. All rights reserved.</p>
        <div className="flex gap-8">
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          <Link href="/cookies" className="hover:text-white">Cookie Settings</Link>
        </div>
      </div>
    </footer>
  );
}