
'use client';

import React from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  Star, 
  Plus, 
  Search, 
  ExternalLink,
  Eye,
  Edit3,
  Trash2,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const mockBlogs = [
  { id: 1, title: 'The Future of Neural ERP Systems', status: 'Published', date: 'Oct 24, 2025', views: '1,204', category: 'Intelligence' },
  { id: 2, title: 'Hyper-Scaling WebWorks in 2026', status: 'Draft', date: 'Nov 02, 2025', views: '-', category: 'Ops' },
  { id: 3, title: 'Liquid Design: UX for the Future', status: 'Published', date: 'Oct 15, 2025', views: '842', category: 'Design' },
];

export default function CMSManager() {
  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter text-gradient leading-[0.9]">
            CMS Manager
          </h1>
          <p className="text-muted-foreground text-lg font-medium max-w-xl">
            Neural control node for corporate identity, insights, and reputation.
          </p>
        </div>
        <button className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25">
          <Plus className="w-5 h-5" />
          Create Content
        </button>
      </div>

      <Tabs defaultValue="blogs" className="space-y-8">
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex">
          <TabsTrigger value="blogs" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <FileText className="w-4 h-4" /> Blogs
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <ImageIcon className="w-4 h-4" /> Portfolio
          </TabsTrigger>
          <TabsTrigger value="reviews" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Star className="w-4 h-4" /> Reviews
          </TabsTrigger>
        </TabsList>

        <TabsContent value="blogs" className="animate-fade-in-up">
          <div className="grid grid-cols-1 gap-6">
            {mockBlogs.map((blog) => (
              <Card key={blog.id} className="border-none glass-card group hover:bg-secondary/10 transition-all overflow-hidden">
                <CardContent className="p-8 flex items-center justify-between">
                  <div className="flex items-center gap-8">
                    <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-all duration-500">
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                          {blog.category}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1.5 uppercase tracking-widest">
                          <Calendar className="w-3 h-3" /> {blog.date}
                        </span>
                      </div>
                      <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{blog.title}</h3>
                      <div className="flex items-center gap-6 mt-2">
                        <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                          <Eye className="w-4 h-4" /> {blog.views} Views
                        </span>
                        <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                          <MessageSquare className="w-4 h-4" /> 12 Comments
                        </span>
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-[0.2em]",
                          blog.status === 'Published' ? 'text-green-500' : 'text-orange-500'
                        )}>
                          {blog.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button className="p-3 rounded-2xl hover:bg-background/80 transition-all border border-transparent hover:border-border group/btn" title="Edit">
                      <Edit3 className="w-5 h-5 text-muted-foreground group-hover/btn:text-primary" />
                    </button>
                    <button className="p-3 rounded-2xl hover:bg-background/80 transition-all border border-transparent hover:border-border group/btn" title="View Public">
                      <ExternalLink className="w-5 h-5 text-muted-foreground group-hover/btn:text-accent" />
                    </button>
                    <button className="p-3 rounded-2xl hover:bg-destructive/10 transition-all border border-transparent hover:border-destructive/20 group/btn" title="Delete">
                      <Trash2 className="w-5 h-5 text-muted-foreground group-hover/btn:text-destructive" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="portfolio" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-none glass-card overflow-hidden group">
                <div className="h-48 bg-secondary/30 relative overflow-hidden">
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10 backdrop-blur-sm">
                    <button className="bg-white text-black p-4 rounded-2xl font-black text-sm tracking-tight flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all">
                      Edit Node <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                  <img src={`https://picsum.photos/seed/port${i}/600/400`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt="Portfolio" />
                </div>
                <CardContent className="p-8">
                  <h3 className="text-xl font-black tracking-tight mb-2">Project Delta Sync</h3>
                  <p className="text-sm text-muted-foreground font-medium mb-6">High-performance ERP interface redesign for global infrastructure nodes.</p>
                  <div className="flex flex-wrap gap-2">
                    {['Next.js', 'Firebase', 'Neural UI'].map(tag => (
                      <span key={tag} className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-secondary/50 rounded-full border border-border/50">{tag}</span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
