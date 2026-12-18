import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const SOURCES = [
  'https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf',
  'https://raw.githubusercontent.com/disposable/disposable-email-domains/master/domains.txt',
];

const KV_NAMESPACE_ID = '91ff04c632734b2b992c260f9bef202d';

async function main() {
  const allDomains = new Set();

  for (const url of SOURCES) {
    console.log(`Fetching ${url}...`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: ${res.status}`);
    }
    const text = await res.text();
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim().toLowerCase();
      if (!line || line.startsWith('#') || !line.includes('.')) continue;
      allDomains.add(line);
    }
  }

  console.log(`Total unique disposable domains: ${allDomains.size}`);

  const shards = new Map();
  for (const domain of allDomains) {
    const ch = domain.charAt(0);
    const key = (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')
      ? `disp_shard:${ch}`
      : 'disp_shard:other';
    if (!shards.has(key)) shards.set(key, []);
    shards.get(key).push(domain);
  }

  const bulkPayload = [];
  for (const [key, list] of shards.entries()) {
    list.sort();
    bulkPayload.push({ key, value: list.join('\n') });
  }

  console.log(`Packed into ${bulkPayload.length} KV shards.`);

  const tmpFile = path.join(os.tmpdir(), 'burnguard-disposable-bulk.json');
  await fs.writeFile(tmpFile, JSON.stringify(bulkPayload), 'utf8');

  try {
    const wranglerEntry = path.resolve(process.cwd(), 'node_modules', 'wrangler', 'bin', 'wrangler.js');
    execFileSync(
      process.execPath,
      [wranglerEntry, 'kv', 'bulk', 'put', tmpFile, '--namespace-id', KV_NAMESPACE_ID, '--remote'],
      { stdio: 'inherit' }
    );
    console.log('Successfully seeded disposable domains into Cloudflare BG_KV!');
  } finally {
    await fs.rm(tmpFile, { force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
