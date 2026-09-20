'use client';

import React from 'react';
import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Pricing Page Architect
 * Entry point for managing the Pricing Hub configuration and add-ons.
 */
export default function PricingCmsPage() {
  return <CMSCategoryManager category="PRICING_PAGE" />;
}
