'use client';

import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN FAQ Category Registry
 * Orchestrates technical grouping for the support hub.
 */
export default function FaqCategoriesCmsPage() {
  return <CMSCategoryManager category="FAQ_CATEGORY" />;
}
