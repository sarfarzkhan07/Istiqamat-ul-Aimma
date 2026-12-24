const LOCAL_BASE_ORIGIN = 'https://example.invalid';

/**
 * Validates a PDF URL before placing it in an anchor href.
 * Allows only safe local paths starting with a single "/" or valid HTTPS URLs.
 */
export function getSafePdfUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;

  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject ASCII control characters (including embedded CR/LF/tabs) and backslashes
  // before URL parsing so browsers/WHATWG URL cannot normalize "\" into "/".
  if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.includes('\\')) return null;

  // Allow safe local paths starting with a single "/" (reject "//")
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return null;
    try {
      const resolved = new URL(trimmed, LOCAL_BASE_ORIGIN);
      if (resolved.origin !== LOCAL_BASE_ORIGIN) return null;
      return trimmed;
    } catch {
      return null;
    }
  }

  // Allow only well-formed absolute HTTPS URLs without embedded credentials
  if (!/^https:\/\//i.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}
