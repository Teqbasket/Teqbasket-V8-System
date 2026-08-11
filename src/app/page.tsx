import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="max-w-3xl space-y-8">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary">
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Project Registry Online
        </div>
        
        <h1 className="text-6xl font-bold tracking-tighter sm:text-7xl lg:text-8xl">
          New Horizon
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-[600px] mx-auto leading-relaxed">
          The legacy ecosystem has been decommissioned. A new, high-performance digital foundation is currently being established.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="mailto:teqbasketcanada@gmail.com"
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            Contact Developer
          </Link>
          <Link 
            href="/"
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-md border border-input bg-background px-8 py-3 text-sm font-medium shadow-sm transition-all hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            Learn More
          </Link>
        </div>
      </div>
      
      <div className="mt-24 grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-4xl w-full px-4">
        <div className="group relative p-8 rounded-2xl border border-border bg-card/50 transition-colors hover:bg-card">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
          <h2 className="text-2xl font-semibold mb-3 text-foreground">Clean Architecture</h2>
          <p className="text-muted-foreground leading-relaxed">
            Zero legacy overhead. The codebase has been purged of all V8 ecosystem fragments to provide a blank canvas.
          </p>
        </div>
        <div className="group relative p-8 rounded-2xl border border-border bg-card/50 transition-colors hover:bg-card">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
          <h2 className="text-2xl font-semibold mb-3 text-foreground">Modern Stack</h2>
          <p className="text-muted-foreground leading-relaxed">
            Built on Next.js 15, Tailwind CSS, and standard React patterns for absolute speed and scalability.
          </p>
        </div>
      </div>

      <footer className="mt-24 text-sm text-muted-foreground/60">
        &copy; {new Date().getFullYear()} Teqbasket Solutions. All systems operational.
      </footer>
    </main>
  );
}
