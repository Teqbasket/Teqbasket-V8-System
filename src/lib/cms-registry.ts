import { 
  Cpu, Binary, Zap, Lightbulb, Briefcase, GraduationCap, 
  Layers, Layout, Package, Tags, BadgeCheck, ClipboardList, 
  FileText, Shield, CreditCard, ListTree, Box, Rocket,
  Paintbrush, Info, Users, Banknote, ListTodo, Star, HelpCircle, 
  PlusCircle, Search, Headset, Lock, UserCheck
} from 'lucide-react';
import { ManagedCategory } from '@/types/domain';

/**
 * APN Unified CMS Registry
 * 
 * The authoritative source of truth for all managed content categories.
 * Orchestrates icons, labels, and groups for both the UI and sidebar mesh.
 * UPDATED: Injected CLIENT_LOGOS and CLIENT_LOGOS_PAGE for the homepage discovery mesh.
 */

export interface CMSCategoryConfig {
  id: ManagedCategory;
  label: string;
  icon: any;
  desc: string;
  group: 'CONTENT' | 'BUSINESS' | 'PUBLISHING' | 'COMMERCE' | 'FINANCE';
}

export const CMS_REGISTRY: CMSCategoryConfig[] = [
  { id: 'SYSTEM', label: 'Systems', icon: Cpu, desc: 'Centralized enterprise management nodes (ERP, CRM, LMS).', group: 'CONTENT' },
  { id: 'TECHNOLOGY', label: 'Tech Stack', icon: Binary, desc: 'Corporate technology stack and core engineering frameworks.', group: 'CONTENT' },
  { id: 'SERVICE', label: 'Services', icon: Zap, desc: 'Technical delivery modules and service capabilities.', group: 'CONTENT' },
  { id: 'SERVICE_CATEGORY', label: 'Service Categories', icon: ListTodo, desc: 'Manual categorization mesh for technical services.', group: 'CONTENT' },
  { id: 'ADDON', label: 'Technical Add-Ons', icon: PlusCircle, desc: 'High-fidelity technical enhancements for projects.', group: 'CONTENT' },
  { id: 'SOLUTION', label: 'Solutions', icon: Lightbulb, desc: 'Strategic enterprise architecture solutions.', group: 'CONTENT' },
  { id: 'INDUSTRY', label: 'Industries', icon: Briefcase, desc: 'Sector-specific operational vertical nodes.', group: 'CONTENT' },
  { id: 'COURSE_CATEGORY', label: 'Course Category', icon: GraduationCap, desc: 'Educational vertical discovery nodes.', group: 'CONTENT' },
  { id: 'BLOCK', label: 'Blocks', icon: Layers, desc: 'Reusable high-fidelity UI components.', group: 'CONTENT' },
  { id: 'LAYOUT_TEMPLATE', label: 'Layout Blueprints', icon: Paintbrush, desc: 'Reusable structural templates for blocks and pages.', group: 'CONTENT' },
  { id: 'CUSTOM', label: 'Custom', icon: Layout, desc: 'Bespoke operational landing nodes.', group: 'CONTENT' },
  { id: 'ABOUT', label: 'About Page', icon: Info, desc: 'High-fidelity About Us content orchestration.', group: 'CONTENT' },
  { id: 'TEAM', label: 'Team Page', icon: Users, desc: 'Strategic Team Registry and culture orchestration.', group: 'CONTENT' },
  { id: 'SERVICES_PAGE', label: 'Services Page', icon: Zap, desc: 'High-fidelity Services page hero and stats orchestration.', group: 'CONTENT' },
  { id: 'INDUSTRIES_PAGE', label: 'Industries Page', icon: Briefcase, desc: 'High-fidelity Industries page hero and sub-bar orchestration.', group: 'CONTENT' },
  { id: 'PRICING_PAGE', label: 'Pricing Page', icon: Banknote, desc: 'High-fidelity Pricing page hero, trust nodes, and add-ons orchestration.', group: 'CONTENT' },
  { id: 'PORTFOLIO_PAGE', label: 'Portfolio Page', icon: Layout, desc: 'High-fidelity Portfolio page hero, stats, and case study orchestration.', group: 'CONTENT' },
  { id: 'CLIENT_LOGOS', label: 'Client Logos', icon: UserCheck, desc: 'Identity nodes for the corporate reputation mesh.', group: 'CONTENT' },
  { id: 'CLIENT_LOGOS_PAGE', label: 'Clients Architect', icon: Layout, desc: 'High-fidelity Clients section narrative and orbit configuration.', group: 'CONTENT' },
  { id: 'FAQ', label: 'FAQs', icon: HelpCircle, desc: 'Frequently asked questions for the support hub.', group: 'CONTENT' },
  { id: 'FAQ_CATEGORY', label: 'FAQ Categories', icon: ListTodo, desc: 'Categories for grouping frequently asked questions.', group: 'CONTENT' },
  { id: 'VACANCY', label: 'Careers', icon: Briefcase, desc: 'Public job openings and vacancies registry.', group: 'CONTENT' },
  
  { id: 'PACKAGES', label: 'Packages', icon: Box, desc: 'Strategic investment tiers and service bundles.', group: 'BUSINESS' },
  { id: 'PACKAGE_CATEGORY', label: 'Package Categories', icon: ListTodo, desc: 'Manual categorization mesh for investment tiers.', group: 'BUSINESS' },
  { id: 'PORTFOLIO', label: 'Portfolio Registry', icon: Star, desc: 'Strategic showcase of published projects and reputation assets.', group: 'BUSINESS' },
  { id: 'REQUIREMENT', label: 'Onboarding', icon: ClipboardList, desc: 'Client readiness and technical discovery parameters.', group: 'BUSINESS' },
  
  { id: 'BLOG', label: 'Blog', icon: FileText, desc: 'Technical articles and corporate intelligence.', group: 'PUBLISHING' },
  { id: 'LEGAL', label: 'Legal Merge', icon: Shield, desc: 'Compliance instruments and legal policies.', group: 'PUBLISHING' },
  
  { id: 'PAYMENT', label: 'Payment', icon: CreditCard, desc: 'Financial transaction and gateway orchestration.', group: 'COMMERCE' },
  
  { id: 'FINANCE_CATEGORY', label: 'Budget Labels', icon: ListTree, desc: 'Categories for budget tracking and expense classification.', group: 'FINANCE' },
  { id: 'EXPENSE_ITEM', label: 'Standard Cost', icon: Tags, desc: 'Pre-defined project expenditure templates.', group: 'FINANCE' },
];
