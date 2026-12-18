import * as Sentry from "@sentry/nextjs";
import type { ProjectKeyRecord } from "@/lib/types";

export interface KvSyncResult {
  synced: boolean;
  reason?: string;
}

export async function syncProjectKeyToKv(
  keyHash: string,
  record: ProjectKeyRecord
): Promise<KvSyncResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const namespaceId = process.env.CLOUDFLARE_KV_NAMESPACE_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !namespaceId || !apiToken) {
    return { synced: false, reason: "missing_cloudflare_kv_env" };
  }

  const kvKey = encodeURIComponent(`key:${keyHash}`);
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/storage/kv/namespaces/${namespaceId}/values/${kvKey}`;

  try {
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(record),
      cache: "no-store",
    });

    if (!res.ok) {
      const bodyText = await res.text();
      const err = new Error(`Cloudflare KV sync failed (${res.status}): ${bodyText}`);
      Sentry.captureException(err);
      return { synced: false, reason: `kv_http_${res.status}` };
    }

    return { synced: true };
  } catch (err) {
    Sentry.captureException(err);
    return { synced: false, reason: "kv_network_error" };
  }
}
