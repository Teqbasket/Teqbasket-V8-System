'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Layout, 
  Zap, 
  Loader2, 
  Globe, 
  Briefcase, 
  FileCode, 
  Code, 
  Cpu, 
  Lightbulb, 
  Binary, 
  Link as LinkIcon, 
  Eye, 
  ImageIcon, 
  Sparkles, 
  Save, 
  Rocket, 
  BadgeCheck, 
  X, 
  RefreshCcw, 
  Upload,
  Layers,
  Move,
  Package as PackageIcon,
  ChevronRight,
  SearchCode,
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database,
  Smartphone,
  Trash2,
  ListOrdered,
  CheckCircle2,
  PlusCircle,
  Star,
  DollarSign,
  Share2,
  Banknote,
  Box,
  LayoutTemplate,
  Monitor,
  LayoutDashboard,
  AtSign,
  AlertCircle,
  RotateCcw,
  Tags,
  GraduationCap,
  Paintbrush,
  ArrowLeft,
  Heart,
  Target,
  Trophy,
  ShieldCheck,
  Play,
  Users,
  Scale,
  TrendingUp,
  Headset,
  Megaphone,
  Palette,
  History,
  Phone
} from 'lucide-react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryMesh, useDocMesh } from '@/hooks/use-db-client';
import { useUser } from '@/hooks/use-user';
import { usePermissions } from '@/hooks/use-permissions';
import { APN_PERMISSIONS } from '@/core/security/permissions';
import { stabilizeManagedNode, purgeManagedNode } from '@/app/actions/cms-management';
import { useToast } from '@/hooks/use-toast';
import { StatusIndicator } from '@/components/shared/status-indicator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/shared/empty-state';
import { HeroAnimation } from '@/components/sections/hero-animations';
import { db, storage } from '@/core/firebase/client';
import { doc, setDoc, serverTimestamp, where, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { optimizeImageToWebP } from '@/lib/image-optimization';
import { HERO_ANIMATIONS } from '@/lib/hero-animations-registry';
import { CMS_REGISTRY } from '@/lib/cms-registry';
import type { ManagedContentNode, ManagedCategory, ManagedStatus, HeroAnimationPreset, ToolCategory } from '@/types/domain';

const TOOL_CATEGORIES: ToolCategory[] = [
  'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'Payments', 'Design', 'Analytics', 'Communication', 'AI'
];

const SERVICE_ICONS = [
  'Globe', 'Smartphone', 'BarChart3', 'Monitor', 'LayoutGrid', 'Cloud', 'ShoppingCart', 
  'Palette', 'Search', 'RefreshCcw', 'ShieldCheck', 'Megaphone', 'Cpu', 'Layers', 
  'MessageSquare', 'FileText', 'Zap', 'Target', 'Lightbulb'
];

const BLOCK_TYPES = [
  'HERO', 'TEXT', 'CTA', 'FEATURES', 'STATS', 'FAQ', 'LOGO_STRIP', 'TESTIMONIALS', 'CUSTOM_HTML'
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface CMSCategoryManagerProps {
  category: ManagedCategory | 'HERO';
}

export function CMSCategoryManager({ category: activeTab }: CMSCategoryManagerProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const { hasPermission, isLoaded: permissionsLoaded } = usePermissions();
  const router = useRouter();
  
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ManagedContentNode | null>(null);

  const canManage = hasPermission(APN_PERMISSIONS.CMS_MANAGE);
  
  const [form, setForm] = useState({
    title: '', slug: '', description: '', category: (activeTab === 'HERO' ? 'SYSTEM' : activeTab) as ManagedCategory,
    toolCategory: 'Frontend' as ToolCategory,
    status: 'draft' as ManagedStatus, displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
    seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true }, 
    body: { html: '', css: '' }, 
    metadata: {
      templateId: '',
      templateFields: {} as Record<string, string>,
      basePrice: '',
      baseCurrency: 'USD',
      features: [] as string[],
      isPopular: false,
      ctaText: 'Initialize Discovery',
      blockType: 'HERO',
      assignedPages: [] as string[],
      serviceType: '',
      internalBudgetItems: [],
      financeCategory: '',
      aboutHero: { badge: 'ABOUT US', title: '', subtitle: '' },
      aboutStats: [
        { label: 'Projects Delivered', value: '100+', icon: 'Briefcase' },
        { label: 'Happy Clients', value: '50+', icon: 'Users' },
        { label: 'Years Experience', value: '5+', icon: 'Trophy' },
        { label: 'Client Satisfaction', value: '99.9%', icon: 'ShieldCheck' }
      ],
      whoWeAre: { 
        badge: 'WHO WE ARE', 
        title: 'Building Digital Solutions for a Better Tomorrow', 
        description: '', 
        imageMain: '', 
        imageSecondary: '', 
        pillars: [
          { title: 'Our Mission', desc: '', icon: 'Target' },
          { title: 'Our Vision', desc: '', icon: 'Eye' },
          { title: 'Our Values', desc: '', icon: 'Heart' }
        ]
      },
      journey: [
        { year: '2020', title: '' },
        { year: '2021', title: '' },
        { year: '2022', title: '' },
        { year: '2024', title: '' },
        { year: '2026', title: '' }
      ],
      globalPresence: { 
        title: 'Working with Clients Worldwide', 
        description: '', 
        bgImage: '',
        locations: [
          { country: 'Canada', count: '40+', flag: '🇨🇦' },
          { country: 'USA', count: '25+', flag: '🇺🇸' },
          { country: 'UK', count: '15+', flag: '🇬🇧' },
          { country: 'Other Regions', count: '20+', flag: '🌐' }
        ]
      },
      teamHero: { badge: 'OUR PEOPLE. OUR STRENGTH.', title: '', subtitle: '', handwritten: 'Great People Build Great Things', bgImage: '' },
      teamStats: [
        { label: 'Team Members', value: '15+', icon: 'Users', color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Years Together', value: '5+', icon: 'ShieldCheck', color: 'text-green-500', bg: 'bg-green-500/10' },
        { label: 'Passionate', value: '100%', icon: 'Heart', color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'A Smarter Tomorrow', value: '1 Goal', icon: 'TrendingUp', color: 'text-apn-cyan', bg: 'bg-apn-cyan/10' }
      ],
      teamCulture: { 
        title: 'Our Culture', 
        subtitle: 'A positive, creative and growth-driven environment.', 
        image: '', 
        values: [
          { title: 'Collaborative', desc: 'We support and grow together.', icon: 'Users', color: 'text-blue-500' },
          { title: 'Innovative', desc: 'We embrace new ideas.', icon: 'Lightbulb', color: 'text-green-500' },
          { title: 'Balanced', desc: 'We value work and life.', icon: 'Scale', color: 'text-primary' },
          { title: 'Impact Driven', desc: 'We create real value.', icon: 'Target', color: 'text-accent' }
        ] 
      },
      servicesHero: { badge: 'OUR SERVICES', title: 'Digital Solutions \nfor a Smarter Tomorrow', subtitle: '', handwritten: 'Your Growth Partner', bgImage: '' },
      servicesStats: [
        { label: 'Categories', value: '10+', icon: 'Box' },
        { label: 'Happy Clients', value: '500+', icon: 'Users' },
        { label: 'Satisfaction', value: '98%', icon: 'ShieldCheck' }
      ],
      industriesHero: { badge: 'INDUSTRIES', title: 'Industry-Focused \nDigital Solutions', subtitle: 'Every industry has unique challenges. We deliver tailored web, app and ERP solutions.', handwritten: 'Different Industries Stronger Together', bgImage: '' },
      industriesSubBar: [
        { label: 'Tailored Solutions', icon: 'Zap' },
        { label: 'Industry Expertise', icon: 'Target' },
        { label: 'Real Business Impact', icon: 'ShieldCheck' }
      ],
      pricingHero: { badge: 'PRICING PLANS', title: 'Flexible Plans for \nEvery Business', subtitle: 'Professional digital solutions tailored to your goals, industry and budget.', handwritten: 'Ideas Solutions Growth', bgImage: '' },
      pricingAssurance: [
        { label: 'Transparent Pricing', icon: 'ShieldCheck' },
        { label: 'Customizable Solutions', icon: 'Settings' },
        { label: 'Dedicated Support', icon: 'Headset' }
      ],
      pricingAddOns: [
        { label: 'Extra Pages', price: '$20 /page', icon: 'FileText' },
        { label: 'Content Writing', price: '$50 /page', icon: 'Edit3' },
        { label: 'SEO Optimization', price: '$199 /project', icon: 'Target' },
        { label: 'Logo Design', price: '$299', icon: 'Palette' },
        { label: 'Maintenance Plan', price: '$49 /month', icon: 'History' },
        { label: 'Speed Optimization', price: '$149', icon: 'Zap' }
      ]
    } as any
  });

  const constraints = useMemo(() => {
    if (activeTab === 'HERO') return [where('isDeleted', '==', true)]; 
    return [
      where('category', '==', activeTab === 'SERVICES_PAGE' ? 'SERVICES_PAGE' : activeTab),
      orderBy('isDeleted', 'asc'),
      orderBy('status', 'asc'),
      orderBy('displayOrder', 'asc')
    ];
  }, [activeTab]);

  const { data: catNodes, loading: loadingNodes } = useQueryMesh<ManagedContentNode>('managed_content', constraints, 500);
  const { data: heroDoc } = useDocMesh<any>('managed_content', 'hero-configuration');
  const { data: servicesConfig } = useDocMesh<any>('managed_content', 'services-configuration');
  const { data: industriesConfig } = useDocMesh<any>('managed_content', 'industries-configuration');
  const { data: pricingConfig } = useDocMesh<any>('managed_content', 'pricing-configuration');
  const { data: layoutBlueprints } = useQueryMesh<any>('managed_content', [where('category', '==', 'LAYOUT_TEMPLATE')], 100);
  const { data: standardCosts } = useQueryMesh<any>('managed_content', [where('category', '==', 'EXPENSE_ITEM'), where('status', '==', 'published')], 100, permissionsLoaded);
  const { data: financeCategories } = useQueryMesh<any>('managed_content', [where('category', '==', 'FINANCE_CATEGORY'), where('status', '==', 'published')], 100, permissionsLoaded);

  const [heroForm, setHeroForm] = useState({
    badge: "Operational Intelligence Mesh V8.0",
    title: "Accelerate Scale. \nCommand Success.",
    subtitle: "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
    primaryCtaText: "Initialize Protocol", primaryCtaLink: "/dashboard",
    secondaryCtaText: "The Collective", secondaryCtaLink: "/team",
    animationPreset: "BRAND_VISUAL" as HeroAnimationPreset,
    animationSpeed: 1.0,
    animationScale: 1.0,
    isVisible: true,
    customCanvasCode: ''
  });

  useEffect(() => {
    if (heroDoc) {
      setHeroForm({
        badge: heroDoc.badge || "Operational Intelligence Mesh V8.0",
        title: heroDoc.title || "Accelerate Scale. \nCommand Success.",
        subtitle: heroDoc.subtitle || "The definitive integrated ecosystem for global enterprise management and mission-critical production.",
        primaryCtaText: heroDoc.primaryCtaText || "Initialize Protocol",
        primaryCtaLink: heroDoc.primaryCtaLink || "/dashboard",
        secondaryCtaText: heroDoc.secondaryCtaText || "The Collective",
        secondaryCtaLink: heroDoc.secondaryCtaLink || "/team",
        animationPreset: heroDoc.animationPreset || 'BRAND_VISUAL',
        animationSpeed: heroDoc.animationSpeed || 1.0,
        animationScale: heroDoc.animationScale || 1.0,
        isVisible: heroDoc.isVisible ?? true,
        customCanvasCode: heroDoc.customCanvasCode || ''
      });
    }
  }, [heroDoc]);

  // Initializing page forms
  useEffect(() => {
    if (activeTab === 'INDUSTRIES_PAGE' && industriesConfig) {
      setForm(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          industriesHero: industriesConfig.industriesHero || prev.metadata.industriesHero,
          industriesSubBar: industriesConfig.industriesSubBar || prev.metadata.industriesSubBar
        }
      }));
    } else if (activeTab === 'PRICING_PAGE' && pricingConfig) {
      setForm(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          pricingHero: pricingConfig.pricingHero || prev.metadata.pricingHero,
          pricingAssurance: pricingConfig.pricingAssurance || prev.metadata.pricingAssurance,
          pricingAddOns: pricingConfig.pricingAddOns || prev.metadata.pricingAddOns
        }
      }));
    }
  }, [activeTab, industriesConfig, pricingConfig]);

  useEffect(() => {
    if (!selectedNode && form.title && !form.slug) {
      setForm(prev => ({ 
        ...prev, 
        slug: prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') 
      }));
    }
  }, [form.title, form.slug, selectedNode]);

  const handleOpenDialog = (node: ManagedContentNode | null = null) => {
    setUploadProgress(0);
    setUploadError(null);
    const category = activeTab === 'HERO' ? 'SYSTEM' : activeTab as ManagedCategory;
    
    if (node) {
      setSelectedNode(node);
      setForm({
        title: node.title, slug: node.slug, description: node.description, category: node.category,
        toolCategory: node.toolCategory || 'Frontend',
        status: node.status, displayOrder: node.displayOrder || 0, icon: node.icon || 'Cpu', image: node.image || '',
        websiteUrl: node.websiteUrl || '', isPublic: node.isPublic ?? true,
        seo: { 
          title: node.seo?.title || '', 
          description: node.seo?.description || '', 
          keywords: Array.isArray(node.seo?.keywords) ? node.seo.keywords.join(', ') : '',
          canonicalUrl: node.seo?.canonicalUrl || '',
          ogImage: node.seo?.ogImage || '',
          robotsIndex: node.seo?.robotsIndex ?? true
        },
        body: node.body || { html: '', css: '' }, 
        metadata: { 
          ...node.metadata,
          internalBudgetItems: node.metadata?.internalBudgetItems || [],
          features: node.metadata?.features || [],
          teamStats: node.metadata?.teamStats || form.metadata.teamStats,
          servicesStats: node.metadata?.servicesStats || form.metadata.servicesStats
        } as any
      });
    } else {
      setSelectedNode(null);
      setForm({ 
        title: '', slug: '', description: '', 
        category, 
        toolCategory: 'Frontend',
        status: 'draft', 
        displayOrder: 0, icon: 'Cpu', image: '', websiteUrl: '', isPublic: true,
        seo: { title: '', description: '', keywords: '', canonicalUrl: '', ogImage: '', robotsIndex: true }, 
        body: { html: '', css: '' }, 
        metadata: {
          templateId: '',
          templateFields: {},
          basePrice: '',
          baseCurrency: 'USD',
          features: [],
          isPopular: false,
          ctaText: 'Initialize Discovery',
          blockType: 'HERO',
          assignedPages: [],
          serviceType: '',
          internalBudgetItems: [],
          financeCategory: '',
          aboutHero: { badge: 'ABOUT US', title: '', subtitle: '' },
          aboutStats: [
            { label: 'Projects Delivered', value: '100+', icon: 'Briefcase' },
            { label: 'Happy Clients', value: '50+', icon: 'Users' },
            { label: 'Years Experience', value: '5+', icon: 'Trophy' },
            { label: 'Client Satisfaction', value: '99.9%', icon: 'ShieldCheck' }
          ],
          whoWeAre: { 
            badge: 'WHO WE ARE', 
            title: 'Building Digital Solutions for a Better Tomorrow', 
            description: '', 
            imageMain: '', 
            imageSecondary: '', 
            pillars: [
              { title: 'Our Mission', desc: '', icon: 'Target' },
              { title: 'Our Vision', desc: '', icon: 'Eye' },
              { title: 'Our Values', desc: '', icon: 'Heart' }
            ]
          },
          journey: [
            { year: '2020', title: '' },
            { year: '2021', title: '' },
            { year: '2022', title: '' },
            { year: '2024', title: '' },
            { year: '2026', title: '' }
          ],
          globalPresence: { 
            title: 'Working with Clients Worldwide', 
            description: '', 
            bgImage: '',
            locations: [
              { country: 'Canada', count: '40+', flag: '🇨🇦' },
              { country: 'USA', count: '25+', flag: '🇺🇸' },
              { country: 'UK', count: '15+', flag: '🇬🇧' },
              { country: 'Other Regions', count: '20+', flag: '🌐' }
            ]
          },
          teamHero: { badge: 'OUR PEOPLE. OUR STRENGTH.', title: '', subtitle: '', handwritten: 'Great People Build Great Things', bgImage: '' },
          teamStats: [
            { label: 'Team Members', value: '15+', icon: 'Users', color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Years Together', value: '5+', icon: 'ShieldCheck', color: 'text-green-500', bg: 'bg-green-500/10' },
            { label: 'Passionate', value: '100%', icon: 'Heart', color: 'text-red-500', bg: 'bg-red-500/10' },
            { label: 'A Smarter Tomorrow', value: '1 Goal', icon: 'TrendingUp', color: 'text-apn-cyan', bg: 'bg-apn-cyan/10' }
          ],
          teamCulture: { 
            title: 'Our Culture', 
            subtitle: 'A positive, creative and growth-driven environment.', 
            image: '', 
            values: [
              { title: 'Collaborative', desc: 'We support and grow together.', icon: 'Users', color: 'text-blue-500' },
              { title: 'Innovative', desc: 'We embrace new ideas.', icon: 'Lightbulb', color: 'text-green-500' },
              { title: 'Balanced', desc: 'We value work and life.', icon: 'Scale', color: 'text-primary' },
              { title: 'Impact Driven', desc: 'We create real value.', icon: 'Target', color: 'text-accent' }
            ] 
          },
          servicesHero: { badge: 'OUR SERVICES', title: 'Digital Solutions \nfor a Smarter Tomorrow', subtitle: '', handwritten: 'Your Growth Partner', bgImage: '' },
          servicesStats: [
            { label: 'Categories', value: '10+', icon: 'Box' },
            { label: 'Happy Clients', value: '500+', icon: 'Users' },
            { label: 'Satisfaction', value: '98%', icon: 'ShieldCheck' }
          ],
          industriesHero: { badge: 'INDUSTRIES', title: 'Industry-Focused \nDigital Solutions', subtitle: 'Every industry has unique challenges. We deliver tailored web, app and ERP solutions.', handwritten: 'Different Industries Stronger Together', bgImage: '' },
          industriesSubBar: [
            { label: 'Tailored Solutions', icon: 'Zap' },
            { label: 'Industry Expertise', icon: 'Target' },
            { label: 'Real Business Impact', icon: 'ShieldCheck' }
          ],
          pricingHero: { badge: 'PRICING PLANS', title: 'Flexible Plans for \nEvery Business', subtitle: 'Professional digital solutions tailored to your goals, industry and budget.', handwritten: 'Ideas Solutions Growth', bgImage: '' },
          pricingAssurance: [
            { label: 'Transparent Pricing', icon: 'ShieldCheck' },
            { label: 'Customizable Solutions', icon: 'Settings' },
            { label: 'Dedicated Support', icon: 'Headset' }
          ],
          pricingAddOns: [
            { label: 'Extra Pages', price: '$20 /page', icon: 'FileText' },
            { label: 'Content Writing', price: '$50 /page', icon: 'Edit3' },
            { label: 'SEO Optimization', price: '$199 /project', icon: 'Target' },
            { label: 'Logo Design', price: '$299', icon: 'Palette' },
            { label: 'Maintenance Plan', price: '$49 /month', icon: 'History' },
            { label: 'Speed Optimization', price: '$149', icon: 'Zap' }
          ]
        } as any
      });
    }
    setIsDialogOpen(true);
  };

  const addStandardCostToBudget = (itemId: string) => {
    const item = standardCosts.find((i: any) => i.id === itemId);
    if (item) {
      const budgetItems = [...(form.metadata.internalBudgetItems || [])];
      const newItem = {
        id: item.id,
        title: item.title,
        cost: parseFloat(item.metadata?.basePrice || '0'),
        category: item.metadata?.financeCategory || 'Other'
      };
      const updatedItems = [...budgetItems, newItem];
      const total = updatedItems.reduce((acc: number, curr: any) => acc + curr.cost, 0);
      setForm(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          internalBudgetItems: updatedItems,
          basePrice: total.toString()
        }
      }));
      toast({ title: "Item Added", description: `${item.title} added to package price.` });
    }
  };

  const removeBudgetItem = (idx: number) => {
    const updatedItems = form.metadata.internalBudgetItems.filter((_: any, i: number) => i !== idx);
    const total = updatedItems.reduce((acc: number, curr: any) => acc + curr.cost, 0);
    setForm(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        internalBudgetItems: updatedItems,
        basePrice: total.toString()
      }
    }));
  };

  const addFeatureNode = () => {
    const current = form.metadata.features || [];
    setForm({ ...form, metadata: { ...form.metadata, features: [...current, ''] } });
  };

  const removeFeatureNode = (idx: number) => {
    const current = form.metadata.features || [];
    setForm({ ...form, metadata: { ...form.metadata, features: current.filter((_: any, i: number) => i !== idx) } });
  };

  const updateFeatureNode = (idx: number, val: string) => {
    const current = [...(form.metadata.features || [])];
    current[idx] = val;
    setForm({ ...form, metadata: { ...form.metadata, features: current } });
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadError(null);
    setUploadProgress(1);
    const localUrl = URL.createObjectURL(file);
    if (field.includes('.')) {
      const parts = field.split('.');
      if (parts.length === 2) {
        const [parent, child] = parts;
        setForm(prev => ({ ...prev, [parent]: { ...(prev as any)[parent], [child]: localUrl } }));
      } else if (parts.length === 3 && parts[0] === 'meta') {
        const [_, section, child] = parts;
        setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [section]: { ...prev.metadata[section], [child]: localUrl } } }));
      }
    } else {
      setForm(prev => ({ ...prev, [field]: localUrl }));
    }
    try {
      const optimizedBlob = await optimizeImageToWebP(file);
      const timestamp = Date.now();
      const baseName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
      const storagePath = `cms/assets/${timestamp}_${baseName}.webp`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, optimizedBlob);
      uploadTask.on('state_changed', 
        (snapshot) => setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
        (error) => { setUploadError(error.message); setUploadProgress(0); },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          if (field.includes('.')) {
             const parts = field.split('.');
             if (parts.length === 2) {
                const [p, c] = parts;
                setForm(prev => ({ ...prev, [p]: { ...(prev as any)[p], [c]: url } }));
             } else if (parts.length === 3 && parts[0] === 'meta') {
                const [_, section, child] = parts;
                setForm(prev => ({ ...prev, metadata: { ...prev.metadata, [section]: { ...prev.metadata[section], [child]: url } } }));
             }
          } else {
             setForm(prev => ({ ...prev, [field]: url }));
          }
          setUploadProgress(0);
          toast({ title: "Asset Synchronized" });
        }
      );
    } catch (err: any) {
       setUploadError(err.message);
       setUploadProgress(0);
    }
  };

  const handleSaveNode = async () => {
    if (!user) return;
    setIsProcessing('save');
    try {
      const result = await stabilizeManagedNode({
        ...form,
        seo: {
          ...form.seo,
          keywords: typeof form.seo.keywords === 'string' ? form.seo.keywords.split(',').map(k => k.trim()).filter(Boolean) : form.seo.keywords
        } as any,
        id: selectedNode?.id
      });
      if (result.success) {
        toast({ title: "Registry Node Stabilized" });
        setIsDialogOpen(false);
      } else {
        toast({ variant: "destructive", title: "Stabilization Failed", description: result.error });
      }
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveHero = async () => {
    if (!user) return;
    setIsProcessing('hero');
    try {
      await setDoc(doc(db, 'managed_content', 'hero-configuration'), {
        ...heroForm,
        id: 'hero-configuration',
        category: 'HERO',
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Hero Mesh Stabilized" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSaveIndustriesMeta = async () => {
    if (!user) return;
    setIsProcessing('industries_meta');
    try {
      await setDoc(doc(db, 'managed_content', 'industries-configuration'), {
        ...form.metadata,
        id: 'industries-configuration',
        category: 'INDUSTRIES_PAGE',
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Industries Registry Updated" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleSavePricingMeta = async () => {
    if (!user) return;
    setIsProcessing('pricing_meta');
    try {
      await setDoc(doc(db, 'managed_content', 'pricing-configuration'), {
        ...form.metadata,
        id: 'pricing-configuration',
        category: 'PRICING_PAGE',
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Pricing Registry Updated" });
    } finally {
      setIsProcessing(null);
    }
  };

  const handlePurge = async (id: string) => {
    if (!confirm('Execute clinical purge?')) return;
    setIsProcessing(id);
    try {
      const result = await purgeManagedNode(id);
      if (result.success) toast({ title: "Node Purged" });
    } finally {
      setIsProcessing(null);
    }
  };

  const activeCategoryData = CMS_REGISTRY.find(c => c.id === activeTab);

  const filteredNodes = useMemo(() => {
    return catNodes.filter(n => 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.slug.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [catNodes, searchQuery]);

  return (
    <div className="space-y-12 pb-32">
      {activeTab === 'HERO' ? (
        <div className="animate-fade-in-up space-y-8">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                <Card className="border-none glass-card p-10 space-y-8">
                  <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 font-headline">
                            <Rocket className="w-6 h-6 text-primary" /> Hero Configuration
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-secondary/10 rounded-2xl border border-border/50">
                          <Label htmlFor="hero-visibility" className="text-[10px] font-black uppercase tracking-widest">Public Visibility</Label>
                          <Switch id="hero-visibility" disabled={!canManage} checked={heroForm.isVisible} onCheckedChange={(c) => setHeroForm({...heroForm, isVisible: c})} />
                      </div>
                  </div>
                  <div className="space-y-6 overflow-y-auto max-h-[600px] custom-scrollbar pr-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Pulsing Badge Node</Label>
                        <Input disabled={!canManage} value={heroForm.badge} onChange={e => setHeroForm({...heroForm, badge: e.target.value})} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Main H1 Narrative</Label>
                        <Textarea disabled={!canManage} value={heroForm.title} onChange={e => setHeroForm({...heroForm, title: e.target.value})} className="h-24 text-xl font-black rounded-2xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Supporting Copy</Label>
                        <Textarea disabled={!canManage} value={heroForm.subtitle} onChange={e => setHeroForm({...heroForm, subtitle: e.target.value})} className="h-24 rounded-2xl" />
                      </div>
                      <div className="space-y-4 pt-6 border-t border-border/20">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Sparkles className="w-4 h-4" /> Hero Animation</h4>
                        <Select disabled={!canManage} value={heroForm.animationPreset} onValueChange={(v: HeroAnimationPreset) => setHeroForm({...heroForm, animationPreset: v})}>
                          <SelectTrigger className="h-12 rounded-2xl"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-xl">{HERO_ANIMATIONS.map(opt => <SelectItem key={opt.id} value={opt.id} disabled={!opt.enabled}><div className="flex flex-col py-1"><span className="font-bold">{opt.name}</span><span className="text-[9px] font-medium opacity-60 uppercase">{opt.description}</span></div></SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                  </div>
                  {canManage && (
                    <div className="pt-8 border-t border-border/20 flex justify-end">
                        <Button onClick={handleSaveHero} disabled={isProcessing === 'hero'} className="h-14 px-12 rounded-2xl gap-3 shadow-2xl">
                          {isProcessing === 'hero' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-5 h-5" />}
                          Stabilize Hero Mesh
                        </Button>
                    </div>
                  )}
                </Card>
                <div className="space-y-8">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4"><Eye className="w-4 h-4" /> Live Projection</h4>
                  <div className="bg-background rounded-[3rem] border border-border/50 shadow-2xl overflow-hidden min-h-[600px] relative flex flex-col justify-center p-12">
                      <div className="absolute inset-0 -z-10 liquid-mesh opacity-20" />
                      <div className="h-[250px] relative">
                          <HeroAnimation preset={heroForm.animationPreset} speed={heroForm.animationSpeed} intensity={heroForm.animationScale} customCode={heroForm.customCanvasCode} />
                      </div>
                  </div>
                </div>
            </div>
        </div>
      ) : activeTab === 'SERVICES_PAGE' ? (
        <div className="animate-fade-in-up space-y-12">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <Card className="border-none glass-card p-10 space-y-10">
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase font-headline">
                       <Zap className="w-6 h-6 text-primary" /> Services Page Meta
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground">Orchestrate the global Services page attributes.</p>
                 </div>
                 
                 <div className="space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
                    <div className="space-y-8">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Hero Configuration</h4>
                       <div className="space-y-4">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Badge</Label>
                             <Input value={form.metadata.servicesHero?.badge} onChange={e => setForm({...form, metadata: {...form.metadata, servicesHero: {...form.metadata.servicesHero, badge: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Main Title (Supports \n)</Label>
                             <Input value={form.metadata.servicesHero?.title} onChange={e => setForm({...form, metadata: {...form.metadata, servicesHero: {...form.metadata.servicesHero, title: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Supporting Copy</Label>
                             <Textarea value={form.metadata.servicesHero?.subtitle} onChange={e => setForm({...form, metadata: {...form.metadata, servicesHero: {...form.metadata.servicesHero, subtitle: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Handwritten Overlay</Label>
                             <Input value={form.metadata.servicesHero?.handwritten} onChange={e => setForm({...form, metadata: {...form.metadata, servicesHero: {...form.metadata.servicesHero, handwritten: e.target.value}}})} />
                          </div>
                          <div className="space-y-4">
                              <Label className="text-[10px] font-black uppercase text-primary">Background Asset</Label>
                              <div className="flex gap-6 items-center p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                                 <div className="relative w-20 h-20 bg-background rounded-2xl flex items-center justify-center border border-border/50 overflow-hidden shadow-inner">
                                    {form.metadata.servicesHero?.bgImage ? <Image src={form.metadata.servicesHero.bgImage} alt="" fill className="object-cover" unoptimized /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                                 </div>
                                 <div className="space-y-2 flex-1">
                                    <Button onClick={() => logoInputRef.current?.click()} variant="outline" className="w-full rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest"><Upload className="w-3.5 h-3.5" /> Upload Visual</Button>
                                    <input type="file" id="services-bg-upload" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'meta.servicesHero.bgImage')} />
                                 </div>
                              </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8 pt-8 border-t border-border/20">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Tactical Telemetry (Stats)</h4>
                       <div className="space-y-4">
                          {form.metadata.servicesStats?.map((stat: any, i: number) => (
                             <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Label</Label>
                                   <Input value={stat.label} onChange={e => {
                                      const s = [...form.metadata.servicesStats];
                                      s[i].label = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, servicesStats: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Value</Label>
                                   <Input value={stat.value} onChange={e => {
                                      const s = [...form.metadata.servicesStats];
                                      s[i].value = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, servicesStats: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                   <Select value={stat.icon} onValueChange={v => {
                                      const s = [...form.metadata.servicesStats];
                                      s[i].icon = v;
                                      setForm({...form, metadata: {...form.metadata, servicesStats: s}});
                                   }}>
                                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                         <SelectItem value="Box">Box</SelectItem>
                                         <SelectItem value="Users">Users</SelectItem>
                                         <SelectItem value="ShieldCheck">Shield</SelectItem>
                                         <SelectItem value="Zap">Zap</SelectItem>
                                      </SelectContent>
                                   </Select>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={async () => {
                      setIsProcessing('services_meta');
                      await setDoc(doc(db, 'managed_content', 'services-configuration'), {
                        ...form.metadata,
                        id: 'services-configuration',
                        category: 'SERVICES_PAGE',
                        updatedAt: serverTimestamp()
                      }, { merge: true });
                      setIsProcessing(null);
                      toast({ title: "Services Registry Updated" });
                    }} disabled={isProcessing !== null} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                       {isProcessing === 'services_meta' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                       Save Services Meta
                    </Button>
                 </div>
              </Card>

              <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4"><Eye className="w-4 h-4" /> Meta Projection</h4>
                 <div className="p-10 bg-background rounded-[3rem] border border-border/50 shadow-2xl space-y-10 flex flex-col justify-center min-h-[500px]">
                    <div className="space-y-4 text-center">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-widest">{form.metadata.servicesHero?.badge}</Badge>
                       <h4 className="text-3xl font-black uppercase tracking-tighter leading-none whitespace-pre-wrap">{form.metadata.servicesHero?.title}</h4>
                       <p className="text-sm text-muted-foreground font-medium max-w-sm mx-auto">{form.metadata.servicesHero?.subtitle}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                       {form.metadata.servicesStats?.map((s: any, i: number) => (
                         <div key={i} className="text-center p-4 bg-secondary/5 rounded-2xl border border-border/30">
                            <p className="text-xl font-black">{s.value}</p>
                            <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">{s.label}</p>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      ) : activeTab === 'INDUSTRIES_PAGE' ? (
        <div className="animate-fade-in-up space-y-12">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <Card className="border-none glass-card p-10 space-y-10">
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase font-headline">
                       <Briefcase className="w-6 h-6 text-primary" /> Industries Page Meta
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground">Manage the global Industries page configuration mesh.</p>
                 </div>
                 
                 <div className="space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
                    <div className="space-y-8">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Hero Architecture</h4>
                       <div className="space-y-4">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Badge</Label>
                             <Input value={form.metadata.industriesHero?.badge} onChange={e => setForm({...form, metadata: {...form.metadata, industriesHero: {...form.metadata.industriesHero, badge: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Main H1 Title</Label>
                             <Input value={form.metadata.industriesHero?.title} onChange={e => setForm({...form, metadata: {...form.metadata, industriesHero: {...form.metadata.industriesHero, title: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Supporting Copy</Label>
                             <Textarea value={form.metadata.industriesHero?.subtitle} onChange={e => setForm({...form, metadata: {...form.metadata, industriesHero: {...form.metadata.industriesHero, subtitle: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Handwritten Mesh</Label>
                             <Input value={form.metadata.industriesHero?.handwritten} onChange={e => setForm({...form, metadata: {...form.metadata, industriesHero: {...form.metadata.industriesHero, handwritten: e.target.value}}})} />
                          </div>
                          <div className="space-y-4">
                              <Label className="text-[10px] font-black uppercase text-primary">Atmospheric Background</Label>
                              <div className="flex gap-6 items-center p-6 bg-secondary/5 rounded-[2rem] border border-border/50">
                                 <div className="relative w-20 h-20 bg-background rounded-2xl flex items-center justify-center border border-border/50 overflow-hidden shadow-inner">
                                    {form.metadata.industriesHero?.bgImage ? <Image src={form.metadata.industriesHero.bgImage} alt="" fill className="object-cover" unoptimized /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                                 </div>
                                 <div className="space-y-2 flex-1">
                                    <Button onClick={() => logoInputRef.current?.click()} variant="outline" className="w-full rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest"><Upload className="w-3.5 h-3.5" /> Upload Asset</Button>
                                    <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'meta.industriesHero.bgImage')} />
                                 </div>
                              </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8 pt-8 border-t border-border/20">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Technical Sub-Bar</h4>
                       <div className="space-y-4">
                          {form.metadata.industriesSubBar?.map((item: any, i: number) => (
                             <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Label</Label>
                                   <Input value={item.label} onChange={e => {
                                      const s = [...form.metadata.industriesSubBar];
                                      s[i].label = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, industriesSubBar: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                   <Select value={item.icon} onValueChange={v => {
                                      const s = [...form.metadata.industriesSubBar];
                                      s[i].icon = v;
                                      setForm({...form, metadata: {...form.metadata, industriesSubBar: s}});
                                   }}>
                                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                         <SelectItem value="Zap">Zap</SelectItem>
                                         <SelectItem value="Target">Target</SelectItem>
                                         <SelectItem value="ShieldCheck">Shield</SelectItem>
                                         <SelectItem value="Globe">Globe</SelectItem>
                                      </SelectContent>
                                   </Select>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={handleSaveIndustriesMeta} disabled={isProcessing !== null} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                       {isProcessing === 'industries_meta' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                       Save Industries Meta
                    </Button>
                 </div>
              </Card>

              <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4"><Eye className="w-4 h-4" /> Visual Projection</h4>
                 <div className="p-10 bg-background rounded-[3rem] border border-border/50 shadow-2xl space-y-10 flex flex-col justify-center min-h-[500px]">
                    <div className="space-y-4 text-center">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-widest">{form.metadata.industriesHero?.badge}</Badge>
                       <h4 className="text-3xl font-black uppercase tracking-tighter leading-none whitespace-pre-wrap">{form.metadata.industriesHero?.title}</h4>
                       <p className="text-sm text-muted-foreground font-medium max-w-sm mx-auto">{form.metadata.industriesHero?.subtitle}</p>
                    </div>
                    <div className="flex justify-center gap-12">
                       {form.metadata.industriesSubBar?.map((s: any, i: number) => (
                         <div key={i} className="text-center space-y-2">
                            <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center mx-auto">
                               {(() => {
                                  const Icon = ICON_MAP[s.icon] || Zap;
                                  return <Icon className="w-5 h-5 text-primary" />;
                               })()}
                            </div>
                            <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">{s.label}</p>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      ) : activeTab === 'PRICING_PAGE' ? (
        <div className="animate-fade-in-up space-y-12">
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              <Card className="border-none glass-card p-10 space-y-10">
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase font-headline">
                       <Banknote className="w-6 h-6 text-primary" /> Pricing Page Meta
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground">Orchestrate the global Pricing page narratives and add-ons.</p>
                 </div>
                 
                 <div className="space-y-10 max-h-[60vh] overflow-y-auto custom-scrollbar pr-4">
                    <div className="space-y-8">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Hero Configuration</h4>
                       <div className="space-y-4">
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Hero Badge</Label>
                             <Input value={form.metadata.pricingHero?.badge} onChange={e => setForm({...form, metadata: {...form.metadata, pricingHero: {...form.metadata.pricingHero, badge: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Main H1 Title</Label>
                             <Input value={form.metadata.pricingHero?.title} onChange={e => setForm({...form, metadata: {...form.metadata, pricingHero: {...form.metadata.pricingHero, title: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Supporting Copy</Label>
                             <Textarea value={form.metadata.pricingHero?.subtitle} onChange={e => setForm({...form, metadata: {...form.metadata, pricingHero: {...form.metadata.pricingHero, subtitle: e.target.value}}})} />
                          </div>
                          <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Handwritten Script</Label>
                             <Input value={form.metadata.pricingHero?.handwritten} onChange={e => setForm({...form, metadata: {...form.metadata, pricingHero: {...form.metadata.pricingHero, handwritten: e.target.value}}})} />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-8 pt-8 border-t border-border/20">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Assurance Mesh (Trust Nodes)</h4>
                       <div className="space-y-4">
                          {form.metadata.pricingAssurance?.map((item: any, i: number) => (
                             <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Label</Label>
                                   <Input value={item.label} onChange={e => {
                                      const s = [...form.metadata.pricingAssurance];
                                      s[i].label = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, pricingAssurance: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                   <Select value={item.icon} onValueChange={v => {
                                      const s = [...form.metadata.pricingAssurance];
                                      s[i].icon = v;
                                      setForm({...form, metadata: {...form.metadata, pricingAssurance: s}});
                                   }}>
                                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                         <SelectItem value="ShieldCheck">Shield</SelectItem>
                                         <SelectItem value="Settings">Settings</SelectItem>
                                         <SelectItem value="Headset">Headset</SelectItem>
                                         <SelectItem value="Clock">Clock</SelectItem>
                                         <SelectItem value="UserCheck2">Identity</SelectItem>
                                      </SelectContent>
                                   </Select>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-8 pt-8 border-t border-border/20">
                       <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Add-On Services Registry</h4>
                       <div className="space-y-4">
                          {form.metadata.pricingAddOns?.map((item: any, i: number) => (
                             <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-secondary/5 rounded-2xl border border-border/50">
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Service</Label>
                                   <Input value={item.label} onChange={e => {
                                      const s = [...form.metadata.pricingAddOns];
                                      s[i].label = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, pricingAddOns: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Price Node</Label>
                                   <Input value={item.price} onChange={e => {
                                      const s = [...form.metadata.pricingAddOns];
                                      s[i].price = e.target.value;
                                      setForm({...form, metadata: {...form.metadata, pricingAddOns: s}});
                                   }} />
                                </div>
                                <div className="space-y-1">
                                   <Label className="text-[8px] font-black uppercase opacity-40">Icon</Label>
                                   <Select value={item.icon} onValueChange={v => {
                                      const s = [...form.metadata.pricingAddOns];
                                      s[i].icon = v;
                                      setForm({...form, metadata: {...form.metadata, pricingAddOns: s}});
                                   }}>
                                      <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                         <SelectItem value="FileText">Document</SelectItem>
                                         <SelectItem value="Edit3">Writing</SelectItem>
                                         <SelectItem value="Target">SEO</SelectItem>
                                         <SelectItem value="Palette">Design</SelectItem>
                                         <SelectItem value="History">Maintenance</SelectItem>
                                         <SelectItem value="Zap">Speed</SelectItem>
                                      </SelectContent>
                                   </Select>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="pt-8 border-t border-border/20 flex justify-end">
                    <Button onClick={handleSavePricingMeta} disabled={isProcessing !== null} className="h-14 px-16 rounded-[2rem] gap-3 shadow-2xl">
                       {isProcessing === 'pricing_meta' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-5 h-5" />}
                       Save Pricing Meta
                    </Button>
                 </div>
              </Card>

              <div className="space-y-8">
                 <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2 ml-4"><Eye className="w-4 h-4" /> Design Projection</h4>
                 <div className="p-10 bg-background rounded-[3rem] border border-border/50 shadow-2xl space-y-10 flex flex-col justify-center min-h-[500px]">
                    <div className="space-y-4 text-center">
                       <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 uppercase font-black tracking-widest">{form.metadata.pricingHero?.badge}</Badge>
                       <h4 className="text-3xl font-black uppercase tracking-tighter leading-none whitespace-pre-wrap">{form.metadata.pricingHero?.title}</h4>
                       <p className="text-sm text-muted-foreground font-medium max-w-sm mx-auto">{form.metadata.pricingHero?.subtitle}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                       {form.metadata.pricingAssurance?.map((s: any, i: number) => (
                         <div key={i} className="text-center p-4 bg-secondary/5 rounded-2xl border border-border/30">
                            <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">{s.label}</p>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      ) : (
        <div className="animate-fade-in-up space-y-12">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-secondary/10 p-6 rounded-[2.5rem] border border-border/50">
             <div className="relative flex-1 w-full sm:max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Filter Registry..." className="pl-12 h-12 rounded-2xl bg-background/50" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
             </div>
             {canManage && (
               <Button onClick={() => handleOpenDialog()} className="h-12 rounded-2xl gap-2 shadow-2xl px-8 font-black uppercase text-xs">
                  <Plus className="w-5 h-5" /> New {activeCategoryData?.label || 'Node'}
               </Button>
             )}
          </div>
          {loadingNodes ? (
            <div className="flex justify-center p-24"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
          ) : filteredNodes.length === 0 ? (
            <EmptyState icon={activeCategoryData?.icon || Layout} title="Registry Quiescent" description="No nodes resolved." />
          ) : (
            <Card className="border-none glass-card overflow-hidden">
              <Table>
                <TableHeader><TableRow><TableHead>Identity Node</TableHead><TableHead>Order</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredNodes.map(node => (
                    <TableRow key={node.id} className="group hover:bg-primary/[0.02]">
                      <TableCell>
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10 overflow-hidden">
                               {node.image ? <Image src={node.image} alt="" width={32} height={32} className="object-contain" /> : <FileText className="w-5 h-5 text-primary" />}
                            </div>
                            <div>
                               <p className="font-black text-sm group-hover:text-primary transition-colors">{node.title}</p>
                               <p className="text-[9px] font-mono text-muted-foreground uppercase">/{node.slug}</p>
                            </div>
                         </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-black text-primary/60">{node.displayOrder || 0}</TableCell>
                      <TableCell><StatusIndicator status={node.status} label={node.status} /></TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end gap-2">
                            {canManage && (
                              <>
                                <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(node)} className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest bg-secondary/50 hover:bg-primary/5 hover:text-primary transition-all"><Edit3 className="w-3.5 h-3.5" /> Edit</Button>
                                <Link href={`/dashboard/cms/editor/${node.id}`}><Button variant="ghost" size="sm" className="h-9 px-4 rounded-xl gap-2 font-black uppercase text-[9px] tracking-widest text-primary"><Code className="w-3.5 h-3.5" /> Architect</Button></Link>
                                <Button variant="ghost" size="icon" onClick={() => handlePurge(node.id)} disabled={isProcessing === node.id} className="h-9 w-9 text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                              </>
                            )}
                         </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      )}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass-card border-none max-w-4xl rounded-[2.5rem] p-12">
          <DialogHeader className="space-y-4">
             <DialogTitle className="text-3xl font-black tracking-tight">{selectedNode ? 'Synchronize Node' : 'Initialize Node'}</DialogTitle>
          </DialogHeader>
          <div className="py-6 max-h-[65vh] overflow-y-auto custom-scrollbar pr-4 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                        <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="h-12 font-bold" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Slug</Label>
                        <Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="h-12 font-mono" />
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Status</Label>
                        <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                           <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                           <SelectContent><SelectItem value="draft">DRAFT</SelectItem><SelectItem value="published">PUBLISHED</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Order</Label>
                        <Input type="number" value={form.displayOrder} onChange={e => setForm({...form, displayOrder: parseInt(e.target.value) || 0})} className="h-12 rounded-xl" />
                      </div>
                   </div>
                </div>
                {form.category === 'ABOUT' && (
                  <Tabs defaultValue="hero" className="space-y-8 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <TabsList className="bg-background/50 p-1.5 rounded-xl flex overflow-x-auto">
                      <TabsTrigger value="hero" className="text-[9px] uppercase font-black">Hero</TabsTrigger>
                      <TabsTrigger value="stats" className="text-[9px] uppercase font-black">Stats</TabsTrigger>
                      <TabsTrigger value="who" className="text-[9px] uppercase font-black">Who We Are</TabsTrigger>
                      <TabsTrigger value="journey" className="text-[9px] uppercase font-black">Journey</TabsTrigger>
                      <TabsTrigger value="global" className="text-[9px] uppercase font-black">Global</TabsTrigger>
                    </TabsList>
                    <TabsContent value="hero" className="space-y-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Hero Badge</Label>
                          <Input value={form.metadata.aboutHero?.badge} onChange={e => setForm({...form, metadata: {...form.metadata, aboutHero: {...form.metadata.aboutHero, badge: e.target.value}}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Hero Title</Label>
                          <Input value={form.metadata.aboutHero?.title} onChange={e => setForm({...form, metadata: {...form.metadata, aboutHero: {...form.metadata.aboutHero, title: e.target.value}}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Hero Subtitle</Label>
                          <Textarea value={form.metadata.aboutHero?.subtitle} onChange={e => setForm({...form, metadata: {...form.metadata, aboutHero: {...form.metadata.aboutHero, subtitle: e.target.value}}})} />
                       </div>
                    </TabsContent>
                    <TabsContent value="stats" className="space-y-4">
                       {form.metadata.aboutStats?.map((stat: any, i: number) => (
                         <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-background/50 rounded-xl border border-border/50">
                            <Input placeholder="Label" value={stat.label} onChange={e => {
                               const s = [...form.metadata.aboutStats];
                               s[i].label = e.target.value;
                               setForm({...form, metadata: {...form.metadata, aboutStats: s}});
                            }} />
                            <Input placeholder="Value" value={stat.value} onChange={e => {
                               const s = [...form.metadata.aboutStats];
                               s[i].value = e.target.value;
                               setForm({...form, metadata: {...form.metadata, aboutStats: s}});
                            }} />
                            <Select value={stat.icon} onValueChange={v => {
                               const s = [...form.metadata.aboutStats];
                               s[i].icon = v;
                               setForm({...form, metadata: {...form.metadata, aboutStats: s}});
                            }}>
                               <SelectTrigger><SelectValue /></SelectTrigger>
                               <SelectContent>
                                  <SelectItem value="Briefcase">Briefcase</SelectItem>
                                  <SelectItem value="Users">Users</SelectItem>
                                  <SelectItem value="Trophy">Trophy</SelectItem>
                                  <SelectItem value="ShieldCheck">Shield</SelectItem>
                               </SelectContent>
                            </Select>
                         </div>
                       ))}
                    </TabsContent>
                    <TabsContent value="who" className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase opacity-60">Main Narrative Image</Label>
                             <div className="flex gap-4 items-center p-4 bg-background/50 rounded-2xl border border-border/50">
                                <div className="w-16 h-16 bg-secondary/20 rounded-xl flex items-center justify-center overflow-hidden border">
                                   {form.metadata.whoWeAre?.imageMain ? <Image src={form.metadata.whoWeAre.imageMain} alt="" width={64} height={64} className="object-cover" unoptimized /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                                </div>
                                <Button onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} variant="outline" size="sm" className="text-[10px] font-black uppercase"><Upload className="w-3.5 h-3.5 mr-2" /> Upload</Button>
                                <input type="file" ref={logoInputRef} className="hidden" onChange={e => handleAssetUpload(e, 'meta.whoWeAre.imageMain')} />
                             </div>
                          </div>
                          <div className="space-y-4">
                             <Label className="text-[10px] font-black uppercase opacity-60">Secondary Montage Image</Label>
                             <div className="flex gap-4 items-center p-4 bg-background/50 rounded-2xl border border-border/50">
                                <div className="w-16 h-16 bg-secondary/20 rounded-xl flex items-center justify-center overflow-hidden border">
                                   {form.metadata.whoWeAre?.imageSecondary ? <Image src={form.metadata.whoWeAre.imageSecondary} alt="" width={64} height={64} className="object-cover" unoptimized /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                                </div>
                                <Button onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} variant="outline" size="sm" className="text-[10px] font-black uppercase"><Upload className="w-3.5 h-3.5 mr-2" /> Upload</Button>
                             </div>
                          </div>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase opacity-60">Narrative Description</Label>
                          <Textarea value={form.metadata.whoWeAre?.description} onChange={e => setForm({...form, metadata: {...form.metadata, whoWeAre: {...form.metadata.whoWeAre, description: e.target.value}}})} />
                       </div>
                       <div className="space-y-4">
                          <Label className="text-[10px] uppercase font-black">Strategic Pillars</Label>
                          {form.metadata.whoWeAre?.pillars?.map((p: any, i: number) => (
                            <div key={i} className="p-4 bg-background/50 rounded-xl space-y-2 border border-border/50">
                               <Input value={p.title} onChange={e => {
                                  const pillars = [...form.metadata.whoWeAre.pillars];
                                  pillars[i].title = e.target.value;
                                  setForm({...form, metadata: {...form.metadata, whoWeAre: {...form.metadata.whoWeAre, pillars}}});
                               }} />
                               <Textarea value={p.desc} onChange={e => {
                                  const pillars = [...form.metadata.whoWeAre.pillars];
                                  pillars[i].desc = e.target.value;
                                  setForm({...form, metadata: {...form.metadata, whoWeAre: {...form.metadata.whoWeAre, pillars}}});
                               }} />
                            </div>
                          ))}
                       </div>
                    </TabsContent>
                    <TabsContent value="journey" className="space-y-4">
                        {form.metadata.journey?.map((j: any, i: number) => (
                          <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-background/50 rounded-xl border border-border/50">
                             <Input value={j.year} onChange={e => {
                                const jn = [...form.metadata.journey];
                                jn[i].year = e.target.value;
                                setForm({...form, metadata: {...form.metadata, journey: jn}});
                             }} />
                             <Input className="md:col-span-3" value={j.title} onChange={e => {
                                const jn = [...form.metadata.journey];
                                jn[i].title = e.target.value;
                                setForm({...form, metadata: {...form.metadata, journey: jn}});
                             }} />
                          </div>
                        ))}
                    </TabsContent>
                    <TabsContent value="global" className="space-y-6">
                        <div className="space-y-4">
                           <Label className="text-[10px] font-black uppercase opacity-60">Section Background Image</Label>
                           <div className="flex gap-4 items-center p-4 bg-background/50 rounded-2xl border border-border/50">
                              <div className="w-20 h-12 bg-secondary/20 rounded-xl flex items-center justify-center overflow-hidden border">
                                 {form.metadata.globalPresence?.bgImage ? <Image src={form.metadata.globalPresence.bgImage} alt="" width={80} height={48} className="object-cover" unoptimized /> : <ImageIcon className="w-5 h-5 opacity-20" />}
                              </div>
                              <Input placeholder="Registry Endpoint URL" value={form.metadata.globalPresence?.bgImage} onChange={e => setForm({...form, metadata: {...form.metadata, globalPresence: {...form.metadata.globalPresence, bgImage: e.target.value}}})} className="text-[10px] flex-1 font-mono" />
                              <Button onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} variant="outline" size="sm" className="text-[10px] font-black uppercase"><Upload className="w-3.5 h-3.5 mr-2" /> Upload</Button>
                              <input type="file" ref={logoInputRef} className="hidden" onChange={e => handleAssetUpload(e, 'meta.globalPresence.bgImage')} />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase opacity-60">Presence Description</Label>
                           <Textarea value={form.metadata.globalPresence?.description} onChange={e => setForm({...form, metadata: {...form.metadata, globalPresence: {...form.metadata.globalPresence, description: e.target.value}}})} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {form.metadata.globalPresence?.locations?.map((l: any, i: number) => (
                             <div key={i} className="p-4 bg-background/50 rounded-xl grid grid-cols-3 gap-2 border border-border/50">
                                <Input value={l.country} onChange={e => {
                                   const loc = [...form.metadata.globalPresence.locations];
                                   loc[i].country = e.target.value;
                                   setForm({...form, metadata: {...form.metadata, globalPresence: {...form.metadata.globalPresence, locations: loc}}});
                                }} />
                                <Input value={l.count} onChange={e => {
                                   const loc = [...form.metadata.globalPresence.locations];
                                   loc[i].count = e.target.value;
                                   setForm({...form, metadata: {...form.metadata, globalPresence: {...form.metadata.globalPresence, locations: loc}}});
                                }} />
                                <Input value={l.flag} onChange={e => {
                                   const loc = [...form.metadata.globalPresence.locations];
                                   loc[i].flag = e.target.value;
                                   setForm({...form, metadata: {...form.metadata, globalPresence: {...form.metadata.globalPresence, locations: loc}}});
                                }} />
                             </div>
                           ))}
                        </div>
                    </TabsContent>
                  </Tabs>
                )}
                {form.category === 'TEAM' && (
                  <Tabs defaultValue="hero" className="space-y-8 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <TabsList className="bg-background/50 p-1.5 rounded-xl flex">
                      <TabsTrigger value="hero" className="text-[9px] uppercase font-black flex-1">Hero</TabsTrigger>
                      <TabsTrigger value="stats" className="text-[9px] uppercase font-black flex-1">Stats</TabsTrigger>
                      <TabsTrigger value="culture" className="text-[9px] uppercase font-black flex-1">Culture</TabsTrigger>
                    </TabsList>
                    <TabsContent value="hero" className="space-y-6">
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Badge Text</Label>
                          <Input value={form.metadata.teamHero?.badge} onChange={e => setForm({...form, metadata: {...form.metadata, teamHero: {...form.metadata.teamHero, badge: e.target.value}}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Main Title</Label>
                          <Input value={form.metadata.teamHero?.title} onChange={e => setForm({...form, metadata: {...form.metadata, teamHero: {...form.metadata.teamHero, title: e.target.value}}})} />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Handwritten Narrative</Label>
                          <Input value={form.metadata.teamHero?.handwritten} onChange={e => setForm({...form, metadata: {...form.metadata, teamHero: {...form.metadata.teamHero, handwritten: e.target.value}}})} />
                       </div>
                       <div className="space-y-4">
                           <Label className="text-[10px] font-black uppercase opacity-60">Hero Background Asset</Label>
                           <div className="flex gap-4 items-center p-4 bg-background/50 rounded-2xl border border-border/50">
                              <div className="w-16 h-16 bg-secondary/20 rounded-xl flex items-center justify-center overflow-hidden border">
                                 {form.metadata.teamHero?.bgImage ? <Image src={form.metadata.teamHero.bgImage} alt="" width={64} height={64} className="object-cover" unoptimized /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                              </div>
                              <Button onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} variant="outline" size="sm" className="text-[10px] font-black uppercase"><Upload className="w-3.5 h-3.5 mr-2" /> Upload</Button>
                              <input type="file" ref={logoInputRef} className="hidden" onChange={e => handleAssetUpload(e, 'meta.teamHero.bgImage')} />
                           </div>
                       </div>
                    </TabsContent>
                    <TabsContent value="stats" className="space-y-4">
                       {form.metadata.teamStats?.map((stat: any, i: number) => (
                         <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-background/50 rounded-xl border border-border/50">
                            <Input placeholder="Label" value={stat.label} onChange={e => {
                               const s = [...form.metadata.teamStats];
                               s[i].label = e.target.value;
                               setForm({...form, metadata: {...form.metadata, teamStats: s}});
                            }} />
                            <Input placeholder="Value" value={stat.value} onChange={e => {
                               const s = [...form.metadata.teamStats];
                               s[i].value = e.target.value;
                               setForm({...form, metadata: {...form.metadata, teamStats: s}});
                            }} />
                         </div>
                       ))}
                    </TabsContent>
                    <TabsContent value="culture" className="space-y-6">
                       <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase opacity-60">Culture Image</Label>
                          <div className="flex gap-4 items-center p-4 bg-background/50 rounded-2xl border border-border/50">
                             <div className="w-16 h-16 bg-secondary/20 rounded-xl flex items-center justify-center overflow-hidden border">
                                {form.metadata.teamCulture?.image ? <Image src={form.metadata.teamCulture.image} alt="" width={64} height={64} className="object-cover" unoptimized /> : <ImageIcon className="w-6 h-6 opacity-20" />}
                             </div>
                             <Button onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} variant="outline" size="sm" className="text-[10px] font-black uppercase"><Upload className="w-3.5 h-3.5 mr-2" /> Upload</Button>
                             <input type="file" ref={logoInputRef} className="hidden" onChange={e => handleAssetUpload(e, 'meta.teamCulture.image')} />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-black opacity-60">Culture Title</Label>
                          <Input value={form.metadata.teamCulture?.title} onChange={e => setForm({...form, metadata: {...form.metadata, teamCulture: {...form.metadata.teamCulture, title: e.target.value}}})} />
                       </div>
                       <div className="space-y-4">
                          <Label className="text-[10px] uppercase font-black">Culture Grid Items</Label>
                          {form.metadata.teamCulture?.values?.map((v: any, i: number) => (
                             <div key={i} className="p-4 bg-background/50 rounded-xl space-y-2 border border-border/50">
                                <Input value={v.title} onChange={e => {
                                   const values = [...form.metadata.teamCulture.values];
                                   values[i].title = e.target.value;
                                   setForm({...form, metadata: {...form.metadata, teamCulture: {...form.metadata.teamCulture, values}}});
                                }} />
                                <Textarea value={v.desc} onChange={e => {
                                   const values = [...form.metadata.teamCulture.values];
                                   values[i].desc = e.target.value;
                                   setForm({...form, metadata: {...form.metadata, teamCulture: {...form.metadata.teamCulture, values}}});
                                }} className="h-16" />
                             </div>
                          ))}
                       </div>
                    </TabsContent>
                  </Tabs>
                )}
                {(form.category === 'SYSTEM' || form.category === 'SERVICE' || form.category === 'SOLUTION' || form.category === 'INDUSTRY' || form.category === 'COURSE_CATEGORY') && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
                       <Zap className="w-5 h-5" /> {form.category} Parameters
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Technical Icon</Label>
                        <Select value={form.icon} onValueChange={v => setForm({...form, icon: v})}>
                          <SelectTrigger className="rounded-xl h-11 bg-background"><SelectValue /></SelectTrigger>
                          <SelectContent className="max-h-64">{SERVICE_ICONS.map(i => <SelectItem key={i} value={i}>{i.toUpperCase()}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Registry Category (Reference)</Label>
                         <Input placeholder="e.g. ERP, Frontend, Strategy" value={form.metadata?.serviceType || ''} onChange={e => setForm({...form, metadata: {...form.metadata, serviceType: e.target.value}})} className="h-11 rounded-xl bg-background" />
                      </div>
                    </div>
                  </div>
                )}
                {form.category === 'PACKAGES' && (
                  <div className="space-y-8 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><PackageIcon className="w-5 h-5" /> Package Capital Parameters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Base Price</Label>
                           <Input type="number" placeholder="0.00" value={form.metadata.basePrice} onChange={e => setForm({...form, metadata: {...form.metadata, basePrice: e.target.value}})} className="h-12 rounded-xl bg-background font-black" />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Currency</Label>
                           <Select value={form.metadata.baseCurrency} onValueChange={v => setForm({...form, metadata: {...form.metadata, baseCurrency: v}})}>
                              <SelectTrigger className="h-12 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                              <SelectContent><SelectItem value="USD">USD ($)</SelectItem><SelectItem value="CAD">CAD ($)</SelectItem><SelectItem value="EUR">EUR (€)</SelectItem></SelectContent>
                           </Select>
                        </div>
                        <div className="flex flex-col justify-center space-y-3 pt-2">
                           <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Featured Package</Label>
                           <Switch checked={form.metadata.isPopular} onCheckedChange={c => setForm({...form, metadata: {...form.metadata, isPopular: c}})} />
                        </div>
                    </div>
                    <div className="space-y-4">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Call-to-Action Narrative</Label>
                       <Input placeholder="e.g. Initialize Discovery" value={form.metadata.ctaText} onChange={e => setForm({...form, metadata: {...form.metadata, ctaText: e.target.value}})} className="h-11 rounded-xl" />
                    </div>
                    <div className="space-y-6 pt-4 border-t border-border/10">
                        <div className="flex justify-between items-center">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1 flex items-center gap-2">
                              <PlusCircle className="w-3.5 h-3.5" /> Technical Feature Mesh
                           </Label>
                           <Button variant="ghost" size="sm" onClick={addFeatureNode} className="text-[8px] font-black uppercase h-8"><Plus className="w-3 h-3 mr-1" /> Add Node</Button>
                        </div>
                        <div className="space-y-3">
                           {form.metadata.features?.map((feat: string, i: number) => (
                             <div key={i} className="flex gap-2 animate-fade-in-up">
                               <Input value={feat} onChange={e => updateFeatureNode(i, e.target.value)} placeholder="Enter technical deliverable..." className="h-10 rounded-xl bg-background" />
                               <Button variant="ghost" size="icon" onClick={() => removeFeatureNode(i)} className="h-10 w-10 text-destructive"><X className="w-4 h-4" /></Button>
                             </div>
                           ))}
                        </div>
                        <div className="space-y-2 pt-6 border-t border-border/10">
                           <Label className="text-[10px] font-black uppercase tracking-widest text-accent ml-1 flex items-center gap-2">
                              <PlusCircle className="w-3.5 h-3.5" /> Estimator Mesh (Internal)
                           </Label>
                           <Select onValueChange={addStandardCostToBudget}>
                              <SelectTrigger className="rounded-xl h-11 border-accent/20 bg-accent/5">
                                 <SelectValue placeholder="Add cost blueprint..." />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                 {standardCosts.map((item: any) => (
                                   <SelectItem key={item.id} value={item.id}>{item.title} (${item.metadata?.basePrice})</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                        </div>
                        {form.metadata.internalBudgetItems?.length > 0 && (
                          <div className="space-y-3 p-5 bg-secondary/5 rounded-[2rem] border border-border/30 max-h-48 overflow-y-auto custom-scrollbar">
                            {form.metadata.internalBudgetItems.map((item: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-background/80 rounded-xl border border-border/50 animate-fade-in-up">
                                <div>
                                  <p className="text-[9px] font-black uppercase leading-none">{item.title}</p>
                                  <p className="text-[7px] font-black uppercase text-accent tracking-[0.2em] mt-1">{item.category}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-black text-accent">${item.cost.toLocaleString()}</span>
                                  <button onClick={() => removeBudgetItem(idx)} className="p-1 text-muted-foreground hover:text-destructive transition-colors"><X className="w-3" /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                )}
                {form.category === 'BLOCK' && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><Layers className="w-5 h-5" /> Block Architecture</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Block Classification</Label>
                          <Select value={form.metadata.blockType} onValueChange={v => setForm({...form, metadata: {...form.metadata, blockType: v}})}>
                             <SelectTrigger className="rounded-xl h-11 bg-background"><SelectValue /></SelectTrigger>
                             <SelectContent>{BLOCK_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Structural Blueprint</Label>
                          <Select value={form.metadata.templateId} onValueChange={v => setForm({...form, metadata: {...form.metadata, templateId: v}})}>
                             <SelectTrigger className="rounded-xl h-11 bg-background"><SelectValue placeholder="Select Layout" /></SelectTrigger>
                             <SelectContent>{layoutBlueprints.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}</SelectContent>
                          </Select>
                       </div>
                    </div>
                  </div>
                )}
                {form.category === 'TECHNOLOGY' && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><Binary className="w-5 h-5" /> Technology Specs</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Tool Category</Label>
                        <Select value={form.toolCategory} onValueChange={(v: ToolCategory) => setForm({...form, toolCategory: v})}>
                          <SelectTrigger className="rounded-xl h-11 bg-background"><SelectValue /></SelectTrigger>
                          <SelectContent className="max-h-64">{TOOL_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Documentation Endpoint</Label>
                         <Input placeholder="https://..." value={form.websiteUrl} onChange={e => setForm({...form, websiteUrl: e.target.value})} className="h-11 rounded-xl bg-background" />
                      </div>
                    </div>
                  </div>
                )}
                {form.category === 'PORTFOLIO' && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><BadgeCheck className="w-5 h-5" /> Partner Registry</h3>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">External Portfolio Link</Label>
                       <Input placeholder="https://..." value={form.websiteUrl} onChange={e => setForm({...form, websiteUrl: e.target.value})} className="h-11 rounded-xl bg-background" />
                    </div>
                  </div>
                )}
                {form.category === 'EXPENSE_ITEM' && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><Tags className="w-5 h-5" /> Standard Cost Attributes</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Base Production Cost</Label>
                          <Input type="number" placeholder="0.00" value={form.metadata.basePrice} onChange={e => setForm({...form, metadata: {...form.metadata, basePrice: e.target.value}})} className="h-11 rounded-xl bg-background" />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Finance Category</Label>
                          <Select value={form.metadata.financeCategory} onValueChange={v => setForm({...form, metadata: {...form.metadata, financeCategory: v}})}>
                             <SelectTrigger className="h-11 rounded-xl bg-background"><SelectValue placeholder="Select Category" /></SelectTrigger>
                             <SelectContent>{financeCategories.map((c: any) => <SelectItem key={c.id} value={c.title}>{c.title}</SelectItem>)}</SelectContent>
                          </Select>
                       </div>
                    </div>
                  </div>
                )}
                {form.category === 'CUSTOM' && (
                  <div className="space-y-6 p-8 bg-secondary/10 rounded-[2rem] border border-border/50 animate-fade-in-up">
                    <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><Layout className="w-5 h-5" /> Custom Logic Node</h3>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Layout Blueprint</Label>
                        <Select value={form.metadata.templateId} onValueChange={v => setForm({...form, metadata: {...form.metadata, templateId: v}})}>
                           <SelectTrigger className="rounded-xl h-11 bg-background"><SelectValue placeholder="Select Layout" /></SelectTrigger>
                           <SelectContent>{layoutBlueprints.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Short Narrative (Description)</Label>
                   <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="min-h-[100px] rounded-2xl" />
                </div>
                <div className="space-y-6 pt-10 border-t border-border/20">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Identity Visual</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 bg-secondary/5 rounded-[2rem] border border-border/50">
                      <div className="relative group shrink-0 mx-auto md:mx-0">
                          <div className="w-24 h-24 bg-background rounded-2xl border-2 border-border/50 flex items-center justify-center overflow-hidden shadow-inner relative">
                            {form.image ? <Image src={form.image} alt="" fill className="object-contain" unoptimized /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                            {uploadProgress > 0 && <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center z-20"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>}
                          </div>
                          <button type="button" onClick={() => { setSelectedNode(null); logoInputRef.current?.click(); }} className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-xl"><Upload className="w-4 h-4" /></button>
                          <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleAssetUpload(e, 'image')} />
                      </div>
                      <div className="flex-1 space-y-4">
                          <div className="space-y-1">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Visual Registry Endpoint</Label>
                            <Input placeholder="https://..." value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="h-10 text-[10px]" />
                          </div>
                      </div>
                  </div>
                </div>
                <div className="space-y-8 pt-10 border-t border-border/20">
                  <h3 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2"><SearchCode className="w-5 h-5" /> Search Intelligence (SEO)</h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Meta Title Override</Label>
                       <Input value={form.seo.title} onChange={e => setForm({...form, seo: {...form.seo, title: e.target.value}})} />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Meta Description</Label>
                       <Textarea value={form.seo.description} onChange={e => setForm({...form, seo: {...form.seo, description: e.target.value}})} className="min-h-[80px]" />
                    </div>
                  </div>
                </div>
          </div>
          <DialogFooter className="pt-8 border-t border-border/20">
             <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Abort</Button>
             <Button onClick={handleSaveNode} disabled={isProcessing !== null || !form.title || uploadProgress > 0} className="px-12 shadow-2xl h-14 rounded-2xl font-black uppercase text-xs tracking-widest bg-primary text-white">
                {isProcessing === 'save' ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Stabilize Node
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
