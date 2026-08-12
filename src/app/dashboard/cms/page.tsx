'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
  Monitor,
  CheckCircle2,
  Loader2,
  X,
  Code,
  Shield,
  Smartphone,
  Globe,
  PieChart,
  Briefcase,
  CreditCard,
  DollarSign,
  ThumbsUp,
  ThumbsDown,
  EyeOff,
  Globe2,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useQueryMesh } from '@/hooks/use-db-client';
import { db } from '@/core/firebase/client';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { moderateReview } from '@/app/actions/review-management';
import { publishPortfolioEntry, stabilizePortfolioEntry, purgePortfolioEntry } from '@/app/actions/cms-management';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import type { ReviewStatus } from '@/types/domain';

const ICON_OPTIONS = [
  { value: 'Zap', icon: Zap, label: 'Performance' },
  { value: 'Shield', icon: Shield, label: 'Security' },
  { value: 'PieChart', icon: PieChart, label: 'Analytics' },
  { value: 'Layout', icon: Layout, label: 'Interface' },
  { value: 'Globe', icon: Globe, label: 'Global' },
  { value: 'Smartphone', icon: Smartphone, label: 'Mobile' },
  { value: 'Code', icon: Code, label: 'Development' },
];

export default function CMSManager() {
  const [activeTab, setActiveTab] = useState('blogs');
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission } = usePermissions();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Portfolio Editor State
  const [isPortfolioDialogOpen, setIsPortfolioDialogOpen] = useState(false);
  const [selectedPortfolio, setSelectedPortfolio] = useState<any>(null);
  const [portfolioForm, setPortfolioForm] = useState({
    title: '',
    description: '',
    clientName: '',
    productionUrl: '',
    image: '',
    tags: '',
    category: 'web-platform'
  });

  // Service Editor State
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    description: '',
    icon: 'Zap',
    displayOrder: 0,
    features: ['']
  });

  // Industry Editor State
  const [isIndustryDialogOpen, setIsIndustryDialogOpen] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState<any>(null);
  const [industryForm, setIndustryForm] = useState({
    title: '',
    slug: '',
    description: '',
    image: '',
    displayOrder: 0,
    status: 'draft',
    seoMetadata: {
      title: '',
      description: '',
      keywords: ''
    }
  });

  // Package Editor State
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [packageForm, setPackageForm] = useState({
    name: '',
    description: '',
    price: '',
    period: '/mo',
    features: [''],
    addOns: [{ name: '', price: '' }],
    ctaText: 'Get Started',
    isPopular: false,
    displayOrder: 0,
    status: 'draft'
  });

  // Unified CMS Telemetry Mesh
  const { data: blogs, loading: loadingBlogs } = useQueryMesh<any>('blogs');
  const { data: portfolio, loading: loadingPortfolio } = useQueryMesh<any>('portfolio');
  const { data: services, loading: loadingServices } = useQueryMesh<any>('services');
  const { data: industries, loading: loadingIndustries } = useQueryMesh<any>('industries');
  const { data: reviews, loading: loadingReviews } = useQueryMesh<any>('reviews');
  const { data: packages, loading: loadingPackages } = useQueryMesh<any>('packages');

  const canPublish = hasPermission(APN_PERMISSIONS.PROJECTS_PUBLISH);

  const handleModerate = async (reviewId: string, status: ReviewStatus) => {
    if (!user) return;
    setIsProcessing(reviewId);
    try {
      const result = await moderateReview(user.uid, reviewId, status);
      if (result.success) {
        toast({ title: 'Moderation Synchronized', description: `Review is now clinically ${status}.` });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePortfolioPublish = async (id: string, isPublic: boolean) => {
    if (!user) return;
    setIsProcessing(id);
    try {
      const result = await publishPortfolioEntry(id, isPublic);
      if (result.success) {
        toast({ title: isPublic ? 'Mission Dispatched' : 'Mission Hidden', description: `Portfolio node is now ${isPublic ? 'live' : 'draft'}.` });
      } else {
        toast({ variant: 'destructive', title: 'Publication Failed', description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenPortfolioDialog = (item: any = null) => {
    if (item) {
      setSelectedPortfolio(item);
      setPortfolioForm({
        title: item.title,
        description: item.description,
        clientName: item.clientName,
        productionUrl: item.productionUrl || '',
        image: item.image || '',
        tags: item.tags?.join(', ') || '',
        category: item.category || 'web-platform'
      });
    } else {
      setSelectedPortfolio(null);
      setPortfolioForm({
        title: '', description: '', clientName: '', productionUrl: '', image: '', tags: '', category: 'web-platform'
      });
    }
    setIsPortfolioDialogOpen(true);
  };

  const handleSavePortfolio = async () => {
    setIsProcessing('save-portfolio');
    try {
      const payload = {
        ...portfolioForm,
        id: selectedPortfolio?.id,
        tags: portfolioForm.tags.split(',').map(t => t.trim()).filter(Boolean)
      };
      const result = await stabilizePortfolioEntry(payload);
      if (result.success) {
        toast({ title: 'Artifact Stabilized', description: 'Portfolio node updated in registry.' });
        setIsPortfolioDialogOpen(false);
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenServiceDialog = (service: any = null) => {
    if (service) {
      setSelectedService(service);
      setServiceForm({
        title: service.title,
        description: service.description,
        icon: service.icon || 'Zap',
        displayOrder: service.displayOrder || 0,
        features: service.features || ['']
      });
    } else {
      setSelectedService(null);
      setServiceForm({
        title: '',
        description: '',
        icon: 'Zap',
        displayOrder: services.length,
        features: ['']
      });
    }
    setIsServiceDialogOpen(true);
  };

  const handleSaveService = async () => {
    setIsProcessing('save-service');
    try {
      if (selectedService) {
        const serviceRef = doc(db, 'services', selectedService.id);
        await updateDoc(serviceRef, {
          ...serviceForm,
          updatedAt: serverTimestamp()
        });
        toast({ title: 'Service Stabilized', description: 'The service node has been updated in the registry.' });
      } else {
        await addDoc(collection(db, 'services'), {
          ...serviceForm,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          isDeleted: false
        });
        toast({ title: 'Service Propagated', description: 'A new service node has been added to the mesh.' });
      }
      setIsServiceDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Operation Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to clinically remove this service from the registry?')) return;
    setIsProcessing(id);
    try {
      await updateDoc(doc(db, 'services', id), {
        isDeleted: true,
        updatedAt: serverTimestamp()
      });
      toast({ title: 'Service Purged', description: 'The service node has been removed.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenIndustryDialog = (industry: any = null) => {
    if (industry) {
      setSelectedIndustry(industry);
      setIndustryForm({
        title: industry.title,
        slug: industry.slug,
        description: industry.description,
        image: industry.image || '',
        displayOrder: industry.displayOrder || 0,
        status: industry.status || 'draft',
        seoMetadata: {
          title: industry.seoMetadata?.title || '',
          description: industry.seoMetadata?.description || '',
          keywords: industry.seoMetadata?.keywords?.join(', ') || ''
        }
      });
    } else {
      setSelectedIndustry(null);
      setIndustryForm({
        title: '',
        slug: '',
        description: '',
        image: '',
        displayOrder: industries.length,
        status: 'draft',
        seoMetadata: { title: '', description: '', keywords: '' }
      });
    }
    setIsIndustryDialogOpen(true);
  };

  const handleSaveIndustry = async () => {
    setIsProcessing('save-industry');
    try {
      const payload = {
        ...industryForm,
        seoMetadata: {
          ...industryForm.seoMetadata,
          keywords: industryForm.seoMetadata.keywords.split(',').map(k => k.trim()).filter(Boolean)
        }
      };

      if (selectedIndustry) {
        await updateDoc(doc(db, 'industries', selectedIndustry.id), {
          ...payload,
          updatedAt: serverTimestamp()
        });
        toast({ title: 'Industry Stabilized', description: 'Market node updated successfully.' });
      } else {
        await addDoc(collection(db, 'industries'), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          isDeleted: false
        });
        toast({ title: 'Industry Propagated', description: 'New market sector added to registry.' });
      }
      setIsIndustryDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Sync Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleDeleteIndustry = async (id: string) => {
    if (!confirm('Clinical purge requested. Are you sure?')) return;
    setIsProcessing(id);
    try {
      await updateDoc(doc(db, 'industries', id), { isDeleted: true, updatedAt: serverTimestamp() });
      toast({ title: 'Industry Purged', description: 'Node removed from operational mesh.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleOpenPackageDialog = (pkg: any = null) => {
    if (pkg) {
      setSelectedPackage(pkg);
      setPackageForm({
        name: pkg.name,
        description: pkg.description || '',
        price: pkg.price,
        period: pkg.period || '/mo',
        features: pkg.features || [''],
        addOns: pkg.addOns || [{ name: '', price: '' }],
        ctaText: pkg.ctaText || 'Get Started',
        isPopular: pkg.isPopular || false,
        displayOrder: pkg.displayOrder || 0,
        status: pkg.status || 'draft'
      });
    } else {
      setSelectedPackage(null);
      setPackageForm({
        name: '',
        description: '',
        price: '',
        period: '/mo',
        features: [''],
        addOns: [{ name: '', price: '' }],
        ctaText: 'Get Started',
        isPopular: false,
        displayOrder: packages.length,
        status: 'draft'
      });
    }
    setIsPackageDialogOpen(true);
  };

  const handleSavePackage = async () => {
    setIsProcessing('save-package');
    try {
      const payload = {
        ...packageForm,
        features: packageForm.features.filter(Boolean),
        addOns: packageForm.addOns.filter(a => a.name && a.price)
      };

      if (selectedPackage) {
        await updateDoc(doc(db, 'packages', selectedPackage.id), {
          ...payload,
          updatedAt: serverTimestamp()
        });
        toast({ title: 'Package Stabilized', description: 'Pricing tier updated successfully.' });
      } else {
        await addDoc(collection(db, 'packages'), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          isDeleted: false
        });
        toast({ title: 'Package Propagated', description: 'New pricing tier added to mesh.' });
      }
      setIsPackageDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Operation Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Are you sure you want to clinically purge this pricing node?')) return;
    setIsProcessing(id);
    try {
      await updateDoc(doc(db, 'packages', id), { isDeleted: true, updatedAt: serverTimestamp() });
      toast({ title: 'Package Purged', description: 'Tier removed from operational registry.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Purge Failed', description: error.message });
    } finally {
      setIsProcessing(null);
    }
  };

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
        <button 
          onClick={() => {
            if (activeTab === 'portfolio') handleOpenPortfolioDialog();
            else if (activeTab === 'services') handleOpenServiceDialog();
            else if (activeTab === 'industries') handleOpenIndustryDialog();
            else if (activeTab === 'packages') handleOpenPackageDialog();
          }}
          className="inline-flex items-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm font-bold gap-2 shadow-2xl shadow-primary/25"
        >
          <Plus className="w-5 h-5" />
          Create {activeTab.slice(0, -1)}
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
          <TabsTrigger value="industries" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Briefcase className="w-4 h-4" /> Industries
          </TabsTrigger>
          <TabsTrigger value="packages" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <CreditCard className="w-4 h-4" /> Packages
          </TabsTrigger>
          <TabsTrigger value="reviews" className="px-8 py-3 rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-lg font-bold transition-all gap-2">
            <Star className="w-4 h-4" /> Reviews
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
            {portfolio.length === 0 ? (
              <div className="lg:col-span-3">
                <Card className="border-none glass-card p-12 text-center">
                  <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No project nodes detected.</p>
                </Card>
              </div>
            ) : (
              portfolio.map((item) => (
                <Card key={item.id} className="border-none glass-card overflow-hidden group">
                  <div className="h-48 bg-secondary/30 relative overflow-hidden">
                    <Image 
                      src={item.image || `https://picsum.photos/seed/${item.id}/600/400`} 
                      fill
                      className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                      alt={item.title} 
                      data-ai-hint="portfolio project"
                    />
                    <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
                      <Badge variant={item.isPublic ? 'success' : 'secondary'}>{item.isPublic ? 'Public' : 'Draft'}</Badge>
                      {item.status === 'published' && <div className="p-1 bg-green-500 rounded-full shadow-lg"><ShieldCheck className="w-3 h-3 text-white" /></div>}
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <h3 className="text-xl font-black tracking-tight mb-2">{item.title}</h3>
                    <p className="text-[10px] font-black uppercase text-primary mb-4">{item.clientName}</p>
                    <p className="text-sm text-muted-foreground font-medium mb-6 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/10">
                      <div className="flex gap-2">
                        {canPublish && (
                          <button 
                            onClick={() => handlePortfolioPublish(item.id, !item.isPublic)}
                            disabled={isProcessing === item.id}
                            className={cn(
                              "p-2 rounded-xl transition-all",
                              item.isPublic ? "bg-orange-500/10 text-orange-600 hover:bg-orange-500/20" : "bg-green-500/10 text-green-600 hover:bg-green-500/20"
                            )}
                            title={item.isPublic ? "Hide Node" : "Publish Node"}
                          >
                            {isProcessing === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : item.isPublic ? <EyeOff className="w-4 h-4" /> : <Globe2 className="w-4 h-4" />}
                          </button>
                        )}
                        <button onClick={() => handleOpenPortfolioDialog(item)} className="p-2 rounded-xl hover:bg-primary/10 transition-colors text-primary">
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end">
                        {item.tags?.slice(0, 2).map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[7px] uppercase">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="services" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.length === 0 ? (
              <div className="col-span-3">
                <Card className="border-none glass-card p-12 text-center">
                  <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">No service nodes registered.</p>
                </Card>
              </div>
            ) : (
              services.map((service: any) => (
                <Card key={service.id} className="border-none glass-card p-8 group relative">
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => handleOpenServiceDialog(service)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteService(service.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    {(() => {
                      const Icon = ICON_OPTIONS.find(i => i.value === service.icon)?.icon || Zap;
                      return <Icon className="w-6 h-6 text-primary" />;
                    })()}
                  </div>
                  <h3 className="text-xl font-black tracking-tight mb-4">{service.title}</h3>
                  <p className="text-sm text-muted-foreground font-medium mb-6 line-clamp-3">{service.description}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-border/10">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Display Order: {service.displayOrder}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">{service.features?.length || 0} Features</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="industries" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {industries.length === 0 ? (
              <div className="col-span-3">
                <Card className="border-none glass-card p-12 text-center">
                  <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No industry nodes synchronized.</p>
                </Card>
              </div>
            ) : (
              industries.map((industry: any) => (
                <Card key={industry.id} className="border-none glass-card overflow-hidden group">
                  <div className="h-40 bg-secondary/30 relative">
                    <Image 
                      src={industry.image || `https://picsum.photos/seed/${industry.id}/600/300`} 
                      fill
                      className="object-cover opacity-60 group-hover:opacity-100 transition-opacity" 
                      alt={industry.title} 
                      data-ai-hint="industry sector"
                    />
                    <div className="absolute top-4 right-4 flex gap-2 z-10">
                      <button onClick={() => handleOpenIndustryDialog(industry)} className="p-2 rounded-xl bg-background/80 hover:bg-primary hover:text-white transition-all">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteIndustry(industry.id)} className="p-2 rounded-xl bg-background/80 hover:bg-destructive hover:text-white transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-4 left-4 z-10">
                      <Badge variant={industry.status === 'published' ? 'success' : 'secondary'}>{industry.status}</Badge>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-black tracking-tight mb-2">{industry.title}</h3>
                    <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-4">/{industry.slug}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{industry.description}</p>
                    <div className="pt-4 border-t border-border/10 flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                      <span>Order: {industry.displayOrder}</span>
                      <span>SEO: {industry.seoMetadata?.title ? 'Configured' : 'Missing'}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="packages" className="animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.length === 0 ? (
              <div className="col-span-3">
                <Card className="border-none glass-card p-12 text-center">
                  <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No pricing tiers established.</p>
                </Card>
              </div>
            ) : (
              packages.map((pkg: any) => (
                <Card key={pkg.id} className={cn(
                  "border-none glass-card p-8 group relative flex flex-col",
                  pkg.isPopular && "border-2 border-primary/20 shadow-primary/10"
                )}>
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => handleOpenPackageDialog(pkg)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-all">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeletePackage(pkg.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {pkg.isPopular && (
                    <Badge className="w-fit mb-4 bg-primary text-primary-foreground">Popular Node</Badge>
                  )}
                  
                  <div className="mb-6">
                    <h3 className="text-2xl font-black tracking-tight">{pkg.name}</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1">{pkg.description}</p>
                  </div>

                  <div className="mb-8">
                    <span className="text-4xl font-black tracking-tighter">{pkg.price}</span>
                    <span className="text-muted-foreground text-sm font-bold uppercase tracking-widest ml-1">{pkg.period}</span>
                  </div>

                  <div className="flex-1 space-y-4 mb-8">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Core Features</p>
                    <ul className="space-y-2">
                      {pkg.features?.map((feat: string, i: number) => (
                        <li key={i} className="flex items-center gap-2 text-xs font-bold">
                          <CheckCircle2 className="w-3 h-3 text-primary" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 border-t border-border/10 flex justify-between items-center">
                    <StatusIndicator status={pkg.status === 'published' ? 'success' : 'pending'} label={pkg.status} />
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">ORDER: {pkg.displayOrder}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="animate-fade-in-up">
           <Card className="border-none glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/50 bg-secondary/10">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Client Node</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reputation Narrative</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rating</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Moderation Mesh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {reviews.map((review: any) => (
                    <tr key={review.id} className="group hover:bg-secondary/20 transition-all">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/5 rounded-full flex items-center justify-center border border-primary/10 overflow-hidden relative">
                            <Image 
                              src={review.avatar || `https://picsum.photos/seed/${review.id}/100/100`} 
                              fill
                              className="object-cover"
                              alt="Avatar" 
                              data-ai-hint="user avatar"
                            />
                          </div>
                          <div>
                            <p className="font-bold">{review.clientName || review.displayName}</p>
                            <p className="text-[9px] text-muted-foreground uppercase font-black">{review.companyName || 'Corporate Node'}</p>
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
                        <StatusIndicator 
                          status={review.status === 'APPROVED' ? 'success' : review.status === 'REJECTED' ? 'error' : review.status === 'HIDDEN' ? 'info' : 'pending'} 
                          label={review.status} 
                        />
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex justify-end gap-2">
                           {review.status !== 'APPROVED' && (
                             <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleModerate(review.id, 'APPROVED')} 
                              disabled={isProcessing === review.id}
                              className="h-9 w-9 rounded-xl hover:bg-green-500/10 text-green-500"
                             >
                               {isProcessing === review.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsUp className="h-4 w-4" />}
                             </Button>
                           )}
                           {review.status !== 'REJECTED' && (
                             <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleModerate(review.id, 'REJECTED')} 
                              disabled={isProcessing === review.id}
                              className="h-9 w-9 rounded-xl hover:bg-destructive/10 text-destructive"
                             >
                               {isProcessing === review.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ThumbsDown className="h-4 w-4" />}
                             </Button>
                           )}
                           {review.status !== 'HIDDEN' && (
                             <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleModerate(review.id, 'HIDDEN')} 
                              disabled={isProcessing === review.id}
                              className="h-9 w-9 rounded-xl hover:bg-secondary/20"
                             >
                               <EyeOff className="h-4 w-4" />
                             </Button>
                           )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Portfolio Editor Dialog */}
      <Dialog open={isPortfolioDialogOpen} onOpenChange={setIsPortfolioDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedPortfolio ? 'Edit Portfolio Node' : 'Initialize Portfolio Node'}</DialogTitle>
             <DialogDescription className="text-lg font-medium">Orchestrate a clinical project showcase for public discovery.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Project Title</label>
                   <Input value={portfolioForm.title} onChange={e => setPortfolioForm({...portfolioForm, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Client Entity</label>
                   <Input value={portfolioForm.clientName} onChange={e => setPortfolioForm({...portfolioForm, clientName: e.target.value})} />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Value Narrative</label>
                <Textarea value={portfolioForm.description} onChange={e => setPortfolioForm({...portfolioForm, description: e.target.value})} className="min-h-[100px]" />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Production URL</label>
                <Input value={portfolioForm.productionUrl} onChange={e => setPortfolioForm({...portfolioForm, productionUrl: e.target.value})} />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Showcase Image URL</label>
                <Input value={portfolioForm.image} onChange={e => setPortfolioForm({...portfolioForm, image: e.target.value})} />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</label>
                   <Select value={portfolioForm.category} onValueChange={v => setPortfolioForm({...portfolioForm, category: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                         <SelectItem value="web-platform">Web Platform</SelectItem>
                         <SelectItem value="enterprise-erp">Enterprise ERP</SelectItem>
                         <SelectItem value="fintech-mesh">FinTech Mesh</SelectItem>
                      </SelectContent>
                   </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Tags (Comma Separated)</label>
                   <Input value={portfolioForm.tags} onChange={e => setPortfolioForm({...portfolioForm, tags: e.target.value})} />
                </div>
             </div>
          </div>
          <DialogFooter className="pt-6 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsPortfolioDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSavePortfolio} disabled={isProcessing === 'save-portfolio'}>
                {isProcessing === 'save-portfolio' ? <Loader2 className="w-4 h-4 animate-spin" /> : "Stabilize Artifact"}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Service Editor Dialog */}
      <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedService ? 'Edit Service Node' : 'Initialize Service Node'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a clinical service offering for the public digital mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Service Title</label>
                <Input 
                  placeholder="e.g. Executive ERP Mesh" 
                  value={serviceForm.title} 
                  onChange={e => setServiceForm({...serviceForm, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Visual Icon</label>
                <Select value={serviceForm.icon} onValueChange={v => setServiceForm({...serviceForm, icon: v})}>
                  <SelectTrigger className="rounded-2xl">
                    <SelectValue placeholder="Select icon" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {ICON_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <opt.icon className="w-4 h-4" />
                          <span>{opt.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Propagation Description</label>
              <Textarea 
                placeholder="Describe the clinical value proposition..." 
                className="min-h-[100px]"
                value={serviceForm.description}
                onChange={e => setServiceForm({...serviceForm, description: e.target.value})}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Feature Nodes</label>
                <Button variant="ghost" size="sm" onClick={() => setServiceForm({...serviceForm, features: [...serviceForm.features, '']})} className="h-8 text-[10px] font-black uppercase">
                  <Plus className="w-3 h-3 mr-1" /> Add Feature
                </Button>
              </div>
              <div className="space-y-3">
                {serviceForm.features.map((feature, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input 
                      placeholder={`Feature ${idx + 1}`} 
                      value={feature} 
                      onChange={e => {
                        const newFeatures = [...serviceForm.features];
                        newFeatures[idx] = e.target.value;
                        setServiceForm({...serviceForm, features: newFeatures});
                      }}
                    />
                    {serviceForm.features.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => setServiceForm({...serviceForm, features: serviceForm.features.filter((_, i) => i !== idx)})} className="rounded-xl shrink-0">
                        <X className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Priority (Order)</label>
              <Input 
                type="number" 
                value={serviceForm.displayOrder} 
                onChange={e => setServiceForm({...serviceForm, displayOrder: parseInt(e.target.value)})} 
              />
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsServiceDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
            <Button onClick={handleSaveService} disabled={isProcessing !== null || !serviceForm.title} className="shadow-2xl px-12">
              {isProcessing === 'save-service' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              {selectedService ? 'Stabilize Service' : 'Propagate Service'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Industry Editor Dialog */}
      <Dialog open={isIndustryDialogOpen} onOpenChange={setIsIndustryDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedIndustry ? 'Edit Industry Node' : 'Initialize Industry Node'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a strategic market sector for the public mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Industry Title</label>
                <Input 
                  placeholder="e.g. Healthcare Systems" 
                  value={industryForm.title} 
                  onChange={e => {
                    const title = e.target.value;
                    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    setIndustryForm({...industryForm, title, slug});
                  }}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Slug (URL Path)</label>
                <Input 
                  placeholder="healthcare-systems" 
                  value={industryForm.slug} 
                  onChange={e => setIndustryForm({...industryForm, slug: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Market Propagation Description</label>
              <Textarea 
                placeholder="Describe the solution architecture for this sector..." 
                className="min-h-[100px]"
                value={industryForm.description}
                onChange={e => setIndustryForm({...industryForm, description: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Sector Image URL</label>
              <Input 
                placeholder="https://..." 
                value={industryForm.image} 
                onChange={e => setIndustryForm({...industryForm, image: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-6 p-6 bg-secondary/10 rounded-2xl border border-border/50">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Priority</label>
                <Input 
                  type="number" 
                  value={industryForm.displayOrder} 
                  onChange={e => setIndustryForm({...industryForm, displayOrder: parseInt(e.target.value)})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Node Status</label>
                <Select value={industryForm.status} onValueChange={v => setIndustryForm({...industryForm, status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft Node</SelectItem>
                    <SelectItem value="published">Live Propagation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">SEO & Discovery Metadata</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">SEO Title Override</label>
                  <Input 
                    placeholder="Custom Browser Title" 
                    value={industryForm.seoMetadata.title} 
                    onChange={e => setIndustryForm({...industryForm, seoMetadata: {...industryForm.seoMetadata, title: e.target.value}})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Meta Description</label>
                  <Textarea 
                    placeholder="Brief discovery summary for search mesh..." 
                    value={industryForm.seoMetadata.description} 
                    onChange={e => setIndustryForm({...industryForm, seoMetadata: {...industryForm.seoMetadata, description: e.target.value}})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Discovery Keywords (Comma Separated)</label>
                  <Input 
                    placeholder="saas, healthcare, erp, enterprise" 
                    value={industryForm.seoMetadata.keywords} 
                    onChange={e => setIndustryForm({...industryForm, seoMetadata: {...industryForm.seoMetadata, keywords: e.target.value}})}
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsIndustryDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
            <Button onClick={handleSaveIndustry} disabled={isProcessing !== null || !industryForm.title || !industryForm.slug} className="shadow-2xl px-12">
              {isProcessing === 'save-industry' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              {selectedIndustry ? 'Stabilize Industry' : 'Propagate Industry'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Package Editor Dialog */}
      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent className="glass-card border-none max-w-2xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
            <DialogTitle className="text-3xl font-black tracking-tight">{selectedPackage ? 'Edit Package Node' : 'Initialize Package Node'}</DialogTitle>
            <DialogDescription className="text-lg font-medium">Orchestrate a pricing tier for the global ecosystem mesh.</DialogDescription>
          </DialogHeader>

          <div className="py-6 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Package Name</label>
                <Input 
                  placeholder="e.g. Enterprise Mesh" 
                  value={packageForm.name} 
                  onChange={e => setPackageForm({...packageForm, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Node Status</label>
                <Select value={packageForm.status} onValueChange={v => setPackageForm({...packageForm, status: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft Node</SelectItem>
                    <SelectItem value="published">Live Propagation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Base Price</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="999" 
                    className="pl-12"
                    value={packageForm.price} 
                    onChange={e => setPackageForm({...packageForm, price: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Billing Period</label>
                <Input 
                  placeholder="/mo, /yr, or one-time" 
                  value={packageForm.period} 
                  onChange={e => setPackageForm({...packageForm, period: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tier Narrative</label>
              <Textarea 
                placeholder="Brief description of the value proposition..." 
                value={packageForm.description}
                onChange={e => setPackageForm({...packageForm, description: e.target.value})}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
              <div className="space-y-0.5">
                <Label className="text-sm font-black uppercase tracking-widest">Featured Node</Label>
                <p className="text-xs text-muted-foreground font-medium">Highlight this tier as the "Popular" choice.</p>
              </div>
              <Switch checked={packageForm.isPopular} onCheckedChange={(c) => setPackageForm({...packageForm, isPopular: c})} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Core Features</label>
                <Button variant="ghost" size="sm" onClick={() => setPackageForm({...packageForm, features: [...packageForm.features, '']})} className="h-8 text-[10px] font-black">
                  <Plus className="w-3 h-3 mr-1" /> Add Feature
                </Button>
              </div>
              <div className="space-y-3">
                {packageForm.features.map((feat, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input 
                      placeholder={`Feature ${idx + 1}`} 
                      value={feat} 
                      onChange={e => {
                        const newF = [...packageForm.features];
                        newF[idx] = e.target.value;
                        setPackageForm({...packageForm, features: newF});
                      }}
                    />
                    {packageForm.features.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => setPackageForm({...packageForm, features: packageForm.features.filter((_, i) => i !== idx)})}>
                        <X className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tier Add-ons</label>
                <Button variant="ghost" size="sm" onClick={() => setPackageForm({...packageForm, addOns: [...packageForm.addOns, { name: '', price: '' }]})} className="h-8 text-[10px] font-black">
                  <Plus className="w-3 h-3 mr-1" /> Add Add-on
                </Button>
              </div>
              <div className="space-y-3">
                {packageForm.addOns.map((addon, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 p-4 bg-secondary/5 rounded-2xl border border-border/50 relative">
                    <div className="space-y-1">
                      <Label className="text-[9px] font-black uppercase">Name</Label>
                      <Input 
                        placeholder="e.g. 24/7 Support" 
                        value={addon.name} 
                        onChange={e => {
                          const newA = [...packageForm.addOns];
                          newA[idx].name = e.target.value;
                          setPackageForm({...packageForm, addOns: newA});
                        }}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[9px] font-black uppercase">Price</Label>
                      <Input 
                        placeholder="+ $99" 
                        value={addon.price} 
                        onChange={e => {
                          const newA = [...packageForm.addOns];
                          newA[idx].price = e.target.value;
                          setPackageForm({...packageForm, addOns: newA});
                        }}
                      />
                    </div>
                    {packageForm.addOns.length > 1 && (
                      <Button variant="ghost" size="icon" className="absolute -top-2 -right-2 bg-background border border-border rounded-full h-6 w-6" onClick={() => setPackageForm({...packageForm, addOns: packageForm.addOns.filter((_, i) => i !== idx)})}>
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">CTA Label</label>
                <Input value={packageForm.ctaText} onChange={e => setPackageForm({...packageForm, ctaText: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Order</label>
                <Input type="number" value={packageForm.displayOrder} onChange={e => setPackageForm({...packageForm, displayOrder: parseInt(e.target.value)})} />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-6 border-t border-border/20">
            <Button variant="ghost" onClick={() => setIsPackageDialogOpen(false)} disabled={isProcessing !== null}>Abort</Button>
            <Button onClick={handleSavePackage} disabled={isProcessing !== null || !packageForm.name || !packageForm.price} className="shadow-2xl px-12">
              {isProcessing === 'save-package' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              {selectedPackage ? 'Stabilize Package' : 'Propagate Package'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
