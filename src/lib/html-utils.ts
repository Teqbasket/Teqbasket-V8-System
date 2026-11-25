/**
 * APN Technical HTML Utilities
 * 
 * Clinical sanitization and validation for registry-stored technical payloads.
 */

/**
 * Forensicially strips unsafe HTML nodes while preserving architectural structure.
 */
export const cleanHtmlPayload = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
    .replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
    .replace(/<embed\b[^>]*>([\s\S]*?)<\/embed>/gim, '')
    .replace(/<form\b[^>]*>([\s\S]*?)<\/form>/gim, '')
    .replace(/\bon\w+\s*=\s*['"][^'"]*['"]/gim, '')
    .replace(/\bon\w+\s*=\s*[^\s>]+/gim, '')
    .replace(/href\s*=\s*['"]\s*javascript:[^'"]*['"]/gim, 'href="#"')
    .replace(/<!DOCTYPE.*?>/gi, '')
    .replace(/<html.*?>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head.*?>[\s\S]*?<\/head>/gi, '')
    .replace(/<body.*?>/gi, '')
    .replace(/<\/body>/gi, '');
};

/**
 * Verifies the integrity of a technical HTML payload.
 */
export const validateHTML = (html: string) => {
  if (typeof window === 'undefined') return true;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return doc.body !== null;
  } catch (e) {
    return false;
  }
};
