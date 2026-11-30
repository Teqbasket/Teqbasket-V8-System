/**
 * APN Media Utilities - STABILIZED v1.8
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
 * Normalizes an image or video URL to ensure absolute endpoint reachability.
 * Forensicially converts legacy Firestore records or relative paths to the stabilized mesh.
 * RECALIBRATED: Prioritizes protocol-prefixed URLs and handles file.php legacy logic.
 */
export function normalizeStorageUrl(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return '';
  
  const cleanUrl = url.trim();
  
  // 1. Logic Node: Already Absolute
  if (cleanUrl.startsWith('blob:') || cleanUrl.startsWith('data:') || cleanUrl.startsWith('http')) {
    return cleanUrl;
  }
  
  // 2. Logic Node: Legacy file.php protocol detected
  if (cleanUrl.includes('file.php?file=')) {
    try {
      const urlObj = new URL(cleanUrl);
      const filename = urlObj.searchParams.get('file');
      if (filename) {
        const base = cleanUrl.split('/file.php')[0];
        const cleanBase = base.replace(/\/+$/, '');
        return `${cleanBase}/${filename.replace(/^\/+/, '')}`;
      }
    } catch (e) {
      return cleanUrl;
    }
  }
  
  // 3. Fallback: If it's a relative path but we're on the client, try to return it
  // This usually suggests an incorrect registry entry that needs fixing in the uploader.
  return cleanUrl;
}
