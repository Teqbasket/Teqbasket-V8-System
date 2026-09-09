
import 'server-only';
import { PRODUCT_LICENSE_MAPPINGS } from '@/core/config/product-licenses';
import type { ProductLicenseMapping } from '@/types/domain';

/**
 * APN License Mapping Service
 * 
 * Resolves local product IDs to external license configurations.
 * Maintains zero-trust boundaries by executing strictly on the server.
 */

/**
 * Resolves the license configuration for a specific product ID.
 */
export function getLicenseMapping(businessOsProductId: string): ProductLicenseMapping | null {
  if (!businessOsProductId) return null;
  
  const mapping = PRODUCT_LICENSE_MAPPINGS.find(
    m => m.businessOsProductId === businessOsProductId && m.active
  );
  
  return mapping || null;
}

/**
 * Lists all active products within the mapping registry.
 */
export function getAllActiveMappings(): ProductLicenseMapping[] {
  return PRODUCT_LICENSE_MAPPINGS.filter(m => m.active);
}
