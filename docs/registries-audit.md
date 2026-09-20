# APN Business OS - Registry Audit Mesh v1.0

This document forensicially maps the core registries of the ecosystem, defining the technical path from data source to public/internal consumption.

## 01. SERVICES REGISTRY
*   **Route**: `/services` (Listing), `/services/[slug]` (Discovery Node)
*   **UI Mesh**: `ServicesPage`, `ServiceDetailPage`, `CoreCapabilities`
*   **Firebase Source**: `managed_content` { category: 'SERVICE', status: 'published' }
*   **RBAC**: `cms.manage` (Write), Public (Read)
*   **Storage**: `gs://.../cms/SERVICE/` (Technical Thumbnails)
*   **SEO**: `node.seo` metadata + dynamic sitemap resolution
*   **Consumer**: Public (Prospective Partners)

## 02. INDUSTRIES REGISTRY
*   **Route**: `/industries`, `/industries/[slug]`
*   **UI Mesh**: `IndustriesPage`, `IndustryDetailPage`, `IndustriesShowcase`
*   **Firebase Source**: `managed_content` { category: 'INDUSTRY', status: 'published' }
*   **RBAC**: `cms.manage` (Write), Public (Read)
*   **Storage**: `gs://.../cms/INDUSTRY/` (Sector Visuals)
*   **SEO**: Sector-specific metadata + dynamic discovery
*   **Consumer**: Public (Sector Discovery)

## 03. PACKAGES (PRICING) REGISTRY
*   **Route**: `/pricing`
*   **UI Mesh**: `PricingPage`, `PricingShowcase`, `BookingWizard`
*   **Firebase Source**: `managed_content` { category: 'PACKAGES', status: 'published' }
*   **RBAC**: `cms.manage` (Write), Public (Read)
*   **Storage**: `gs://.../cms/PACKAGES/` (Plan Assets)
*   **SEO**: `PricingHub` metadata + JSON-LD Plan schema
*   **Consumer**: Public (Investment Discovery)

## 04. BLOG (INTELLIGENCE) REGISTRY
*   **Route**: `/blog`, `/blog/[slug]`
*   **UI Mesh**: `BlogListingPage`, `BlogDetailPage`
*   **Firebase Source**: `managed_content` { category: 'BLOG', status: 'published' }
*   **RBAC**: `cms.manage` (Write), Public (Read)
*   **Storage**: `gs://.../cms/BLOG/` (Article Artifacts)
*   **SEO**: Full `seo` payload per node + OpenGraph propagation
*   **Consumer**: Public (Inbound Marketing)

## 05. BLOCKS & BLUEPRINTS REGISTRY
*   **Route**: N/A (Internal Projection)
*   **UI Mesh**: `CMSCategoryManager` (Architect)
*   **Firebase Source**: `managed_content` { category: 'BLOCK' | 'LAYOUT_TEMPLATE' }
*   **RBAC**: `cms.manage` (Read/Write)
*   **Storage**: N/A (Code Payloads)
*   **SEO**: N/A (Internal)
*   **Consumer**: Internal (Site Architects)

## 06. PORTFOLIO & PROJECTS REGISTRY
*   **Route**: `/portfolio`
*   **UI Mesh**: `PortfolioPage`, `ProjectsShowcase`, `PartnerMarquee`
*   **Firebase Source**: `managed_content` { category: 'PORTFOLIO' } & `projects` { status: 'PUBLISHED' }
*   **RBAC**: `cms.manage` & `projects.publish`
*   **Storage**: `gs://.../cms/PORTFOLIO/` & `gs://.../projects/visuals/`
*   **SEO**: `PortfolioHub` metadata
*   **Consumer**: Public (Social Proof / Trust)

## 07. REQUIREMENTS (ONBOARDING) REGISTRY
*   **Route**: N/A (Consumed by Wizard)
*   **UI Mesh**: `BookingWizard`, `OnboardingHub`
*   **Firebase Source**: `managed_content` { category: 'REQUIREMENT' }
*   **RBAC**: `cms.manage` (Write), `projects.read` (Staff/Client Read)
*   **Storage**: N/A
*   **SEO**: N/A (Internal)
*   **Consumer**: Internal (Clients during Readiness Phase)

---
*Authorized by APN Intelligence Kernel • Audit Stabilized*