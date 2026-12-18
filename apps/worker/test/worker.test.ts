import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../src/index.ts';
import { clearDisposableCacheForTests } from '../src/disposable.ts';
import { normalizeEmail } from '../src/signup.ts';
import { calculateCostUsd } from '../src/budget.ts';
import type { Env } from '../src/types.ts';

function createMockKV(): KVNamespace {
  const store = new Map<string, string>();
  return {
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
    async delete(key: string) {
      store.delete(key);
    },
    async list() {
      return { keys: [], list_complete: true, cacheStatus: null };
    },
    async getWithMetadata() {
      return { value: null, metadata: null, cacheStatus: null };
    },
  } as unknown as KVNamespace;
}

function createMockContext(): { ctx: ExecutionContext; flush: () => Promise<void> } {
  const pending: Promise<unknown>[] = [];
  return {
    ctx: {
      waitUntil(promise: Promise<unknown>) {
        pending.push(promise);
      },
      passThroughOnException() {},
    } as unknown as ExecutionContext,
    async flush() {
      await Promise.all(pending);
    },
  };
}

function makeEnv(kv: KVNamespace): Env {
  return {
    BG_KV: kv,
    ENVIRONMENT: 'development',
    LOG_SALT: 'test-salt',
  };
}

describe('normalizeEmail', () => {
  it('normalizes gmail dots, plus aliases, and googlemail domain', () => {
    const res = normalizeEmail('M.ohit+trial99@googlemail.com', true);
    assert.equal(res.valid, true);
    assert.equal(res.canonicalEmail, 'mohit@gmail.com');
    assert.equal(res.domain, 'gmail.com');
  });

  it('strips +tag on outlook/proton without stripping dots', () => {
    const res = normalizeEmail('jane.doe+promo@proton.me', true);
    assert.equal(res.canonicalEmail, 'jane.doe@proton.me');
  });
});

