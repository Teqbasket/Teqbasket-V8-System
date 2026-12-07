'use client';

import React from 'react';
import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Careers Registry Node
 * Orchestrates clinical management of corporate vacancies.
 */
export default function CareersCmsPage() {
  return <CMSCategoryManager category="VACANCY" />;
}
