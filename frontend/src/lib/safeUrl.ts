const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Validates untrusted link URLs (e.g. from LLM markdown or dynamic metadata)
 * so active script/data URIs (`javascript:`, `data:`, `vbscript:`) can never render.
 */
export function sanitizeSafeHref(rawUrl, fallback = null) {
  if (typeof rawUrl !== 'string') {
    return fallback;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048 || /[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return fallback;
  }
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? fallback : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? trimmed : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Strips control characters from mailto/tel attribute targets rendered in UI components.
 */
export function sanitizeContactUriTarget(rawValue) {
  if (typeof rawValue !== 'string') {
    return '';
  }
  return rawValue.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

