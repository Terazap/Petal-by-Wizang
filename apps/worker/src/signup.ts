import { sha256Hex } from './crypto.ts';
import { isDisposableDomain } from './disposable.ts';
import type { CheckSignupRequest, CheckSignupResponse, ProjectKeyRecord, SignupBlockReason } from './types.ts';

const PLUS_ALIAS_PROVIDERS = new Set([
  'gmail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'proton.me',
  'protonmail.com',
  'icloud.com',
  'me.com',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MX_TTL_SECONDS = 60 * 60 * 24;
const EMAIL_TTL_SECONDS = 60 * 60 * 24 * 30;
const IP_TTL_SECONDS = 60 * 60 * 24;

export interface NormalizedEmail {
  valid: boolean;
  canonicalEmail: string;
  domain: string;
}

export function normalizeEmail(rawEmail: string, normalizeAliases: boolean): NormalizedEmail {
  const cleaned = rawEmail.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleaned)) {
    return { valid: false, canonicalEmail: cleaned, domain: '' };
  }

  const atIndex = cleaned.lastIndexOf('@');
  let local = cleaned.slice(0, atIndex);
  let domain = cleaned.slice(atIndex + 1);

  if (!normalizeAliases) {
    return { valid: true, canonicalEmail: `${local}@${domain}`, domain };
  }

  if (domain === 'googlemail.com') {
    domain = 'gmail.com';
  }

  if (PLUS_ALIAS_PROVIDERS.has(domain)) {
    const plusIdx = local.indexOf('+');
    if (plusIdx !== -1) {
      local = local.slice(0, plusIdx);
    }
  }

  if (domain === 'gmail.com') {
    local = local.replace(/\./g, '');
  }

  if (!local) {
    return { valid: false, canonicalEmail: cleaned, domain };
  }

  return { valid: true, canonicalEmail: `${local}@${domain}`, domain };
}

export type MxLookupFn = (domain: string) => Promise<boolean>;

export async function defaultMxLookup(domain: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
      {
        headers: { Accept: 'application/dns-json' },
        signal: controller.signal,
      }
    );
    if (!res.ok) {
      // Fail open on transient DoH errors.
      return true;
    }
    const data = (await res.json()) as { Status?: number; Answer?: Array<{ type: number }> };
    if (data.Status === 3) {
      // NXDOMAIN
      return false;
    }
    return Array.isArray(data.Answer) && data.Answer.length > 0;
  } catch {
    return true;
  } finally {
    clearTimeout(timer);
  }
}

async function isMxValid(
  kv: KVNamespace,
  domain: string,
  lookupMx: MxLookupFn
): Promise<boolean> {
  const cacheKey = `mx:${domain}`;
  const cached = await kv.get(cacheKey);
  if (cached === 'valid') return true;
  if (cached === 'invalid') return false;

  const valid = await lookupMx(domain);
  await kv.put(cacheKey, valid ? 'valid' : 'invalid', { expirationTtl: MX_TTL_SECONDS });
  return valid;
}

export async function evaluateSignup(
  kv: KVNamespace,
  project: ProjectKeyRecord,
  input: CheckSignupRequest,
  salt: string,
  lookupMx: MxLookupFn = defaultMxLookup
): Promise<CheckSignupResponse> {
  const startedAt = Date.now();
  const { rules, projectId } = project;
  const normalized = normalizeEmail(input.email || '', rules.normalizeAliases);

  if (!normalized.valid) {
    return {
      allowed: false,
      reason: 'invalid_email',
      canonicalEmail: normalized.canonicalEmail,
      domain: normalized.domain,
      checks: { disposable: false, mxValid: false, duplicateAlias: false, ipLimited: false },
      latencyMs: Date.now() - startedAt,
    };
  }

  // 1. Disposable domain check (built-in + sharded 110k+ KV blocklist + custom KV keys + subdomains)
  let disposable = false;
  if (rules.blockDisposable) {
    disposable = await isDisposableDomain(kv, normalized.domain);
  }

  // 2. MX record check (skip external DNS if already known disposable)
  let mxValid = true;
  if (!disposable && rules.checkMx) {
    mxValid = await isMxValid(kv, normalized.domain, lookupMx);
  }

  // 3. Canonical email & IP velocity checks
  const canonicalHash = await sha256Hex(`${salt}:${projectId}:${normalized.canonicalEmail}`);
  const emailKey = `email:${projectId}:${canonicalHash}`;
  const existingEmailCountStr = await kv.get(emailKey);
  const existingEmailCount = existingEmailCountStr ? parseInt(existingEmailCountStr, 10) || 0 : 0;
  const duplicateAlias = existingEmailCount >= rules.maxSignupsPerCanonicalEmail;

  let ipLimited = false;
  let ipKey: string | null = null;
  let existingIpCount = 0;
  if (input.ip && input.ip.trim()) {
    const day = new Date().toISOString().slice(0, 10);
    const ipHash = await sha256Hex(`${salt}:${projectId}:${input.ip.trim()}`);
    ipKey = `ip:${projectId}:${ipHash}:${day}`;
    const ipCountStr = await kv.get(ipKey);
    existingIpCount = ipCountStr ? parseInt(ipCountStr, 10) || 0 : 0;
    ipLimited = existingIpCount >= rules.maxSignupsPerIp24h;
  }

  let reason: SignupBlockReason = 'ok';
  if (disposable) reason = 'disposable_email';
  else if (!mxValid) reason = 'invalid_mx';
  else if (duplicateAlias) reason = 'duplicate_alias';
  else if (ipLimited) reason = 'ip_limit_exceeded';

  const allowed = reason === 'ok';

  if (allowed && !input.dryRun) {
    const writes: Promise<void>[] = [
      kv.put(emailKey, String(existingEmailCount + 1), { expirationTtl: EMAIL_TTL_SECONDS }),
    ];
    if (ipKey) {
      writes.push(kv.put(ipKey, String(existingIpCount + 1), { expirationTtl: IP_TTL_SECONDS }));
    }
    await Promise.all(writes);
  }

  return {
    allowed,
    reason,
    canonicalEmail: normalized.canonicalEmail,
    domain: normalized.domain,
    checks: { disposable, mxValid, duplicateAlias, ipLimited },
    latencyMs: Date.now() - startedAt,
  };
}
