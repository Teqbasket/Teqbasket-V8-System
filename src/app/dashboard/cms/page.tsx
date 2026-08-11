
'use client';

import React, { useState } from 'react';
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
  MessageSquare,
  Layout,
  Layers,
  Zap,
  Tag,
  Monitor
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { StatusIndicator } from '@/components/shared/status-indicator';

export default function CMSManager() {
  const [activeTab, setActiveTab] = useState('blogs');

  // Unified CMS Telemetry Mesh
  const { data: blogs, loading: loadingBlogs } = useQueryMesh<any>('blogs');
  const { data: projects, loading: loadingProjects } = useQueryMesh<any>('portfolio');
  const { data: services, loading: loadingServices } = useQueryMesh<any>('services');
  const { data: reviews, loading: loadingReviews } = useQueryMesh<any>('reviews');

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

      <Tabs defaultValue="blogs" className="space-y-8" onValueChange={setActiveTab}>
        <TabsList className="bg-secondary/30 p-1.5 rounded-2xl border border-border/50 backdrop-blur-sm h-auto inline-flex flex-wrap">
          <TabsTrigger value="blogs" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <FileText className="w-4 h-4" /> Blogs
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <ImageIcon className="w-4 h-4" /> Portfolio
          </TabsTrigger>
          <TabsTrigger value="services" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Layers className="w-4 h-4" /> Services
          </TabsTrigger>
          <TabsTrigger value="reviews" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Star className="w-4 h-4" /> Reviews
          </TabsTrigger>
          <TabsTrigger value="infrastructure" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Monitor className="w-4 h-4" /> Packages & Industries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="blogs" className="animate-fade-in-up space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {blogs.length === 0 ? (
              <Card className="border-none glass-card p-12 text-center">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No blog nodes synchronized.</p>
              </Card>
            ) : (
              blogs.map((blog) => (
                <Card key={blog.id} className="border-none glass-card group hover:bg-secondary/10 transition-all overflow-hidden">
                  <CardContent className="p-8 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                      <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center border border-primary/10 group-hover:scale-110 transition-all duration-500">
                        <FileText className="w-8 h-8 text-primary" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <Badge variant="default">{blog.category || 'General'}</Badge>
                          <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1.5 uppercase tracking-widest">
                            <Calendar className="w-3 h-3" /> {blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                        <h3 className="text-2xl font-black tracking-tight group-hover:text-primary transition-colors">{blog.title}</h3>
                        <div className="flex items-center gap-6 mt-2">
                          <StatusIndicator status={blog.status === 'published' ? 'success' : 'pending'} label={blog.status || 'draft'} />
                          <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                            <Eye className="w-4 h-4" /> {blog.views || 0} Views
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button className="p-3 rounded-2xl hover:bg-background/80 transition-all border border-transparent hover:border-border group/btn" title="Edit">
                        <Edit3 className="w-5 h-5 text-muted-foreground group-hover/btn:text-primary" />
                      </button>
                      <button className="p-3 rounded-2xl hover:bg-destructive/10 transition-all border border-transparent hover:border-destructive/20 group/btn" title="Delete">
                        <Trash2 className="w-5 h-5 text-muted-foreground group-hover/btn:text-destructive" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="portfolio" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.length === 0 ? (
              <div className="lg:col-span-3">
                <Card className="border-none glass-card p-12 text-center">
                  <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No project nodes detected.</p>
                </Card>
              </div>
            ) : (
              projects.map((project) => (
                <Card key={project.id} className="border-none glass-card overflow-hidden group">
                  <div className="h-48 bg-secondary/30 relative overflow-hidden">
                    <img src={project.image || `https://picsum.photos/seed/${project.id}/600/400`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt={project.title} />
                    <div className="absolute top-4 right-4">
                      <Badge variant={project.isPublic ? 'success' : 'secondary'}>{project.isPublic ? 'Public' : 'Hidden'}</Badge>
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <h3 className="text-xl font-black tracking-tight mb-2">{project.title}</h3>
                    <p className="text-sm text-muted-foreground font-medium mb-6 line-clamp-2">{project.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-2">
                        {project.tags?.slice(0, 2).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[8px]">{tag}</Badge>
                        ))}
                      </div>
                      <button className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-primary">
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="services" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service: any) => (
              <Card key={service.id} className="border-none glass-card p-8 group">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-black tracking-tight mb-4">{service.title}</h3>
                <p className="text-sm text-muted-foreground font-medium mb-6">{service.description}</p>
                <div className="flex justify-between items-center pt-4 border-t border-border/10">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Order: {service.displayOrder}</span>
                  <button className="text-primary hover:opacity-80"><Edit3 className="w-4 h-4" /></button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/10">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Client</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reputation Narrative</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rating</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {reviews.map((review: any) => (
                    <tr key={review.id} className="group hover:bg-secondary/20 transition-all">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-full flex items-center justify-center border border-primary/10 overflow-hidden">
                            <img src={review.avatar || `https://picsum.photos/seed/${review.id}/100/100`} alt="Avatar" />
                          </div>
                          <div>
                            <p className="font-bold">{review.clientName}</p>
                            <p className="text-[9px] text-muted-foreground">{review.clientRole}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <p className="text-sm font-medium line-clamp-1 italic">"{review.content}"</p>
                      </td>
                      <td className="p-6">
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={cn("w-3 h-3", i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground")} />
                          ))}
                        </div>
                      </td>
                      <td className="p-6">
                        <Badge variant={review.isApproved ? 'success' : 'warning'}>{review.isApproved ? 'Approved' : 'Pending'}</Badge>
                      </td>
                      <td className="p-6 text-right">
                        <button className="p-2 rounded-xl hover:bg-background/50 transition-all"><Edit3 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
