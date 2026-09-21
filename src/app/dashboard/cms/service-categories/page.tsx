import { CMSCategoryManager } from '@/components/cms/cms-category-manager';

/**
 * APN Service Category Registry
 * Manage manual categorization for technical services.
 */
export default function ServiceCategoriesCmsPage() {
  return <CMSCategoryManager category="SERVICE_CATEGORY" />;
}
