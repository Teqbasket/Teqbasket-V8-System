
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Cpu, ShoppingBag, Code, LayoutDashboard, CreditCard, User, LogOut } from "lucide-react";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { name: "Services", href: "/services" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Pricing", href: "/pricing" },
  { name: "Marketplace", href: "/marketplace" },
  { name: "AI Assistant", href: "/ai-assistant" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, loading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    if (auth) await signOut(auth);
  };

  const handleSignIn = async () => {
    if (auth) {
      const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    }
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 lg:px-12",
        scrolled ? "py-4 bg-background/90 backdrop-blur-xl border-b border-white/5 shadow-2xl" : "py-8 bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="p-2.5 bg-primary rounded-xl group-hover:bg-accent transition-all duration-300 group-hover:scale-110 shadow-lg shadow-primary/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="font-headline font-bold text-2xl tracking-tighter uppercase">
            TEQBASKET<span className="text-accent">SOLUTIONS</span>
          </span>
        </Link>

        {/* Desktop Nav - Optimized Spacing */}
        <div className="hidden md:flex items-center gap-10">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-xs lg:text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-accent transition-colors relative group"
            >
              {item.name}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-accent transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
          <div className="h-6 w-px bg-white/10 mx-2" />
          
          {loading ? (
            <div className="w-10 h-10 rounded-full bg-secondary animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-11 w-11 rounded-full p-0 border border-primary/20 hover:border-primary/50 transition-colors">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 mt-2 bg-background/95 backdrop-blur-xl border-white/10" align="end" forceMount>
                <DropdownMenuLabel className="font-normal p-4">
                  <div className="flex flex-col space-y-2">
                    <p className="text-sm font-bold leading-none">{user.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground font-mono">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem asChild className="p-3 cursor-pointer focus:bg-primary/10">
                  <Link href="/portal" className="flex items-center gap-3">
                    <LayoutDashboard className="w-4 h-4 text-primary" /> 
                    <span className="font-medium">Client Portal</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="p-3 cursor-pointer focus:bg-primary/10">
                  <Link href="/admin" className="flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4 text-accent" /> 
                    <span className="font-medium">Admin Panel</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem onClick={handleLogout} className="p-3 text-destructive cursor-pointer focus:bg-destructive/10">
                  <LogOut className="w-4 h-4 mr-3" /> 
                  <span className="font-medium">Terminate Session</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={handleSignIn} variant="default" className="bg-primary hover:bg-accent text-white font-bold rounded-full px-8 h-12 shadow-xl shadow-primary/20 transition-all active:scale-95">
              Access Terminal
            </Button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-2xl border-b border-white/5 p-8 flex flex-col gap-6 md:hidden animate-in slide-in-from-top-4 duration-300">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-xl font-headline font-bold py-3 border-b border-white/5"
              onClick={() => setIsOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          <div className="flex flex-col gap-4 pt-6">
            {user ? (
              <>
                <Link href="/portal" onClick={() => setIsOpen(false)}>
                  <Button variant="outline" className="w-full h-14 justify-start gap-3 rounded-xl">
                    <LayoutDashboard className="w-5 h-5 text-primary" /> Client Portal
                  </Button>
                </Link>
                <Button onClick={handleLogout} variant="destructive" className="w-full h-14 justify-start gap-3 rounded-xl">
                  <LogOut className="w-5 h-5" /> Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={handleSignIn} className="w-full h-14 bg-primary rounded-xl text-lg font-bold">Sign In</Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
