'use client';

import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN FAQ Registry Node
 * Orchestrates clinical management of Frequently Asked Questions.
 */
export default function FaqCmsPage() {
  return <CMSCategoryManager category="FAQ" />;
}
