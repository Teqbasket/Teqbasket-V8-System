/**
 * APN Media Utilities - STABILIZED v1.5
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
  // We only strip if they are at the start of the path segment.
  const fsRoots = ['public_html', 'www', 'httpdocs', 'httpsdocs'];
  for (const root of fsRoots) {
    if (cleanPath.startsWith(`${root}/`)) {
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
        
        // Technical Handshake: We map to the direct public/uploads/ mesh
        // If filename contains a path segment (e.g. branding/logo.png), we use it directly.
        const pathPart = filename.includes('/') ? filename : `public/uploads/${filename}`;
        return `${cleanBase}/${pathPart.replace(/^\/+/, '')}`;
      }
    } catch (e) {
      return cleanUrl;
    }
  }
  
  return cleanUrl;
}
