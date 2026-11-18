/**
 * APN Media Utilities - STABILIZED v1.1
 * 
 * Shared logic for URL construction and normalization across the ecosystem.
 * Hardened to resolve "Unauthorized Retrieval Protocol Rejected" anomalies.
 */

/**
 * Robustly joins a base URL and an endpoint path with clinical URL encoding.
 * Forensicially strips filesystem root markers but PRESERVES public URL segments.
 */
export function constructRemoteUrl(base: string, path: string): string {
  if (!base) return path || '';
  if (!path) return base || '';
  
  const cleanPathInput = String(path);
  
  if (cleanPathInput.startsWith('http://') || cleanPathInput.startsWith('https://')) {
    return cleanPathInput;
  }
  
  const baseUrl = base.replace(/\/+$/, '');
  let cleanPath = cleanPathInput.replace(/\\/g, '/'); 
  
  // Technical Node: Strip common FILESYSTEM roots that should not be in the public URL.
  // We DO NOT strip 'public' as it is an authorized segment for the direct URL mesh.
  const fsRoots = ['public_html', 'www', 'httpdocs', 'httpsdocs'];
  for (const root of fsRoots) {
    const markerPattern = new RegExp(`(^|/)${root}/`, 'i');
    const parts = cleanPath.split(markerPattern);
    if (parts.length > 1) {
      cleanPath = parts[parts.length - 1];
      break;
    } else if (cleanPath.startsWith(`${root}/`)) {
      cleanPath = cleanPath.substring(root.length + 1);
      break;
    }
  }
  
  cleanPath = cleanPath.replace(/^\/+/, '');
  return `${baseUrl}/${cleanPath}`;
}

/**
 * Normalizes an image URL to bypass file.php and use direct paths for public assets.
 * Forensicially converts legacy Firestore records to the stabilized direct endpoint mesh.
 */
export function normalizeStorageUrl(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;
  
  const cleanUrl = url.trim();
  
  // 1. Logic Node: Old file.php format detected
  if (cleanUrl.includes('file.php?file=')) {
    try {
      const urlObj = new URL(cleanUrl);
      const filename = urlObj.searchParams.get('file');
      if (filename) {
        // Deriving base from URL: everything before /file.php
        const base = cleanUrl.split('/file.php')[0];
        const cleanBase = base.replace(/\/+$/, '');
        
        // We assume public/uploads/ as the general root for legacy node resolution
        // This maps 'file.php?file=foo.png' to 'base/public/uploads/foo.png'
        return `${cleanBase}/public/uploads/${filename}`;
      }
    } catch (e) {
      return cleanUrl;
    }
  }
  
  return cleanUrl;
}
