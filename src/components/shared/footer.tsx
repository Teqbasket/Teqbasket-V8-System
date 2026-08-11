'use client';

export function Footer() {
  return (
    <footer className="py-12 border-t bg-secondary/20">
      <div className="max-w-7xl mx-auto px-6 text-center text-muted-foreground text-sm">
        <p>© {new Date().getFullYear()} Your New Website. All rights reserved.</p>
      </div>
    </footer>
  );
}
