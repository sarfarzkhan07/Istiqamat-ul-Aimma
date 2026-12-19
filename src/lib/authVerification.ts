import type { NextRequest } from 'next/server';

const DEFAULT_SITE_ORIGIN = 'https://istiqamat-ul-aimma.vercel.app';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  'dispostable.com',
  'fakeinbox.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'maildrop.cc',
  'mailinator.com',
  'mintemail.com',
  'sharklasers.com',
  'temp-mail.org',
  'tempmail.com',
  'tempmail.net',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com',
]);

export function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidEmailFormat(email: string): boolean {
  return EMAIL_RE.test(email) && email.length <= 254;
}

export function isDisposableEmail(email: string): boolean {
  const atIdx = email.lastIndexOf('@');
  if (atIdx < 0) return false;
  const domain = email.slice(atIdx + 1).toLowerCase().trim();
  return DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'https://istiqamat-ul-aimma.vercel.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  const envOrigin = process.env.FRONTEND_URL?.trim();
  if (envOrigin) {
    try {
      origins.add(new URL(envOrigin).origin);
    } catch {
      // Ignore malformed FRONTEND_URL
    }
  }
  return origins;
}

function getDefaultOrigin(): string {
  const envOrigin = process.env.FRONTEND_URL?.trim();
  if (envOrigin) {
    try {
      const parsed = new URL(envOrigin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fallback below
    }
  }
  return DEFAULT_SITE_ORIGIN;
}

export function buildEmailVerificationUrl(req: NextRequest): string {
  const allowed = getAllowedOrigins();
  const forwardedHost = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req.headers.get('host')?.trim();
  const protoHeader = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();

  if (host) {
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    const proto = protoHeader === 'http' || protoHeader === 'https'
      ? protoHeader
      : isLocal
      ? 'http'
      : 'https';
    try {
      const candidate = new URL(`${proto}://${host}`).origin;
      if (allowed.has(candidate)) {
        return `${candidate}/verify-email`;
      }
    } catch {
      // Fallback below
    }
  }

  return `${getDefaultOrigin()}/verify-email`;
}
