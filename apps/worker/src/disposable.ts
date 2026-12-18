// Built-in starter set of common throwaway domains; bulk 110k+ list lives in BG_KV (`disp_shard:<char>`).
const BUILTIN_DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '10mail.org',
  'guerrillamail.com',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'sharklasers.com',
  'temp-mail.org',
  'temp-mail.io',
  'tempmail.com',
  'tempmailo.com',
  'tmpmail.org',
  'tmpmail.net',
  'yopmail.com',
  'trashmail.com',
  'getnada.com',
  'mohmal.com',
  'dispostable.com',
  'maildrop.cc',
  'fakeinbox.com',
  'throwawaymail.com',
  'mintemail.com',
  'mytemp.email',
  'internxt.com',
]);

const SHARD_TTL_MS = 1000 * 60 * 60 * 6;
const shardCache = new Map<string, { domains: Set<string>; loadedAt: number }>();

export function getShardKey(domain: string): string {
  const ch = domain.charAt(0).toLowerCase();
  if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) {
    return `disp_shard:${ch}`;
  }
  return 'disp_shard:other';
}

export function getDomainCandidates(domain: string): string[] {
  const parts = domain.toLowerCase().split('.').filter(Boolean);
  const candidates: string[] = [];
  for (let i = 0; i <= parts.length - 2; i++) {
    candidates.push(parts.slice(i).join('.'));
  }
  return candidates;
}

async function getShardSet(kv: KVNamespace, shardKey: string): Promise<Set<string>> {
  const now = Date.now();
  const cached = shardCache.get(shardKey);
  if (cached && now - cached.loadedAt < SHARD_TTL_MS) {
    return cached.domains;
  }

  const raw = await kv.get(shardKey);
  if (!raw) {
    // Cache empty miss briefly (60s) or skip if tests mock KV dynamically
    return new Set();
  }

  const domains = new Set(
    raw
      .split('\n')
      .map((line) => line.trim().toLowerCase())
      .filter(Boolean)
  );
  shardCache.set(shardKey, { domains, loadedAt: now });
  return domains;
}

export async function isDisposableDomain(kv: KVNamespace, domain: string): Promise<boolean> {
  const candidates = getDomainCandidates(domain);

  for (const candidate of candidates) {
    if (BUILTIN_DISPOSABLE_DOMAINS.has(candidate)) {
      return true;
    }
  }

  for (const candidate of candidates) {
    const shard = await getShardSet(kv, getShardKey(candidate));
    if (shard.has(candidate)) {
      return true;
    }
    if ((await kv.get(`disp:${candidate}`)) !== null) {
      return true;
    }
  }

  return false;
}

export function clearDisposableCacheForTests(): void {
  shardCache.clear();
}