describe('BurnGuard Worker HTTP routes', () => {
  it('responds to /health', async () => {
    const handler = createHandler();
    const { ctx } = createMockContext();
    const res = await handler(new Request('http://localhost/health'), makeEnv(createMockKV()), ctx);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string };
    assert.equal(body.status, 'ok');
  });

  it('rejects missing or invalid API keys', async () => {
    const handler = createHandler();
    const { ctx } = createMockContext();
    const res = await handler(
      new Request('http://localhost/v1/check-signup', {
        method: 'POST',
        body: JSON.stringify({ email: 'a@gmail.com' }),
      }),
      makeEnv(createMockKV()),
      ctx
    );
    assert.equal(res.status, 401);
  });

  it('blocks disposable email domains', async () => {
    const kv = createMockKV();
    const handler = createHandler({ lookupMx: async () => true });
    const { ctx, flush } = createMockContext();

    const res = await handler(
      new Request('http://localhost/v1/check-signup', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer bg_test_local_dev',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'spammer@mailinator.com', ip: '1.2.3.4' }),
      }),
      makeEnv(kv),
      ctx
    );
    await flush();
    assert.equal(res.status, 200);
    const body = (await res.json()) as { allowed: boolean; reason: string };
    assert.equal(body.allowed, false);
    assert.equal(body.reason, 'disposable_email');
  });

  it('allows first signup and blocks second Gmail dot/plus alias', async () => {
    const kv = createMockKV();
    const handler = createHandler({ lookupMx: async () => true });
    const env = makeEnv(kv);

    const req1 = new Request('http://localhost/v1/check-signup', {
      method: 'POST',
      headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alex.smith@gmail.com', ip: '10.0.0.1' }),
    });
    const c1 = createMockContext();
    const res1 = (await (await handler(req1, env, c1.ctx)).json()) as { allowed: boolean; canonicalEmail: string };
    await c1.flush();
    assert.equal(res1.allowed, true);
    assert.equal(res1.canonicalEmail, 'alexsmith@gmail.com');

    const req2 = new Request('http://localhost/v1/check-signup', {
      method: 'POST',
      headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a.lexsmith+free2@gmail.com', ip: '10.0.0.2' }),
    });
    const c2 = createMockContext();
    const res2 = (await (await handler(req2, env, c2.ctx)).json()) as { allowed: boolean; reason: string };
    await c2.flush();
    assert.equal(res2.allowed, false);
    assert.equal(res2.reason, 'duplicate_alias');
  });

  it('blocks invalid MX domains', async () => {
    const kv = createMockKV();
    const handler = createHandler({ lookupMx: async () => false });
    const { ctx, flush } = createMockContext();

    const res = await handler(
      new Request('http://localhost/v1/check-signup', {
        method: 'POST',
        headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'user@nonexistent-domain-xyz.invalid' }),
      }),
      makeEnv(kv),
      ctx
    );
    await flush();
    const body = (await res.json()) as { allowed: boolean; reason: string };
    assert.equal(body.allowed, false);
    assert.equal(body.reason, 'invalid_mx');
  });

  it('enforces USD budget cap after usage is reported', async () => {
    const kv = createMockKV();
    const handler = createHandler();
    const env = makeEnv(kv);

    // 1. Check budget before spend -> allowed
    const c1 = createMockContext();
    const check1 = (await (
      await handler(
        new Request('http://localhost/v1/check-budget', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'u_1', plan: 'free', model: 'gpt-4o', maxCostUsd: 0.05 }),
        }),
        env,
        c1.ctx
      )
    ).json()) as { allowed: boolean; spentUsd: number };
    await c1.flush();
    assert.equal(check1.allowed, true);
    assert.equal(check1.spentUsd, 0);

    // 2. Report heavy usage (~$0.06)
    const c2 = createMockContext();
    const report = (await (
      await handler(
        new Request('http://localhost/v1/report-usage', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'u_1', model: 'gpt-4o', inputTokens: 4000, outputTokens: 5000 }),
        }),
        env,
        c2.ctx
      )
    ).json()) as { recorded: boolean; totalSpentUsd: number };
    await c2.flush();
    assert.equal(report.recorded, true);
    assert.equal(report.totalSpentUsd, calculateCostUsd('gpt-4o', 4000, 5000));

    // 3. Next budget check -> blocked
    const c3 = createMockContext();
    const check2 = (await (
      await handler(
        new Request('http://localhost/v1/check-budget', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: 'u_1', plan: 'free', model: 'gpt-4o', maxCostUsd: 0.05 }),
        }),
        env,
        c3.ctx
      )
    ).json()) as { allowed: boolean; reason: string };
    await c3.flush();
    assert.equal(check2.allowed, false);
    assert.equal(check2.reason, 'budget_exceeded');
  });

  it('blocks oversized prompts immediately', async () => {
    const kv = createMockKV();
    const handler = createHandler();
    const { ctx, flush } = createMockContext();

    const res = (await (
      await handler(
        new Request('http://localhost/v1/check-budget', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 'u_2',
            plan: 'free',
            model: 'gpt-4o-mini',
            promptChars: 50000,
          }),
        }),
        makeEnv(kv),
        ctx
      )
    ).json()) as { allowed: boolean; reason: string };
    await flush();
    assert.equal(res.allowed, false);
    assert.equal(res.reason, 'prompt_too_large');
  });

  it('blocks disposable domains from sharded KV list and subdomains', async () => {
    clearDisposableCacheForTests();
    const kv = createMockKV();
    await kv.put('disp_shard:t', 'txcct.com\ntmppool.net');
    const handler = createHandler({ lookupMx: async () => true });

    const c1 = createMockContext();
    const r1 = (await (
      await handler(
        new Request('http://localhost/v1/check-signup', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'throwaway@txcct.com', dryRun: true }),
        }),
        makeEnv(kv),
        c1.ctx
      )
    ).json()) as { allowed: boolean; reason: string };
    await c1.flush();
    assert.equal(r1.allowed, false);
    assert.equal(r1.reason, 'disposable_email');

    const c2 = createMockContext();
    const r2 = (await (
      await handler(
        new Request('http://localhost/v1/check-signup', {
          method: 'POST',
          headers: { Authorization: 'Bearer bg_test_local_dev', 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'user@sub.txcct.com', dryRun: true }),
        }),
        makeEnv(kv),
        c2.ctx
      )
    ).json()) as { allowed: boolean; reason: string };
    await c2.flush();
    assert.equal(r2.allowed, false);
    assert.equal(r2.reason, 'disposable_email');
  });
});
