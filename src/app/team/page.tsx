
'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  Linkedin, 
  Twitter, 
  Github, 
  ChevronRight,
  Mail,
  Loader2
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQueryMesh } from '@/hooks/use-db-client';
import { where, orderBy } from 'firebase/firestore';

/**
 * APN WebWorks Public Team Page
 * Dynamically synchronized with the Business OS Identity Registry.
 */
export default function PublicTeamPage() {
  const { data: team, loading } = useQueryMesh<any>(
    'staff_members',
    [
      where('isPublic', '==', true),
      where('status', '==', 'active')
    ]
  );

  const categories = [
    { id: 'leadership', label: 'Leadership' },
    { id: 'core-team', label: 'Core Team' },
    { id: 'advisory', label: 'Advisory' }
  ];

  return (
    <div className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      {/* Liquid Navigation */}
      <nav className="fixed top-0 w-full z-[100] bg-background/60 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <Cpu className="text-primary-foreground w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl tracking-tighter leading-none">APN WebWorks</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mt-1">Business OS</span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/20 hover:scale-[1.05] active:scale-[0.95] transition-all gap-2"
            >
              Command Center
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-40 pb-32 px-6 max-w-7xl mx-auto space-y-32">
        {/* Hero Section */}
        <section className="text-center space-y-8 animate-fade-in-up">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-6 py-2 text-xs font-black uppercase tracking-[0.2em] text-primary">
            Personnel Mesh
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gradient leading-[0.85]">
            Neural Collective.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
            The high-fidelity talent orchestrating the future of global operational intelligence.
          </p>
        </section>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="space-y-32">
            {categories.map((cat) => {
              const members = team
                .filter(m => m.category === cat.id)
                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

              if (members.length === 0) return null;

              return (
                <section key={cat.id} className="space-y-16">
                  <div className="flex items-center gap-8">
                    <h2 className="text-3xl font-black tracking-tight uppercase tracking-widest">{cat.label}</h2>
                    <div className="h-[1px] flex-1 bg-border/50" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                    {members.map((member) => (
                      <div key={member.id} className="group relative space-y-6">
                        <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-border/50 bg-secondary/20 transition-all duration-700 group-hover:shadow-2xl group-hover:shadow-primary/20 group-hover:-translate-y-2">
                          <Avatar className="w-full h-full rounded-none">
                            <AvatarImage 
                              src={member.photoURL || `https://picsum.photos/seed/${member.id}/800/800`} 
                              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                            />
                            <AvatarFallback className="text-4xl font-black">
                              {member.name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                            <div className="flex gap-4">
                              {member.socialLinks?.linkedin && (
                                <Link href={member.socialLinks.linkedin} target="_blank" className="p-2 bg-white/10 backdrop-blur-md rounded-xl hover:bg-primary hover:text-white transition-all">
                                  <Linkedin className="w-5 h-5" />
                                </Link>
                              )}
                              {member.socialLinks?.twitter && (
                                <Link href={member.socialLinks.twitter} target="_blank" className="p-2 bg-white/10 backdrop-blur-md rounded-xl hover:bg-primary hover:text-white transition-all">
                                  <Twitter className="w-5 h-5" />
                                </Link>
                              )}
                              {member.socialLinks?.github && (
                                <Link href={member.socialLinks.github} target="_blank" className="p-2 bg-white/10 backdrop-blur-md rounded-xl hover:bg-primary hover:text-white transition-all">
                                  <Github className="w-5 h-5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1">
                            <h3 className="text-3xl font-black tracking-tight group-hover:text-primary transition-colors">{member.name}</h3>
                            <p className="text-sm font-black uppercase tracking-[0.2em] text-primary/80">{member.designation}</p>
                          </div>
                          <p className="text-muted-foreground font-medium leading-relaxed line-clamp-3">
                            {member.bio || "No professional narrative synchronized for this identity node."}
                          </p>
                          <Link 
                            href={`mailto:${member.email}`} 
                            className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors"
                          >
                            <Mail className="w-3 h-3" /> Initialize Handshake
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-20 border-t border-border/50 bg-background/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <Cpu className="text-primary-foreground w-5 h-5" />
            </div>
            <span className="font-black tracking-tighter text-xl">APN WebWorks</span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">
            &copy; 2025 APN WebWorks Global • Mission Critical Talents
          </p>
        </div>
      </footer>
    </div>
  );
}
